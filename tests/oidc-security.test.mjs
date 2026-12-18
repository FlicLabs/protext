// Comprehensive PROTEXT/0.1 security, cryptographic, PKCE, OIDC, and consent-scoping tests.
// Runs directly against the TypeScript protocol modules under Node 24's native TS runner.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { exportJWK, generateKeyPair, jwtVerify, SignJWT } from "jose";

import {
  buildAuthorizationErrorUrl,
  computeAtHash,
  computeS256Challenge,
  constantTimeEqual,
  extractClientCredentials,
  filterItemsByGrantScope,
  findDuplicateQueryParam,
  intersectCategorySets,
  isSafeHttpUrl,
  parseBasicAuthHeader,
  parseFormOrJsonBody,
  parseHttpsUrl,
  parsePromptParam,
  redirectAllowed,
  resolveGrantItemIdsForConsent,
  safeHostname,
  safeNextPath,
  sanitizePublicJwk,
  validateOpaqueParam,
  validatePkceAuthorizeParams,
  validateRefreshScopes,
  validateRegistrationPayload,
  validateRegistrationRedirectUri,
  verifyPkceS256,
} from "../lib/oidc-protocol.ts";
import {
  categoriesForScopes,
  categoryOf,
  oidcClaims,
  parseScopes,
  toWire,
  validScopes,
} from "../lib/context.ts";
import { handleProblem, normalizeHandle } from "../lib/handles.ts";
import { id, sha256, token } from "../lib/ids.ts";

/* ---------- 1. Constant-time comparison & unbiased IDs ---------- */

test("constantTimeEqual handles matching, mismatching, different lengths, empty, and unicode", () => {
  assert.equal(constantTimeEqual("abc123", "abc123"), true);
  assert.equal(constantTimeEqual("", ""), true);
  assert.equal(constantTimeEqual("abc123", "abc124"), false);
  assert.equal(constantTimeEqual("short", "much-longer-secret"), false);
  assert.equal(constantTimeEqual("café", "café"), true);
  assert.equal(constantTimeEqual("café", "cafe"), false);
});

test("ids.ts generates unbiased alphanumeric IDs and high-entropy base64url tokens", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const generated = id(16);
    assert.match(generated, /^[0-9a-zA-Z]{16}$/);
    seen.add(generated);
  }
  assert.equal(seen.size, 200);
  const tok = token(32);
  assert.match(tok, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(sha256("protext").length, 64);
});

/* ---------- 2. PKCE (RFC 7636 + OAuth 2.1) ---------- */

test("PKCE S256 accepts valid 43-char and 128-char RFC 7636 verifiers and rejects invalid ones", () => {
  const v43 = "a".repeat(43);
  const c43 = computeS256Challenge(v43);
  assert.equal(c43.length, 43);
  assert.equal(verifyPkceS256(v43, c43), true);

  const v128 = "Az09-._~".repeat(16); // exactly 128 unreserved chars
  assert.equal(v128.length, 128);
  assert.equal(verifyPkceS256(v128, computeS256Challenge(v128)), true);

  // Reject wrong verifier
  assert.equal(verifyPkceS256("b".repeat(43), c43), false);

  // Reject verifier shorter than 43 chars (even if challenge matches its SHA-256!)
  const shortVerifier = "short";
  assert.equal(verifyPkceS256(shortVerifier, computeS256Challenge(shortVerifier)), false);

  // Reject verifier longer than 128 chars
  const longVerifier = "x".repeat(129);
  assert.equal(verifyPkceS256(longVerifier, computeS256Challenge(longVerifier)), false);

  // Reject disallowed chars (space, slash, plus)
  const badChars = "a".repeat(42) + " ";
  assert.equal(verifyPkceS256(badChars, computeS256Challenge(badChars)), false);

  // Reject non-S256 challenge length or padding
  assert.equal(verifyPkceS256(v43, c43 + "="), false);
  assert.equal(verifyPkceS256(v43, "too-short"), false);
});

test("validatePkceAuthorizeParams enforces mandatory S256 for public clients and rejects plain/downgrades", () => {
  const validChallenge = computeS256Challenge(randomBytes(32).toString("base64url"));

  // Public client without PKCE -> rejected
  assert.equal(validatePkceAuthorizeParams({ isPublicClient: true }).ok, false);

  // Public client with plain method or omitted method -> rejected
  assert.equal(
    validatePkceAuthorizeParams({ isPublicClient: true, codeChallenge: validChallenge }).ok,
    false,
  );
  assert.equal(
    validatePkceAuthorizeParams({ isPublicClient: true, codeChallenge: validChallenge, codeChallengeMethod: "plain" }).ok,
    false,
  );

  // Malformed S256 challenge (not 43 base64url chars) -> rejected
  assert.equal(
    validatePkceAuthorizeParams({ isPublicClient: true, codeChallenge: "abc123", codeChallengeMethod: "S256" }).ok,
    false,
  );

  // Valid S256 for public client -> accepted
  const okPub = validatePkceAuthorizeParams({ isPublicClient: true, codeChallenge: validChallenge, codeChallengeMethod: "S256" });
  assert.equal(okPub.ok, true);
  if (okPub.ok) {
    assert.equal(okPub.challenge, validChallenge);
    assert.equal(okPub.method, "S256");
  }

  // Confidential client without PKCE -> allowed (returns null challenge)
  const okConf = validatePkceAuthorizeParams({ isPublicClient: false });
  assert.equal(okConf.ok, true);
  if (okConf.ok) assert.equal(okConf.challenge, null);

  // Confidential client sending code_challenge_method without code_challenge -> rejected
  assert.equal(
    validatePkceAuthorizeParams({ isPublicClient: false, codeChallengeMethod: "S256" }).ok,
    false,
  );
});

/* ---------- 3. State, Nonce, Prompt & HTTP Parameter Pollution ---------- */

test("validateOpaqueParam, parsePromptParam, and findDuplicateQueryParam enforce OIDC Core rules", () => {
  assert.equal(validateOpaqueParam(undefined, "state").ok, true);
  assert.equal(validateOpaqueParam("xyz-123_abc", "state").ok, true);
  assert.equal(validateOpaqueParam("a".repeat(513), "state").ok, false);
  assert.equal(validateOpaqueParam("evil\r\nSet-Cookie: a=1", "state").ok, false);
  assert.equal(validateOpaqueParam("bad\u0000nonce", "nonce").ok, false);

  const pNone = parsePromptParam("none");
  assert.equal(pNone.ok, true);
  if (pNone.ok) assert.equal(pNone.prompts.has("none"), true);

  assert.equal(parsePromptParam("consent").ok, true);
  assert.equal(parsePromptParam("login consent").ok, true);
  assert.equal(parsePromptParam("none consent").ok, false);
  assert.equal(parsePromptParam("select_account").ok, false);

  assert.equal(
    findDuplicateQueryParam({ scope: ["openid", "context:*"], state: "abc" }, ["scope", "state"]),
    "scope",
  );
  assert.equal(
    findDuplicateQueryParam({ scope: "openid", state: "abc" }, ["scope", "state"]),
    null,
  );
});

/* ---------- 4. Redirect URI & Loopback Matching (RFC 6749 §3.1.2 + RFC 8252 §7.3) ---------- */

test("validateRegistrationRedirectUri and redirectAllowed block scheme, fragment, credential, and query spoofing", () => {
  // Valid URIs
  assert.equal(validateRegistrationRedirectUri("https://app.example.com/cb").ok, true);
  assert.equal(validateRegistrationRedirectUri("http://localhost:3000/cb").ok, true);
  assert.equal(validateRegistrationRedirectUri("http://127.0.0.1:8787/cb").ok, true);
  assert.equal(validateRegistrationRedirectUri("http://[::1]:4000/cb").ok, true);

  // Blocked schemes (including non-http schemes on localhost!)
  assert.equal(validateRegistrationRedirectUri("http://app.example.com/cb").ok, false);
  assert.equal(validateRegistrationRedirectUri("file://localhost/etc/passwd").ok, false);
  assert.equal(validateRegistrationRedirectUri("ftp://127.0.0.1/cb").ok, false);
  assert.equal(validateRegistrationRedirectUri("javascript:alert(1)").ok, false);
  assert.equal(validateRegistrationRedirectUri("data:text/html,hi").ok, false);

  // Blocked fragments and embedded credentials
  assert.equal(validateRegistrationRedirectUri("https://app.example.com/cb#frag").ok, false);
  assert.equal(validateRegistrationRedirectUri("https://user:pass@app.example.com/cb").ok, false);
  assert.equal(validateRegistrationRedirectUri("http://user@localhost:3000/cb").ok, false);

  // RFC 8252 §7.3 dynamic loopback port matching
  const client = {
    redirectUris: [
      "https://myapp.example/callback",
      "http://127.0.0.1:3000/cb",
      "http://localhost/dev?mode=1",
      "not-even-a-valid-url", // ensures corrupt DB rows don't crash matching
    ],
  };

  assert.equal(redirectAllowed(client, "https://myapp.example/callback"), true);
  assert.equal(redirectAllowed(client, "https://myapp.example/callback?extra=1"), false);
  assert.equal(redirectAllowed(client, "https://myapp.example:8443/callback"), false);

  // Loopback dynamic port allowed only with exact protocol, host, path, and query
  assert.equal(redirectAllowed(client, "http://127.0.0.1:9999/cb"), true);
  assert.equal(redirectAllowed(client, "http://127.0.0.1:9999/cb?injected=1"), false);
  assert.equal(redirectAllowed(client, "http://127.0.0.1:9999/cb#frag"), false);
  assert.equal(redirectAllowed(client, "https://127.0.0.1:9999/cb"), false);
  assert.equal(redirectAllowed(client, "http://127.0.0.1:9999/other"), false);
  assert.equal(redirectAllowed(client, "http://localhost:5173/dev?mode=1"), true);
  assert.equal(redirectAllowed(client, "http://localhost:5173/dev?mode=2"), false);
  assert.equal(redirectAllowed(client, "http://evil@127.0.0.1:9999/cb"), false);
});

test("RFC 9207 buildAuthorizationErrorUrl always includes iss on error redirects", () => {
  const url = new URL(
    buildAuthorizationErrorUrl("https://app.example/cb", {
      error: "access_denied",
      description: "Declined",
      state: "st_1",
      issuer: "https://protext.org",
    }),
  );
  assert.equal(url.searchParams.get("error"), "access_denied");
  assert.equal(url.searchParams.get("error_description"), "Declined");
  assert.equal(url.searchParams.get("state"), "st_1");
  assert.equal(url.searchParams.get("iss"), "https://protext.org");
});

/* ---------- 5. Basic Auth, Body Parsing & RFC 7591 Registration ---------- */

test("parseBasicAuthHeader and extractClientCredentials handle RFC 6749 §2.3 edge cases safely", () => {
  // Secret containing colons + '+' decoded as space per RFC 6749 §2.3.1
  const raw = Buffer.from("px_client:sec%3Aret+with:colons").toString("base64");
  const ok = parseBasicAuthHeader(`Basic ${raw}`);
  assert.equal(ok.ok, true);
  if (ok.ok && ok.present) {
    assert.equal(ok.clientId, "px_client");
    assert.equal(ok.clientSecret, "sec:ret with:colons");
  }

  // Malformed percent-encoding returns error instead of throwing URIError
  const badPct = Buffer.from("px_client:%E0%A4%A").toString("base64");
  assert.equal(parseBasicAuthHeader(`Basic ${badPct}`).ok, false);

  // Missing colon returns error
  const noColon = Buffer.from("justclientid").toString("base64");
  assert.equal(parseBasicAuthHeader(`Basic ${noColon}`).ok, false);

  // Invalid base64 returns error
  assert.equal(parseBasicAuthHeader("Basic !!!notbase64!!!").ok, false);

  // Reject simultaneous Basic header + client_secret in body (RFC 6749 §2.3)
  const both = extractClientCredentials({
    authorizationHeader: `Basic ${raw}`,
    body: new URLSearchParams({ client_secret: "other" }),
  });
  assert.equal(both.ok, false);
  if (!both.ok) assert.equal(both.status, 400);

  // Reject mismatched client_id between Basic and body
  const mismatch = extractClientCredentials({
    authorizationHeader: `Basic ${raw}`,
    body: new URLSearchParams({ client_id: "px_other" }),
  });
  assert.equal(mismatch.ok, false);
  if (!mismatch.ok) assert.equal(mismatch.status, 400);
});

test("parseFormOrJsonBody never crashes on malformed JSON, null, arrays, or nested objects", () => {
  assert.equal(parseFormOrJsonBody("application/json", "{bad json").ok, false);
  assert.equal(parseFormOrJsonBody("application/json", "null").ok, false);
  assert.equal(parseFormOrJsonBody("application/json", "[]").ok, false);
  assert.equal(parseFormOrJsonBody("application/json", '{"code":{"nested":1}}').ok, false);
  const okJson = parseFormOrJsonBody("application/json", '{"grant_type":"authorization_code","code":"abc"}');
  assert.equal(okJson.ok, true);
  if (okJson.ok) assert.equal(okJson.params.get("code"), "abc");
});

test("validateRegistrationPayload enforces RFC 7591 metadata, auth methods, and grant/response types", () => {
  const pub = validateRegistrationPayload({
    client_name: "Demo App",
    redirect_uris: ["https://app.example/cb", "https://app.example/cb"],
  });
  assert.equal(pub.ok, true);
  if (pub.ok) {
    assert.equal(pub.authMethod, "none");
    assert.equal(pub.confidential, false);
    assert.deepEqual(pub.redirectUris, ["https://app.example/cb"]); // deduped
  }

  // Preserves client_secret_basic faithfully
  const basic = validateRegistrationPayload({
    client_name: "Server App",
    redirect_uris: ["https://srv.example/cb"],
    token_endpoint_auth_method: "client_secret_basic",
    client_uri: "https://srv.example",
    logo_uri: "https://srv.example/logo.png",
  });
  assert.equal(basic.ok, true);
  if (basic.ok) {
    assert.equal(basic.authMethod, "client_secret_basic");
    assert.equal(basic.confidential, true);
  }

  // Rejects unsupported auth methods, implicit response_type, password grant_type, non-https client_uri, non-object
  assert.equal(validateRegistrationPayload(null).ok, false);
  assert.equal(
    validateRegistrationPayload({ client_name: "Bad", redirect_uris: ["https://a.example/cb"], token_endpoint_auth_method: "private_key_jwt" }).ok,
    false,
  );
  assert.equal(
    validateRegistrationPayload({ client_name: "Bad", redirect_uris: ["https://a.example/cb"], response_types: ["token"] }).ok,
    false,
  );
  assert.equal(
    validateRegistrationPayload({ client_name: "Bad", redirect_uris: ["https://a.example/cb"], grant_types: ["password"] }).ok,
    false,
  );
  assert.equal(
    validateRegistrationPayload({ client_name: "Bad", redirect_uris: ["https://a.example/cb"], client_uri: "https://not valid" }).ok,
    false,
  );
  assert.equal(
    validateRegistrationPayload({ client_name: "Bad", redirect_uris: ["https://a.example/cb"], logo_uri: "javascript:alert(1)" }).ok,
    false,
  );
  assert.equal(
    validateRegistrationPayload({ client_name: "Bad", redirect_uris: ["file://localhost/etc/passwd"] }).ok,
    false,
  );
});

/* ---------- 6. Consented Context Bundle Scoping & Refresh Downscoping ---------- */

test("filterItemsByGrantScope enforces item-level consent AND grant/token scope intersection", () => {
  const vault = [
    { id: "i_name", kind: "identity.name", value: "Ada" },
    { id: "i_work1", kind: "work.building", value: "Protext" },
    { id: "i_work2", kind: "work.looking-for", value: "secret unticked item" },
    { id: "i_mem", kind: "memory.note", value: "Private AI memory" },
    { id: "i_email", kind: "contact.email", value: "ada@example.com" },
  ];

  // User granted i_name, i_work1, i_mem under grant scopes [openid, profile, context:work, context:memory],
  // but the active token was downscoped to [openid, context:work]
  const allowed = intersectCategorySets(
    categoriesForScopes(["openid", "profile", "context:work", "context:memory"]),
    categoriesForScopes(["openid", "context:work"]),
  );
  const released = filterItemsByGrantScope(vault, {
    grantItemIds: ["i_name", "i_work1", "i_mem"],
    allowedCategories: allowed,
    categoryOf,
  });
  assert.deepEqual(released.map((x) => x.id), ["i_work1"]);
});

test("resolveGrantItemIdsForConsent blocks forged out-of-scope item IDs and preserves untouched categories", () => {
  const result = resolveGrantItemIdsForConsent({
    // Attacker tries to smuggle i_mem into a consent form that only asked for context:work
    submittedOwnedItems: [
      { id: "i_work1", kind: "work.building" },
      { id: "i_mem_forged", kind: "memory.note" },
    ],
    // User previously consented to i_name under profile (not shown on this context:work-only re-consent)
    // and previously had i_work_old which they unticked on this screen
    existingGrantedItems: [
      { id: "i_name", kind: "identity.name" },
      { id: "i_work_old", kind: "work.looking-for" },
    ],
    requestedCategories: categoriesForScopes(["openid", "context:work"]),
    categoryOf,
  });

  assert.deepEqual(result.sort(), ["i_name", "i_work1"]);
});

test("validateRefreshScopes allows RFC 6749 §6 downscoping and blocks scope escalation", () => {
  const base = {
    tokenScopes: ["openid", "profile", "context:work", "offline_access"],
    grantScopes: ["openid", "profile", "context:work", "offline_access"],
    parseScopes,
    validScopes,
    categoriesForScopes,
  };

  // Downscoping from profile + context:work -> context:work + offline_access is allowed
  const down = validateRefreshScopes({ ...base, requestedRaw: "openid context:work offline_access" });
  assert.equal(down.ok, true);
  if (down.ok) assert.deepEqual(down.scopes, ["openid", "context:work", "offline_access"]);

  // Escalating to context:memory is rejected
  const escalate = validateRefreshScopes({ ...base, requestedRaw: "openid context:work context:memory" });
  assert.equal(escalate.ok, false);

  // Escalating to context:* is rejected
  const wildcard = validateRefreshScopes({ ...base, requestedRaw: "openid context:*" });
  assert.equal(wildcard.ok, false);

  // Dropping openid is rejected
  const noOpenid = validateRefreshScopes({ ...base, requestedRaw: "context:work" });
  assert.equal(noOpenid.ok, false);
});

/* ---------- 7. Cryptographic RS256 JWKS, at_hash & Cross-JWT Confusion Defense ---------- */

test("sanitizePublicJwk strips all private RSA parameters and guarantees matching kid", async () => {
  const { privateKey } = await generateKeyPair("RS256", { modulusLength: 2048, extractable: true });
  const privJwk = await exportJWK(privateKey);
  privJwk.oth = [{ r: "x", d: "y", t: "z" }];
  privJwk.key_ops = ["sign"];

  const { pub, kid } = sanitizePublicJwk(privJwk, "fallback-kid-1");
  assert.equal(kid, "fallback-kid-1");
  assert.equal(pub.kid, "fallback-kid-1");
  assert.equal(pub.use, "sig");
  assert.equal(pub.alg, "RS256");
  assert.equal(pub.kty, "RSA");
  for (const secretField of ["d", "p", "q", "dp", "dq", "qi", "oth", "k", "key_ops"]) {
    assert.equal(pub[secretField], undefined, `private field ${secretField} must be stripped`);
  }
});

test("computeAtHash matches OIDC Core RS256 spec and explicit JWT typ separates id_token from context_token", async () => {
  const accessToken = "protext_sample_access_token_12345";
  const expectedAtHash = createHash("sha256").update(accessToken, "ascii").digest().subarray(0, 16).toString("base64url");
  assert.equal(computeAtHash(accessToken), expectedAtHash);

  const { privateKey, publicKey } = await generateKeyPair("RS256", { modulusLength: 2048 });
  const ctxJwt = await new SignJWT({ sub: "u_1", protext: { protext: "0.1", items: [] } })
    .setProtectedHeader({ alg: "RS256", kid: "k1", typ: "protext+jwt" })
    .setIssuer("https://protext.org")
    .setAudience("px_client")
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);

  // Verifying context_token as protext+jwt succeeds
  const verified = await jwtVerify(ctxJwt, publicKey, { issuer: "https://protext.org", audience: "px_client", typ: "protext+jwt" });
  assert.equal(verified.payload.sub, "u_1");

  // Passing context_token where an id_token (typ: "JWT") is expected fails cleanly
  await assert.rejects(
    () => jwtVerify(ctxJwt, publicKey, { issuer: "https://protext.org", audience: "px_client", typ: "JWT" }),
    /typ/,
  );
});

/* ---------- 8. Safe URLs, Open Redirect Defense, OIDC Claims & Reserved Handles ---------- */

test("safeNextPath, parseHttpsUrl, isSafeHttpUrl, and safeHostname block XSS and open redirects", () => {
  assert.equal(safeNextPath("/me"), "/me");
  assert.equal(safeNextPath("/oidc/authorize?client_id=px_1"), "/oidc/authorize?client_id=px_1");
  assert.equal(safeNextPath("//evil.com"), null);
  assert.equal(safeNextPath("/\\evil.com"), null);
  assert.equal(safeNextPath("https://evil.com"), null);
  assert.equal(safeNextPath("/me\r\nLocation: https://evil.com"), null);

  assert.equal(parseHttpsUrl("https://protext.org/spec"), "https://protext.org/spec");
  assert.equal(parseHttpsUrl("http://protext.org/spec"), null);
  assert.equal(parseHttpsUrl("javascript:alert(1)"), null);
  assert.equal(parseHttpsUrl("https://not valid"), null);

  assert.equal(isSafeHttpUrl("https://example.com"), true);
  assert.equal(isSafeHttpUrl("http://localhost:3000"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("data:text/html,<script>alert(1)</script>"), false);

  assert.equal(safeHostname("https://protext.org/docs"), "protext.org");
  assert.equal(safeHostname("not-a-url"), null);
  assert.equal(safeHostname("javascript:alert(1)"), null);
});

test("oidcClaims extracts structured link.website URLs and toWire strips unsafe source.url", () => {
  const wire = toWire({
    id: "it_1",
    kind: "link.website",
    value: { url: "https://ada.dev", label: "Portfolio" },
    label: "Portfolio",
    source: { provider: "america.co", url: "javascript:alert(1)", importedAt: "2026-12-18T00:00:00Z" },
    updatedAt: new Date("2026-12-18T00:00:00Z"),
  });
  assert.equal(wire.source.url, undefined);

  const claims = oidcClaims([
    wire,
    { id: "it_2", kind: "contact.email", value: "ada@ada.dev", source: { provider: "manual", imported_at: "2026-12-18T00:00:00Z" }, updated_at: "2026-12-18T00:00:00Z" },
  ]);
  assert.equal(claims.website, "https://ada.dev");
  assert.equal(claims.email, "ada@ada.dev");
  assert.equal(claims.email_verified, false);

  assert.equal(normalizeHandle("  @Protext-User "), "protext-user");
  assert.notEqual(handleProblem("oidc"), null);
  assert.notEqual(handleProblem("llms-full.txt"), null);
  assert.equal(handleProblem("ada-lovelace"), null);
});

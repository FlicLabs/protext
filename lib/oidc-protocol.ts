import { createHash, timingSafeEqual } from "node:crypto";
import type { JWK } from "jose";

/**
 * Pure PROTEXT/0.1 OIDC & OAuth 2.1 security validation primitives.
 * Zero DB / Next.js runtime dependencies so the exact production validation code
 * is directly unit-tested under Node.
 */

/* ---------- constant-time comparison ---------- */

/**
 * Constant-time string comparison that also masks length differences by comparing
 * SHA-256 digests when lengths differ, while using direct timingSafeEqual on equal lengths.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) {
    const ha = createHash("sha256").update(ba).digest();
    const hb = createHash("sha256").update(bb).digest();
    timingSafeEqual(ha, hb);
    return false;
  }
  return timingSafeEqual(ba, bb);
}

/* ---------- PKCE (RFC 7636 + OAuth 2.1) ---------- */

/** Base64url-encoded 256-bit SHA-256 digest: exactly 43 unpadded base64url chars. */
export const PKCE_CHALLENGE_S256_RE = /^[A-Za-z0-9_-]{43}$/;

/** RFC 7636 §4.1 code_verifier: 43–128 chars from unreserved URI set [A-Za-z0-9-._~]. */
export const PKCE_VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;

export function computeS256Challenge(verifier: string): string {
  return createHash("sha256").update(verifier, "ascii").digest("base64url");
}

export function verifyPkceS256(verifier: string, expectedChallenge: string): boolean {
  if (!PKCE_VERIFIER_RE.test(verifier)) return false;
  if (!PKCE_CHALLENGE_S256_RE.test(expectedChallenge)) return false;
  return constantTimeEqual(computeS256Challenge(verifier), expectedChallenge);
}

export type PkceAuthorizeCheck =
  | { ok: true; challenge: string | null; method: "S256" | null }
  | { ok: false; error: "invalid_request"; description: string };

export function validatePkceAuthorizeParams(params: {
  isPublicClient: boolean;
  codeChallenge?: string | null;
  codeChallengeMethod?: string | null;
}): PkceAuthorizeCheck {
  const challenge = params.codeChallenge?.trim() || null;
  const rawMethod = params.codeChallengeMethod?.trim() || null;

  if (params.isPublicClient && !challenge) {
    return { ok: false, error: "invalid_request", description: "Public clients must use PKCE (code_challenge with S256)." };
  }
  if (!challenge && rawMethod) {
    return { ok: false, error: "invalid_request", description: "code_challenge is required when code_challenge_method is provided." };
  }
  if (!challenge) {
    return { ok: true, challenge: null, method: null };
  }
  const method = rawMethod ?? "plain";
  if (method !== "S256") {
    return { ok: false, error: "invalid_request", description: "code_challenge_method must be S256." };
  }
  if (!PKCE_CHALLENGE_S256_RE.test(challenge)) {
    return { ok: false, error: "invalid_request", description: "code_challenge must be a 43-character base64url S256 digest." };
  }
  return { ok: true, challenge, method: "S256" };
}

/* ---------- state, nonce, prompt & HPP query validation ---------- */

const CONTROL_CHARS_RE = /[\x00-\x1f\x7f]/;
export const MAX_OPAQUE_PARAM_LENGTH = 512;

export function validateOpaqueParam(
  value: string | null | undefined,
  name: string,
  maxLength = MAX_OPAQUE_PARAM_LENGTH,
): { ok: true; value: string | null } | { ok: false; error: "invalid_request"; description: string } {
  if (value == null || value === "") return { ok: true, value: null };
  if (value.length > maxLength) {
    return { ok: false, error: "invalid_request", description: `${name} exceeds maximum length of ${maxLength} characters.` };
  }
  if (CONTROL_CHARS_RE.test(value)) {
    return { ok: false, error: "invalid_request", description: `${name} contains disallowed control characters.` };
  }
  return { ok: true, value };
}

export const SUPPORTED_PROMPTS = new Set(["none", "consent", "login"]);

export type PromptCheck =
  | { ok: true; prompts: Set<string> }
  | { ok: false; error: "invalid_request"; description: string };

export function parsePromptParam(raw: string | null | undefined): PromptCheck {
  if (!raw || !raw.trim()) return { ok: true, prompts: new Set() };
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  const prompts = new Set<string>();
  for (const p of parts) {
    if (!SUPPORTED_PROMPTS.has(p)) {
      return { ok: false, error: "invalid_request", description: `Unsupported prompt value "${p}".` };
    }
    prompts.add(p);
  }
  if (prompts.has("none") && prompts.size > 1) {
    return { ok: false, error: "invalid_request", description: "prompt=none cannot be combined with other prompt values." };
  }
  return { ok: true, prompts };
}

/** RFC 6749 §3.1: request parameters MUST NOT be included more than once. */
export function findDuplicateQueryParam(
  q: Record<string, string | string[] | undefined>,
  keys: readonly string[],
): string | null {
  for (const k of keys) {
    const v = q[k];
    if (Array.isArray(v) && v.length > 1) return k;
  }
  return null;
}

/* ---------- redirect_uri & safe URL validation (RFC 6749 §3.1.2 + RFC 8252 §7.3) ---------- */

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

export function isLoopbackHost(hostname: string): boolean {
  return LOOPBACK_HOSTS.has(hostname.toLowerCase());
}

export function validateRegistrationRedirectUri(uri: string): { ok: true; normalized: string } | { ok: false; reason: string } {
  if (typeof uri !== "string" || !uri || uri.length > 2048 || CONTROL_CHARS_RE.test(uri)) {
    return { ok: false, reason: "must be a valid URL (max 2048 chars)" };
  }
  let u: URL;
  try {
    u = new URL(uri);
  } catch {
    return { ok: false, reason: "is not a valid URL" };
  }
  if (u.hash) return { ok: false, reason: "must not include a fragment" };
  if (u.username || u.password) return { ok: false, reason: "must not include userinfo credentials" };
  if (u.protocol === "https:" && u.hostname) return { ok: true, normalized: uri };
  if (u.protocol === "http:" && u.hostname && isLoopbackHost(u.hostname)) return { ok: true, normalized: uri };
  return { ok: false, reason: "must use https (or http on localhost / 127.0.0.1 / [::1])" };
}

export function redirectAllowed(client: { redirectUris: string[] }, uri: string): boolean {
  if (!validateRegistrationRedirectUri(uri).ok) return false;
  if (client.redirectUris.includes(uri)) return true;
  // Loopback dynamic port matching per RFC 8252 §7.3 — strictly http loopback with identical host, path, and query.
  try {
    const u = new URL(uri);
    if (u.protocol !== "http:" || !isLoopbackHost(u.hostname) || u.hash || u.username || u.password) return false;
    return client.redirectUris.some((r) => {
      try {
        const x = new URL(r);
        return (
          x.protocol === "http:" &&
          x.hostname.toLowerCase() === u.hostname.toLowerCase() &&
          x.pathname === u.pathname &&
          x.search === u.search &&
          !x.hash &&
          !x.username &&
          !x.password
        );
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

export function parseHttpsUrl(raw: string | null | undefined, maxLength = 500): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLength || CONTROL_CHARS_RE.test(trimmed)) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:" || !u.hostname || u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== "string" || CONTROL_CHARS_RE.test(raw)) return false;
  try {
    const u = new URL(raw);
    return (u.protocol === "https:" || u.protocol === "http:") && Boolean(u.hostname);
  } catch {
    return false;
  }
}

export function safeHostname(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.hostname || null;
  } catch {
    return null;
  }
}

/** Prevents open redirects via //evil.com, /\evil.com, or CRLF injection. */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  if (CONTROL_CHARS_RE.test(raw)) return null;
  return raw;
}

/* ---------- RFC 9207 authorization error URL builder ---------- */

export function buildAuthorizationErrorUrl(
  redirectUri: string,
  params: { error: string; description?: string; state?: string | null; issuer: string },
): string {
  const u = new URL(redirectUri);
  u.searchParams.set("error", params.error);
  if (params.description) u.searchParams.set("error_description", params.description);
  if (params.state) u.searchParams.set("state", params.state);
  u.searchParams.set("iss", params.issuer);
  return u.toString();
}

/* ---------- RFC 6749 token/revoke body & Basic client authentication ---------- */

export type BodyParseResult =
  | { ok: true; params: URLSearchParams }
  | { ok: false; error: "invalid_request"; description: string };

export function parseFormOrJsonBody(contentType: string | null, rawText: string): BodyParseResult {
  const ct = (contentType ?? "").toLowerCase();
  if (ct.includes("application/json")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, error: "invalid_request", description: "Malformed JSON request body." };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "invalid_request", description: "JSON body must be an object." };
    }
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === undefined || v === null) continue;
      if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
        params.set(k, String(v));
      } else {
        return { ok: false, error: "invalid_request", description: `Parameter "${k}" must be a scalar value.` };
      }
    }
    return { ok: true, params };
  }
  return { ok: true, params: new URLSearchParams(rawText) };
}

function decodeFormComponent(s: string): string | null {
  try {
    return decodeURIComponent(s.replace(/\+/g, " "));
  } catch {
    return null;
  }
}

export type BasicAuthResult =
  | { ok: true; present: false }
  | { ok: true; present: true; clientId: string; clientSecret: string }
  | { ok: false; error: "invalid_client"; description: string };

/** RFC 6749 §2.3.1: Basic auth header with application/x-www-form-urlencoded decoding and first-colon split. */
export function parseBasicAuthHeader(header: string | null | undefined): BasicAuthResult {
  if (!header) return { ok: true, present: false };
  const m = /^Basic\s+([^\s]+)\s*$/i.exec(header.trim());
  if (!m) {
    if (/^Basic\b/i.test(header.trim())) {
      return { ok: false, error: "invalid_client", description: "Malformed Basic authorization header." };
    }
    return { ok: true, present: false };
  }
  const b64 = m[1];
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64) || b64.length % 4 === 1) {
    return { ok: false, error: "invalid_client", description: "Invalid base64 in Basic authorization header." };
  }
  const decoded = Buffer.from(b64, "base64").toString("utf8");
  const idx = decoded.indexOf(":");
  if (idx === -1) {
    return { ok: false, error: "invalid_client", description: "Basic authorization header missing colon separator." };
  }
  const rawId = decoded.slice(0, idx);
  const rawSecret = decoded.slice(idx + 1);
  const clientId = decodeFormComponent(rawId);
  const clientSecret = decodeFormComponent(rawSecret);
  if (clientId === null || clientSecret === null) {
    return { ok: false, error: "invalid_client", description: "Malformed percent-encoding in Basic authorization header." };
  }
  return { ok: true, present: true, clientId, clientSecret };
}

export type ClientCredentialExtraction =
  | { ok: true; clientId: string; clientSecret: string | null; usedBasic: boolean }
  | { ok: false; status: 400 | 401; error: "invalid_request" | "invalid_client"; description: string; usedBasic: boolean };

/** RFC 6749 §2.3: forbids multiple client authentication methods or mismatched client_ids. */
export function extractClientCredentials(input: {
  authorizationHeader: string | null;
  body: URLSearchParams;
}): ClientCredentialExtraction {
  const basic = parseBasicAuthHeader(input.authorizationHeader);
  if (!basic.ok) {
    return { ok: false, status: 401, error: "invalid_client", description: basic.description, usedBasic: true };
  }
  const bodyClientId = input.body.get("client_id");
  const bodyClientSecret = input.body.get("client_secret");

  if (basic.present) {
    if (bodyClientSecret !== null) {
      return {
        ok: false,
        status: 400,
        error: "invalid_request",
        description: "Client must not use more than one authentication method (Basic header and client_secret body).",
        usedBasic: true,
      };
    }
    if (bodyClientId !== null && bodyClientId !== basic.clientId) {
      return {
        ok: false,
        status: 400,
        error: "invalid_request",
        description: "client_id in body does not match Basic authorization header.",
        usedBasic: true,
      };
    }
    return { ok: true, clientId: basic.clientId, clientSecret: basic.clientSecret, usedBasic: true };
  }
  return { ok: true, clientId: bodyClientId ?? "", clientSecret: bodyClientSecret, usedBasic: false };
}

/* ---------- RFC 7591 dynamic client registration validation ---------- */

export const ALLOWED_TOKEN_AUTH_METHODS = ["none", "client_secret_basic", "client_secret_post"] as const;
export type TokenAuthMethod = (typeof ALLOWED_TOKEN_AUTH_METHODS)[number];

const SUPPORTED_GRANT_TYPES = new Set(["authorization_code", "refresh_token"]);
const SUPPORTED_RESPONSE_TYPES = new Set(["code"]);

export type RegistrationValidation =
  | {
      ok: true;
      name: string;
      redirectUris: string[];
      website: string | null;
      logoUrl: string | null;
      authMethod: TokenAuthMethod;
      confidential: boolean;
    }
  | { ok: false; error: "invalid_client_metadata" | "invalid_redirect_uri"; description: string };

export function validateRegistrationPayload(raw: unknown): RegistrationValidation {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "invalid_client_metadata", description: "Body must be a JSON object." };
  }
  const b = raw as Record<string, unknown>;
  const name = typeof b.client_name === "string" ? b.client_name.trim().slice(0, 80) : "";
  if (name.length < 2 || CONTROL_CHARS_RE.test(name)) {
    return { ok: false, error: "invalid_client_metadata", description: "client_name required (2–80 printable chars)." };
  }
  if (!Array.isArray(b.redirect_uris) || b.redirect_uris.length === 0 || b.redirect_uris.length > 10) {
    return { ok: false, error: "invalid_redirect_uri", description: "1–10 redirect_uris required." };
  }
  const uris: string[] = [];
  const seen = new Set<string>();
  for (const entry of b.redirect_uris) {
    if (typeof entry !== "string") {
      return { ok: false, error: "invalid_redirect_uri", description: "Each redirect_uri must be a string." };
    }
    const check = validateRegistrationRedirectUri(entry);
    if (!check.ok) {
      return { ok: false, error: "invalid_redirect_uri", description: `${entry}: ${check.reason}.` };
    }
    if (!seen.has(entry)) {
      seen.add(entry);
      uris.push(entry);
    }
  }

  let website: string | null = null;
  if (b.client_uri !== undefined && b.client_uri !== null && b.client_uri !== "") {
    if (typeof b.client_uri !== "string") {
      return { ok: false, error: "invalid_client_metadata", description: "client_uri must be an https URL." };
    }
    website = parseHttpsUrl(b.client_uri);
    if (!website) {
      return { ok: false, error: "invalid_client_metadata", description: "client_uri must be a valid https URL." };
    }
  }

  let logoUrl: string | null = null;
  if (b.logo_uri !== undefined && b.logo_uri !== null && b.logo_uri !== "") {
    if (typeof b.logo_uri !== "string") {
      return { ok: false, error: "invalid_client_metadata", description: "logo_uri must be an https URL." };
    }
    logoUrl = parseHttpsUrl(b.logo_uri);
    if (!logoUrl) {
      return { ok: false, error: "invalid_client_metadata", description: "logo_uri must be a valid https URL." };
    }
  }

  const rawAuthMethod = b.token_endpoint_auth_method ?? "none";
  if (typeof rawAuthMethod !== "string" || !(ALLOWED_TOKEN_AUTH_METHODS as readonly string[]).includes(rawAuthMethod)) {
    return {
      ok: false,
      error: "invalid_client_metadata",
      description: `token_endpoint_auth_method must be one of: ${ALLOWED_TOKEN_AUTH_METHODS.join(", ")}.`,
    };
  }
  const authMethod = rawAuthMethod as TokenAuthMethod;

  if (b.grant_types !== undefined) {
    if (!Array.isArray(b.grant_types) || b.grant_types.length === 0 || !b.grant_types.every((g) => typeof g === "string" && SUPPORTED_GRANT_TYPES.has(g))) {
      return { ok: false, error: "invalid_client_metadata", description: "Only grant_types authorization_code and refresh_token are supported." };
    }
  }

  if (b.response_types !== undefined) {
    if (!Array.isArray(b.response_types) || b.response_types.length === 0 || !b.response_types.every((r) => typeof r === "string" && SUPPORTED_RESPONSE_TYPES.has(r))) {
      return { ok: false, error: "invalid_client_metadata", description: "Only response_type code is supported." };
    }
  }

  return {
    ok: true,
    name,
    redirectUris: uris,
    website,
    logoUrl,
    authMethod,
    confidential: authMethod !== "none",
  };
}

/* ---------- Consented Context Bundle Scoping & Refresh Downscoping ---------- */

export function intersectCategorySets<T extends string>(a: ReadonlySet<T>, b: ReadonlySet<T>): Set<T> {
  const out = new Set<T>();
  for (const item of a) {
    if (b.has(item)) out.add(item);
  }
  return out;
}

/**
 * Pure grant + scope intersection filter.
 * Guarantees an item can ONLY leave the vault if:
 * 1) its ID is explicitly in the person's grantItemIds, AND
 * 2) its category is inside allowedCategories (grant scopes ∩ token scopes).
 */
export function filterItemsByGrantScope<T extends { id: string; kind: string }, C extends string>(
  items: readonly T[],
  opts: {
    grantItemIds: readonly string[];
    allowedCategories: ReadonlySet<C>;
    categoryOf: (kind: string) => C | null;
  },
): T[] {
  if (!opts.grantItemIds.length || opts.allowedCategories.size === 0) return [];
  const grantedIds = new Set(opts.grantItemIds);
  return items.filter((item) => {
    if (!grantedIds.has(item.id)) return false;
    const cat = opts.categoryOf(item.kind);
    return cat !== null && opts.allowedCategories.has(cat);
  });
}

/**
 * Computes the updated grant.itemIds after a consent submission:
 * - Rejects any submitted item ID whose category is NOT in requestedCategories (blocks form forgery).
 * - Preserves previously-consented items belonging to categories NOT shown on this narrower consent screen.
 */
export function resolveGrantItemIdsForConsent<C extends string>(opts: {
  submittedOwnedItems: ReadonlyArray<{ id: string; kind: string }>;
  existingGrantedItems: ReadonlyArray<{ id: string; kind: string }>;
  requestedCategories: ReadonlySet<C>;
  categoryOf: (kind: string) => C | null;
}): string[] {
  const out = new Set<string>();
  // Keep previously consented items whose category was NOT part of this consent screen
  for (const prev of opts.existingGrantedItems) {
    const cat = opts.categoryOf(prev.kind);
    if (cat !== null && !opts.requestedCategories.has(cat)) {
      out.add(prev.id);
    }
  }
  // Add strictly the items ticked on this consent screen that belong to requestedCategories
  for (const sub of opts.submittedOwnedItems) {
    const cat = opts.categoryOf(sub.kind);
    if (cat !== null && opts.requestedCategories.has(cat)) {
      out.add(sub.id);
    }
  }
  return Array.from(out);
}

/**
 * RFC 6749 §6 refresh scope validation:
 * - Omitted scope keeps tokenScopes (intersected with current grantScopes).
 * - Requested scope MUST be valid, include `openid`, and MUST NOT widen beyond tokenScopes/grantScopes.
 */
export function validateRefreshScopes(opts: {
  requestedRaw: string | null;
  tokenScopes: readonly string[];
  grantScopes: readonly string[];
  parseScopes: (raw: string | null | undefined) => string[];
  validScopes: (scopes: string[]) => boolean;
  categoriesForScopes: (scopes: string[]) => Set<string>;
}): { ok: true; scopes: string[] } | { ok: false; error: "invalid_scope"; description: string } {
  const baseScopes = opts.tokenScopes.filter((s) => opts.grantScopes.includes(s));
  if (opts.requestedRaw == null || !opts.requestedRaw.trim()) {
    return { ok: true, scopes: baseScopes.length ? baseScopes : [...opts.tokenScopes] };
  }
  const req = opts.parseScopes(opts.requestedRaw);
  if (!req.includes("openid") || !opts.validScopes(req)) {
    return { ok: false, error: "invalid_scope", description: "Refresh scope must include openid and contain only known scopes." };
  }
  const baseSet = new Set(baseScopes);
  const allowedCats = intersectCategorySets(
    opts.categoriesForScopes([...opts.tokenScopes]),
    opts.categoriesForScopes([...opts.grantScopes]),
  );
  for (const s of req) {
    if (s === "openid") continue;
    if (s === "offline_access") {
      if (!baseSet.has("offline_access")) {
        return { ok: false, error: "invalid_scope", description: "Cannot add offline_access on refresh." };
      }
      continue;
    }
    const reqCats = opts.categoriesForScopes([s]);
    for (const c of reqCats) {
      if (!allowedCats.has(c)) {
        return { ok: false, error: "invalid_scope", description: `Scope "${s}" exceeds original grant.` };
      }
    }
  }
  return { ok: true, scopes: req };
}

/* ---------- OIDC at_hash & Public JWK sanitization ---------- */

/** OIDC Core §3.1.3.6 at_hash for RS256: base64url(left-most 128 bits of SHA-256(access_token)). */
export function computeAtHash(accessToken: string): string {
  const digest = createHash("sha256").update(accessToken, "ascii").digest();
  return digest.subarray(0, digest.length / 2).toString("base64url");
}

/** Strips every private JWK field (including multi-prime `oth` and `key_ops`) and enforces consistent `kid`. */
export function sanitizePublicJwk(jwk: JWK, fallbackKid = "protext-1"): { pub: JWK; kid: string } {
  const kid = typeof jwk.kid === "string" && jwk.kid.trim() ? jwk.kid.trim() : fallbackKid;
  const {
    d: _d,
    p: _p,
    q: _q,
    dp: _dp,
    dq: _dq,
    qi: _qi,
    oth: _oth,
    k: _k,
    key_ops: _keyOps,
    ...rest
  } = jwk;
  return {
    kid,
    pub: { ...rest, kid, use: "sig", alg: "RS256" },
  };
}

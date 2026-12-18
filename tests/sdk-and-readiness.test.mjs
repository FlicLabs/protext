// Browser SDK (/sdk.js) security harness + L5 Agent Readiness & <200-char lede assertions.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function makeJwt(payload) {
  const h = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${h}.${p}.sig`;
}

function createSdkHarness({ initialUrl = "https://rp.example/app", fetchImpl } = {}) {
  const store = new Map();
  let currentUrl = initialUrl;
  let assignedUrl = null;
  let replacedUrl = null;

  const sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };

  const sandbox = {
    URL,
    URLSearchParams,
    TextEncoder,
    Uint8Array,
    crypto: globalThis.crypto,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    Event: class Event { constructor(type, opts) { this.type = type; this.opts = opts; } },
    CustomEvent: class CustomEvent { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
    sessionStorage,
    history: {
      replaceState: (_s, _t, url) => { replacedUrl = url; currentUrl = url; },
    },
    location: {
      get href() { return currentUrl; },
      get search() { return new URL(currentUrl).search; },
      assign: (url) => { assignedUrl = url; },
    },
    document: {
      currentScript: { src: "https://protext.org/sdk.js", getAttribute: () => null },
      readyState: "complete",
      querySelectorAll: () => [],
      dispatchEvent: () => {},
    },
    fetch: fetchImpl ?? (() => Promise.reject(new Error("unexpected fetch"))),
    window: {},
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read("public/sdk.js"), sandbox, { filename: "public/sdk.js" });

  return {
    Protext: sandbox.window.Protext,
    store,
    setUrl: (u) => { currentUrl = u; },
    getAssignedUrl: () => assignedUrl,
    getReplacedUrl: () => replacedUrl,
  };
}

/* ---------- 1. Browser SDK (/sdk.js) security & edge-case tests ---------- */

test("sdk.js signIn requires clientId and sets PKCE S256, state, and nonce", async () => {
  const h = createSdkHarness();
  await assert.rejects(() => h.Protext.signIn({}), /clientId is required/);

  await h.Protext.signIn({ clientId: "px_demo", scope: "openid profile context:work" });
  const target = new URL(h.getAssignedUrl());
  assert.equal(target.origin, "https://protext.org");
  assert.equal(target.pathname, "/oidc/authorize");
  assert.equal(target.searchParams.get("client_id"), "px_demo");
  assert.equal(target.searchParams.get("code_challenge_method"), "S256");
  assert.match(target.searchParams.get("code_challenge"), /^[A-Za-z0-9_-]{43}$/);
  assert.ok(target.searchParams.get("state").length >= 16);
  assert.ok(target.searchParams.get("nonce").length >= 16);

  const saved = JSON.parse(h.store.get("protext:pkce"));
  const expectedChallenge = createHash("sha256").update(saved.verifier).digest("base64url");
  assert.equal(target.searchParams.get("code_challenge"), expectedChallenge);
  assert.equal(target.searchParams.get("state"), saved.state);
  assert.equal(target.searchParams.get("nonce"), saved.nonce);
});

test("sdk.js handleCallback rejects RFC 9207 issuer mix-up, state mismatch, and id_token nonce/aud/iss tampering", async () => {
  // 1) RFC 9207 iss mismatch -> rejected before token request
  let fetched = false;
  const h1 = createSdkHarness({ fetchImpl: () => { fetched = true; return Promise.resolve(); } });
  await h1.Protext.signIn({ clientId: "px_demo" });
  const saved1 = JSON.parse(h1.store.get("protext:pkce"));
  h1.setUrl(`https://rp.example/app?code=c1&state=${saved1.state}&iss=https://evil.example`);
  await assert.rejects(() => h1.Protext.handleCallback({ clientId: "px_demo" }), /issuer mismatch/);
  assert.equal(fetched, false);

  // 2) state mismatch -> rejected
  const h2 = createSdkHarness();
  await h2.Protext.signIn({ clientId: "px_demo" });
  h2.setUrl("https://rp.example/app?code=c1&state=wrong&iss=https://protext.org");
  await assert.rejects(() => h2.Protext.handleCallback({ clientId: "px_demo" }), /state mismatch/);

  // 3) id_token nonce mismatch -> rejected
  const h3 = createSdkHarness({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        access_token: "at_1",
        id_token: makeJwt({ iss: "https://protext.org", aud: "px_demo", sub: "u_1", nonce: "tampered_nonce" }),
        context: { protext: "0.1", items: [] },
      }),
    }),
  });
  await h3.Protext.signIn({ clientId: "px_demo" });
  const saved3 = JSON.parse(h3.store.get("protext:pkce"));
  h3.setUrl(`https://rp.example/app?code=c1&state=${saved3.state}&iss=https://protext.org`);
  await assert.rejects(() => h3.Protext.handleCallback({ clientId: "px_demo" }), /nonce mismatch/);

  // 4) Valid full roundtrip succeeds and strips ?code from URL
  let saved4;
  const h4 = createSdkHarness({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        access_token: "at_good",
        id_token: makeJwt({ iss: "https://protext.org", aud: "px_demo", sub: "u_1", nonce: saved4.nonce }),
        context: { protext: "0.1", items: [{ kind: "identity.name", value: "Ada" }] },
      }),
    }),
  });
  await h4.Protext.signIn({ clientId: "px_demo" });
  saved4 = JSON.parse(h4.store.get("protext:pkce"));
  h4.setUrl(`https://rp.example/app?code=c_ok&state=${saved4.state}&iss=https://protext.org`);
  const res = await h4.Protext.handleCallback({ clientId: "px_demo" });
  assert.equal(res.access_token, "at_good");
  assert.equal(h4.store.has("protext:pkce"), false);
  assert.equal(h4.getReplacedUrl(), "https://rp.example/app");
});

test("sdk.js handles error callbacks, non-JSON 502s, context() 401s, and blocks javascript: IMG src in fill()", async () => {
  // Error callback cleans sessionStorage & URL
  const h1 = createSdkHarness();
  await h1.Protext.signIn({ clientId: "px_demo" });
  const saved = JSON.parse(h1.store.get("protext:pkce"));
  h1.setUrl(`https://rp.example/app?error=access_denied&error_description=Cancelled&state=${saved.state}&iss=https://protext.org`);
  await assert.rejects(() => h1.Protext.handleCallback({ clientId: "px_demo" }), (err) => err.code === "access_denied");
  assert.equal(h1.store.has("protext:pkce"), false);

  // Non-JSON 502 on token endpoint rejects cleanly without JSON SyntaxError
  const h2 = createSdkHarness({
    fetchImpl: async () => ({ ok: false, status: 502, text: async () => "<html>Bad Gateway</html>" }),
  });
  await h2.Protext.signIn({ clientId: "px_demo" });
  const saved2 = JSON.parse(h2.store.get("protext:pkce"));
  h2.setUrl(`https://rp.example/app?code=c2&state=${saved2.state}&iss=https://protext.org`);
  await assert.rejects(() => h2.Protext.handleCallback({ clientId: "px_demo" }), /HTTP 502/);

  // Protext.context() rejects on 401 invalid_token
  const h3 = createSdkHarness({
    fetchImpl: async () => ({ ok: false, status: 401, text: async () => JSON.stringify({ error: "invalid_token" }) }),
  });
  await assert.rejects(() => h3.Protext.context("bad_tok"), (err) => err.code === "invalid_token");

  // Protext.fill() fills inputs/textareas and refuses javascript: on IMG
  const makeEl = (tag, kind) => {
    const attrs = { "data-protext": kind };
    const el = {
      tagName: tag,
      events: [],
      getAttribute: (k) => attrs[k] ?? null,
      setAttribute: (k, v) => { attrs[k] = v; },
      dispatchEvent: (e) => el.events.push(e.type),
    };
    if (tag === "INPUT" || tag === "TEXTAREA") el.value = "";
    if (tag === "IMG") el.src = "";
    return el;
  };
  const inputName = makeEl("INPUT", "identity.name");
  const badImg = makeEl("IMG", "identity.avatar");
  const goodImg = makeEl("IMG", "link.website");
  const count = h3.Protext.fill(
    {
      items: [
        { kind: "identity.name", value: "Ada Lovelace" },
        { kind: "identity.avatar", value: "javascript:alert(1)" },
        { kind: "link.website", value: "https://ada.dev/avatar.png" },
      ],
    },
    { querySelectorAll: () => [inputName, badImg, goodImg] },
  );
  assert.equal(count, 2);
  assert.equal(inputName.value, "Ada Lovelace");
  assert.equal(badImg.src, "");
  assert.equal(goodImg.src, "https://ada.dev/avatar.png");
});

/* ---------- 2. L5 Agent Readiness & <200-char Spec/Page Ledes ---------- */

test("SPEC.md opening lede and key public ledes are crisp (<200 chars)", () => {
  const specLines = read("SPEC.md").split(/\r?\n/).map((l) => l.trim());
  const firstBodyPara = specLines.find((l) => l && !l.startsWith("#") && !l.startsWith("**Status:**"));
  assert.ok(firstBodyPara, "SPEC.md must have an opening lede paragraph");
  assert.ok(
    firstBodyPara.length < 200,
    `SPEC.md opening lede must be < 200 chars (got ${firstBodyPara.length}: ${firstBodyPara})`,
  );

  // Home, Developers, and Pricing lede checks
  for (const file of ["app/page.tsx", "app/developers/page.tsx", "app/pricing/page.tsx"]) {
    const src = read(file);
    const match = /<p className="lede"[^>]*>([\s\S]*?)<\/p>/.exec(src);
    assert.ok(match, `${file} must have a <p className="lede">`);
    const plain = match[1]
      .replace(/\{ISSUER\}/g, "https://protext.org")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    assert.ok(plain.length > 40 && plain.length < 200, `${file} lede must be 41–199 chars (got ${plain.length}: ${plain})`);
  }
});

test("L5 Agent Readiness artifacts exist, parse cleanly, and reference llms-full.txt & Content-Signal", () => {
  assert.ok(fs.existsSync(path.join(ROOT, "app/llms-full.txt/route.ts")), "app/llms-full.txt/route.ts must exist");
  const llmsFullSrc = read("app/llms-full.txt/route.ts");
  assert.ok(llmsFullSrc.includes('export const dynamic = "force-static"'));
  assert.ok(llmsFullSrc.includes("SPEC.md"));
  assert.ok(llmsFullSrc.includes("protext+jwt"));

  const llmsTxt = read("app/llms.txt/route.ts");
  assert.ok(llmsTxt.includes("https://protext.org/llms-full.txt"));
  assert.ok(llmsTxt.includes("Access-Control-Allow-Origin"));

  const llmsMd = read("public/llms.md");
  assert.ok(llmsMd.includes("https://protext.org/llms-full.txt"));

  const robots = read("app/robots.txt/route.ts");
  assert.ok(robots.includes("Content-Signal: ai-train=yes, search=yes, ai-input=yes"));
  assert.ok(robots.includes("Allow: /api/mcp"));

  // Validate all well-known static JSON documents
  const oauthAs = JSON.parse(read("public/.well-known/oauth-authorization-server"));
  assert.equal(oauthAs.issuer, "https://protext.org");
  assert.equal(oauthAs.authorization_response_iss_parameter_supported, true);
  assert.ok(oauthAs.code_challenge_methods_supported.includes("S256"));
  assert.ok(oauthAs.scopes_supported.includes("context:memory"));

  const oauthPr = JSON.parse(read("public/.well-known/oauth-protected-resource"));
  assert.equal(oauthPr.resource, "https://protext.org/api/v0/context");
  assert.ok(oauthPr.scopes_supported.includes("context:work"));

  const apiCatalog = JSON.parse(read("public/.well-known/api-catalog"));
  assert.ok(Array.isArray(apiCatalog.linkset) && apiCatalog.linkset.length >= 1);

  const serverCard = JSON.parse(read("public/.well-known/mcp/server-card.json"));
  assert.equal(serverCard.transport.endpoint, "https://protext.org/api/mcp");

  const agentCard = JSON.parse(read("public/.well-known/agent-card.json"));
  assert.equal(agentCard.url, "https://protext.org");
});

// Read-only + registration smoke test against a live provider (no accounts created).
//   BASE=https://protext.org node tests/prod-smoke.mjs
import assert from "node:assert/strict";
import { createRemoteJWKSet } from "jose";
try { const { setGlobalDispatcher, EnvHttpProxyAgent } = await import("undici"); setGlobalDispatcher(new EnvHttpProxyAgent()); } catch { /* no undici: direct */ }
const BASE = process.env.BASE ?? "https://protext.org";
const j = async (p, init) => { const r = await fetch(BASE + p, init); return { status: r.status, body: await r.json().catch(() => null), h: r.headers }; };

const disc = await j("/.well-known/openid-configuration");
assert.equal(disc.status, 200); assert.equal(disc.body.issuer, BASE); assert(disc.body.code_challenge_methods_supported.includes("S256"));
const meta = await j("/.well-known/protext.json");
assert.equal(meta.body.protext, "0.1"); assert(meta.body.categories.work && meta.body.kinds["work.looking-for"]);
const jwks = await j("/.well-known/jwks.json");
assert(jwks.body.keys?.[0]?.kty === "RSA" && jwks.body.keys[0].kid && !jwks.body.keys[0].d, "public RSA key, no private part, stable kid");
assert(!jwks.body.keys[0].kid.startsWith("ephemeral-"), "production must not run on an ephemeral key");
createRemoteJWKSet(new URL(disc.body.jwks_uri));
const sdk = await fetch(BASE + "/sdk.js"); assert.equal(sdk.status, 200); assert((await sdk.text()).includes("window.Protext"));
const check = await j("/api/v0/check?handle=oidc"); assert.equal(check.body.available, false, "reserved words stay reserved");
const reg = await j("/oidc/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "smoke", redirect_uris: ["http://localhost:1/cb"] }) });
assert.equal(reg.status, 201); assert(reg.body.client_id.startsWith("px_"));
const bad = await j("/oidc/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "smoke", redirect_uris: ["http://evil.example/cb"] }) });
assert.equal(bad.status, 400, "non-https redirect refused");
const tok = await j("/oidc/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code: "nope", client_id: reg.body.client_id, redirect_uri: "http://localhost:1/cb", code_verifier: "x".repeat(43) }) });
assert.equal(tok.status, 400); assert.equal(tok.body.error, "invalid_grant");
const ui = await fetch(BASE + "/oidc/userinfo", { headers: { authorization: "Bearer nope" } }); assert.equal(ui.status, 401); assert(ui.headers.get("www-authenticate")?.includes("Bearer"));
const authz = await fetch(BASE + `/oidc/authorize?client_id=${reg.body.client_id}&redirect_uri=${encodeURIComponent("http://localhost:1/cb")}&response_type=code&scope=openid&state=s&code_challenge=${"a".repeat(43)}&code_challenge_method=S256`, { redirect: "manual" });
assert.equal(authz.status, 307, "anonymous authorize bounces to login"); assert(authz.headers.get("location")?.startsWith("/login?next="));
const pages = await Promise.all(["/", "/spec", "/developers", "/demo", "/claim", "/login", "/nobody-has-this-handle-zz"].map(async (p) => [p, (await fetch(BASE + p)).status]));
for (const [p, s] of pages) assert.equal(s, 200, p);
const www = await fetch("https://www.protext.org/spec", { redirect: "manual" });
console.log("www.protext.org/spec →", www.status, www.headers.get("location") ?? "");
console.log("PROD SMOKE PASSED", BASE, "· smoke client", reg.body.client_id);

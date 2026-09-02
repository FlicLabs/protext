// End-to-end: claim → import → register RP → authorize (consent) → PKCE token → userinfo/context → refresh → revoke.
// Run:  BASE=http://localhost:3100 node tests/e2e.mjs      (needs a running server + DATABASE_URL)
import { chromium } from "playwright";
import { createHash, randomBytes } from "node:crypto";
import assert from "node:assert/strict";

const BASE = process.env.BASE ?? "http://localhost:3100";
const stamp = Date.now().toString(36);
const handle = "t" + stamp;
const email = `${handle}@example.test`;
const password = "correct horse battery";
const log = (...a) => console.log("·", ...a);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
const page = await (await browser.newContext()).newPage();

// 1. claim
await page.goto(`${BASE}/claim?handle=${handle}`);
await page.waitForLoadState("networkidle");
await page.fill("#name", "Test Person");
await page.fill("#email", email);
await page.fill("#password", password);
await page.click("button[type=submit]");
await page.waitForURL(/\/me/);
log("claimed", handle);

// 2. add items by hand
async function add(kind, value, pub = false) {
  await page.goto(`${BASE}/me`);
  await page.waitForLoadState("networkidle");
  await page.selectOption("#kind", kind);
  await page.fill("#value", value);
  if (pub) await page.check("input[name=public]");
  await page.click("form:has(#kind) button[type=submit]");
  try { await page.waitForSelector("text=Added.", { timeout: 8000 }); } catch (e) { console.log("DEBUG url", page.url(), "\nform:", (await page.textContent("form:has(#kind)"))?.slice(-200)); throw e; }
}
await add("work.building", "An open protocol for signing in with context", true);
await add("work.looking-for", "relying parties");
await add("memory.note", "Prefers dark mode");
await add("link.website", "example.org");
await add("interest.topic", "identity");
log("items added");

// 3. import from TeamMeet (real endpoint; jack has a claimed handle there)
await page.goto(`${BASE}/me`);
await page.waitForLoadState("networkidle");
await page.fill("#tm", "jack");
await page.click("form:has(#tm) button[type=submit]");
await page.waitForSelector("text=Found");
await page.click("text=Save selected");
await page.waitForURL(/added=/);
log("teammeet import saved");

// 4. public page shows only public items
const pub = await (await fetch(`${BASE}/${handle}`)).text();
assert(pub.includes("An open protocol for signing in with context"), "public item on public page");
assert(!pub.includes("relying parties"), "private item must not be on public page");
assert(!pub.includes("Prefers dark mode"), "memory must not be on public page");
log("public page ok");

// 5. register an RP via RFC 7591 (public client)
const redirectUri = "http://127.0.0.1:9/cb";
const reg = await (await fetch(`${BASE}/oidc/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "E2E app", redirect_uris: [redirectUri] }) })).json();
assert(reg.client_id?.startsWith("px_"), "client registered");
log("client", reg.client_id);

// 6. authorize with PKCE — the consent screen
const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const scope = "openid profile email context:work context:memory offline_access";
const authz = `${BASE}/oidc/authorize?client_id=${reg.client_id}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&state=xyz&nonce=n1&code_challenge=${challenge}&code_challenge_method=S256`;
await page.goto(authz);
await page.waitForSelector("text=E2E app wants your context");
const boxes = await page.$$("input[name=item]");
assert(boxes.length >= 5, "consent lists items");
// memory defaults unchecked; untick "relying parties" to prove item-level consent
for (const b of boxes) { const row = await b.evaluateHandle((el) => el.closest("label").textContent); const t = await row.jsonValue(); if (t.includes("relying parties")) await b.uncheck(); if (t.includes("Prefers dark mode")) assert(!(await b.isChecked()), "memory unchecked by default"); }
const reqP = page.waitForRequest((r) => r.url().startsWith(redirectUri), { timeout: 15000 });
await page.click("button:has-text('Continue to')");
const cbUrl = new URL((await reqP).url());
assert(cbUrl.searchParams.get("state") === "xyz", "state round-trips: " + cbUrl);
assert(cbUrl.searchParams.get("iss") === BASE, "iss param");
const code = cbUrl.searchParams.get("code");
assert(code, "got code");
log("consent → code");

// 7. token
const tok = await (await fetch(`${BASE}/oidc/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri, client_id: reg.client_id, code_verifier: verifier }) })).json();
assert(tok.access_token && tok.id_token && tok.refresh_token && tok.context, "token response complete: " + JSON.stringify(tok));
const kinds = tok.context.items.map((i) => i.kind);
assert(kinds.includes("work.building"), "granted item present");
assert(!tok.context.items.some((i) => i.value === "relying parties"), "unticked item absent");
assert(!kinds.includes("memory.note"), "memory absent (unchecked)");
assert(kinds.includes("link.website"), "profile scope carries link.* (spec §4)");
assert(!kinds.includes("interest.topic"), "interest absent (scope not requested)");
const idp = JSON.parse(Buffer.from(tok.id_token.split(".")[1], "base64url").toString());
assert(idp.name === "Jackson Jesionowski" || idp.name === "Test Person", "name claim from items: " + idp.name);
assert(idp.nonce === "n1" && idp.aud === reg.client_id && idp.iss === BASE, "id_token claims");
assert(idp.email === email && idp.email_verified === false, "email claim honest about verification");
log("token ok —", tok.context.items.length, "items");

// 8. code replay revokes
const replay = await (await fetch(`${BASE}/oidc/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri, client_id: reg.client_id, code_verifier: verifier }) })).json();
assert(replay.error === "invalid_grant", "replay rejected");
const dead = await fetch(`${BASE}/oidc/userinfo`, { headers: { authorization: `Bearer ${tok.access_token}` } });
assert(dead.status === 401, "tokens revoked after replay");
log("replay protection ok");

// 9. refresh still works? (refresh token was also revoked by replay — expected) → re-run consent via SSO path
const req2 = page.waitForRequest((r) => r.url().startsWith(redirectUri), { timeout: 15000 });
page.goto(authz.replace(challenge, createHash("sha256").update("v2".padEnd(43, "x")).digest("base64url"))).catch(() => {});
const cb2 = new URL((await req2).url());
assert(cb2.searchParams.get("code"), "SSO re-issue without consent screen: " + page.url());
const tok2 = await (await fetch(`${BASE}/oidc/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code: cb2.searchParams.get("code"), redirect_uri: redirectUri, client_id: reg.client_id, code_verifier: "v2".padEnd(43, "x") }) })).json();
assert(tok2.access_token, "second token");
const ui = await (await fetch(`${BASE}/oidc/userinfo`, { headers: { authorization: `Bearer ${tok2.access_token}` } })).json();
assert(ui.protext?.items?.length === tok.context.items.length, "userinfo bundle matches grant");
const ctx = await (await fetch(`${BASE}/api/v0/context`, { headers: { authorization: `Bearer ${tok2.access_token}` } })).json();
assert(ctx.protext === "0.1" && Array.isArray(ctx.personhood), "context endpoint");
const jwt = await (await fetch(`${BASE}/api/v0/context?format=jwt`, { headers: { authorization: `Bearer ${tok2.access_token}` } })).text();
assert(jwt.split(".").length === 3, "signed context");
const jwks = await (await fetch(`${BASE}/.well-known/jwks.json`)).json();
assert(jwks.keys[0].kid === JSON.parse(Buffer.from(jwt.split(".")[0], "base64url").toString()).kid, "kid matches JWKS");
log("userinfo/context/jwks ok");

// 10. live grant: edit an item → next read sees it
await add("work.building", "Changed after the grant", true);
const ctx2 = await (await fetch(`${BASE}/api/v0/context`, { headers: { authorization: `Bearer ${tok2.access_token}` } })).json();
assert(!ctx2.items.some((i) => i.value === "Changed after the grant"), "new items are NOT auto-shared");
log("new items stay private until ticked");

// 11. refresh rotation
const rt = await (await fetch(`${BASE}/oidc/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: tok2.refresh_token, client_id: reg.client_id }) })).json();
assert(rt.access_token && rt.refresh_token !== tok2.refresh_token, "refresh rotates");
log("refresh ok");

// 12. revoke from /me/apps
await page.goto(`${BASE}/me/apps`);
await page.click("form:has(input[value='" + reg.client_id + "']) button");
await page.waitForTimeout(500);
const gone = await fetch(`${BASE}/api/v0/context`, { headers: { authorization: `Bearer ${rt.access_token}` } });
assert(gone.status === 401, "revoked grant kills tokens");
log("revoke ok");

// 13. export
const exp = await page.evaluate(async () => (await fetch("/api/v0/export")).json());
assert(exp.items.length >= 5 && exp.handle, "export");
log("export ok");

// 14. discovery
const disc = await (await fetch(`${BASE}/.well-known/openid-configuration`)).json();
assert(disc.issuer === BASE && disc.code_challenge_methods_supported.includes("S256"), "discovery");
const meta = await (await fetch(`${BASE}/.well-known/protext.json`)).json();
assert(meta.protext === "0.1" && meta.categories.work, "protext.json");
log("discovery ok");

await browser.close();
console.log("\nALL PASSED —", handle);

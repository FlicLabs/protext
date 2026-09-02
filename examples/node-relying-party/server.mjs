// A minimal server-side relying party. Zero framework: node's http + fetch + jose.
//   PROTEXT_CLIENT_ID=px_… PROTEXT_CLIENT_SECRET=… node server.mjs
// Register first (once):
//   curl -X POST https://protext.org/oidc/register -H 'content-type: application/json' \
//     -d '{"client_name":"My RP","redirect_uris":["http://localhost:4000/cb"],"token_endpoint_auth_method":"client_secret_post"}'
import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

const ISSUER = process.env.PROTEXT_ISSUER ?? "https://protext.org";
const CLIENT_ID = process.env.PROTEXT_CLIENT_ID, CLIENT_SECRET = process.env.PROTEXT_CLIENT_SECRET;
const REDIRECT = "http://localhost:4000/cb";
const disc = await (await fetch(`${ISSUER}/.well-known/openid-configuration`)).json();
const jwks = createRemoteJWKSet(new URL(disc.jwks_uri));
const pending = new Map(); // state → verifier

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost:4000");
  if (u.pathname === "/") {
    const state = randomBytes(12).toString("base64url"), verifier = randomBytes(32).toString("base64url");
    pending.set(state, verifier);
    const a = new URL(disc.authorization_endpoint);
    for (const [k, v] of Object.entries({ client_id: CLIENT_ID, redirect_uri: REDIRECT, response_type: "code", scope: "openid profile email context:work offline_access", state, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" })) a.searchParams.set(k, v);
    res.writeHead(200, { "content-type": "text/html" });
    return res.end(`<a href="${a}">Sign in with Protext</a>`);
  }
  if (u.pathname === "/cb") {
    const verifier = pending.get(u.searchParams.get("state"));
    if (!verifier) { res.writeHead(400); return res.end("bad state"); }
    const tok = await (await fetch(disc.token_endpoint, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code: u.searchParams.get("code"), redirect_uri: REDIRECT, client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code_verifier: verifier }) })).json();
    const { payload } = await jwtVerify(tok.id_token, jwks, { issuer: ISSUER, audience: CLIENT_ID });
    // tok.context is the bundle; tok.context_token is the same, signed — verify it the same way if you pass it on.
    const looking = tok.context.items.filter((i) => i.kind === "work.looking-for").map((i) => i.value);
    res.writeHead(200, { "content-type": "text/plain" });
    res.end(`Hello ${payload.name ?? payload.protext_handle}\nLooking for: ${looking.join("; ") || "(nothing shared)"}\n\n${JSON.stringify(tok.context, null, 2)}`);
    // Keep tok.refresh_token to re-read ${disc.protext_context_endpoint} later, as long as the person hasn't revoked you.
  }
  res.writeHead(404); res.end();
}).listen(4000, () => console.log("http://localhost:4000"));

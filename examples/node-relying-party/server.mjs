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
const pending = new Map(); // state → { verifier, nonce }

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost:4000");
  if (u.pathname === "/") {
    const state = randomBytes(16).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    const nonce = randomBytes(16).toString("base64url");
    pending.set(state, { verifier, nonce });
    const a = new URL(disc.authorization_endpoint);
    for (const [k, v] of Object.entries({
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT,
      response_type: "code",
      scope: "openid profile email context:work offline_access",
      state,
      nonce,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
    })) a.searchParams.set(k, v);
    res.writeHead(200, { "content-type": "text/html" });
    return res.end(`<a href="${a}">Sign in with Protext</a>`);
  }
  if (u.pathname === "/cb") {
    const state = u.searchParams.get("state");
    const entry = state ? pending.get(state) : null;
    if (state) pending.delete(state);
    if (!entry) { res.writeHead(400); return res.end("bad state"); }
    // RFC 9207: verify iss parameter matches expected issuer to prevent mix-up attacks
    if (u.searchParams.get("iss") !== ISSUER) { res.writeHead(400); return res.end("issuer mismatch"); }
    if (u.searchParams.get("error")) { res.writeHead(400); return res.end(u.searchParams.get("error_description") ?? u.searchParams.get("error")); }
    const tok = await (await fetch(disc.token_endpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: u.searchParams.get("code") ?? "",
        redirect_uri: REDIRECT,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code_verifier: entry.verifier,
      }),
    })).json();
    if (tok.error) { res.writeHead(400); return res.end(tok.error_description ?? tok.error); }
    const { payload } = await jwtVerify(tok.id_token, jwks, { issuer: ISSUER, audience: CLIENT_ID, typ: "JWT" });
    if (payload.nonce !== entry.nonce) { res.writeHead(400); return res.end("nonce mismatch"); }
    // Verify signed context_token with explicit typ "protext+jwt" if forwarding to another service
    const { payload: ctxPayload } = await jwtVerify(tok.context_token, jwks, { issuer: ISSUER, audience: CLIENT_ID, typ: "protext+jwt" });
    const looking = ctxPayload.protext.items.filter((i) => i.kind === "work.looking-for").map((i) => i.value);
    res.writeHead(200, { "content-type": "text/plain" });
    res.end(`Hello ${payload.name ?? payload.protext_handle}\nLooking for: ${looking.join("; ") || "(nothing shared)"}\n\n${JSON.stringify(tok.context, null, 2)}`);
    // Keep tok.refresh_token to re-read ${disc.protext_context_endpoint} later, as long as the person hasn't revoked you.
  }
  res.writeHead(404); res.end();
}).listen(4000, () => console.log("http://localhost:4000"));

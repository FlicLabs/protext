import { readFileSync } from "node:fs";
import path from "node:path";
import { APP_URL, ISSUER, SPEC_VERSION } from "@/lib/domain";
import { CATEGORIES, KINDS } from "@/lib/context";

export const dynamic = "force-static";

function buildLlmsFull(): string {
  const specMd = readFileSync(path.join(process.cwd(), "SPEC.md"), "utf8").trim();

  const categoryLines = Object.entries(CATEGORIES)
    .map(([key, info]) => `- \`context:${key}\` (${info.label}): ${info.blurb}`)
    .join("\n");

  const kindLines = Object.entries(KINDS)
    .map(([kind, meta]) => {
      const extras = [
        meta.oidc ? `OIDC claim: \`${meta.oidc}\`` : null,
        meta.multi ? "multi-valued" : "single-valued",
      ]
        .filter(Boolean)
        .join(", ");
      return `- \`${kind}\` (${meta.label}) — ${extras}`;
    })
    .join("\n");

  return `# Protext (PROTEXT/${SPEC_VERSION}) — Complete Protocol & Developer Reference

> Protext (PROTEXT/${SPEC_VERSION}) is an open OpenID Connect + OAuth 2.1 PKCE protocol for signing into apps with user-owned, item-level consented context bundles and provenance.

Last updated: 2026-12-18
Canonical URL: ${APP_URL}
Summary index: ${APP_URL}/llms.txt
License: MIT (https://github.com/FlicLabs/protext)

## 1. Machine-Readable Discovery & Endpoints

- OpenID Connect Discovery: ${ISSUER}/.well-known/openid-configuration
- OAuth 2.0 Authorization Server Metadata (RFC 8414): ${ISSUER}/.well-known/oauth-authorization-server
- OAuth 2.0 Protected Resource Metadata (RFC 9728): ${ISSUER}/.well-known/oauth-protected-resource
- Protext Provider Metadata: ${ISSUER}/.well-known/protext.json
- JSON Web Key Set (RS256): ${ISSUER}/.well-known/jwks.json
- Authorization Endpoint (OAuth 2.1 + PKCE S256): ${ISSUER}/oidc/authorize
- Token Endpoint (authorization_code, refresh_token): ${ISSUER}/oidc/token
- UserInfo Endpoint: ${ISSUER}/oidc/userinfo
- Dynamic Client Registration (RFC 7591): ${ISSUER}/oidc/register
- Token Revocation (RFC 7009): ${ISSUER}/oidc/revoke
- Live Consented Context Bundle Endpoint: ${ISSUER}/api/v0/context (supports ?format=jwt)
- Full Vault Export (owner session): ${ISSUER}/api/v0/export
- Browser Public-Client SDK: ${ISSUER}/sdk.js
- Public MCP Server (Streamable HTTP, zero-auth): ${ISSUER}/api/mcp
- MCP Server Card: ${ISSUER}/.well-known/mcp/server-card.json
- Agent Card: ${ISSUER}/.well-known/agent-card.json
- API Catalog (RFC 9727): ${ISSUER}/.well-known/api-catalog

## 2. Quickstart Reference

### A. Dynamic Client Registration (RFC 7591 — zero account required)

\`\`\`bash
curl -X POST ${ISSUER}/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{
    "client_name": "My App",
    "redirect_uris": ["https://myapp.example/auth/protext/callback"],
    "token_endpoint_auth_method": "none"
  }'
\`\`\`

Confidential server clients may pass \`"token_endpoint_auth_method": "client_secret_post"\` or \`"client_secret_basic"\`. Redirect URIs must be \`https://\` (or \`http://\` on loopback \`localhost\`, \`127.0.0.1\`, \`[::1]\`), with no fragments or embedded credentials.

### B. Browser SDK (Public Client, Automatic PKCE S256 + State + Nonce + RFC 9207 iss Verification)

\`\`\`html
<script src="${ISSUER}/sdk.js"
  data-client-id="px_YOUR_CLIENT_ID"
  data-scope="openid profile email context:work"></script>

<button data-protext-signin></button>
<input name="name" data-protext="identity.name" />
<input name="email" data-protext="contact.email" />
<textarea name="building" data-protext="work.building"></textarea>
\`\`\`

### C. Server-Side Verification (Node + jose)

\`\`\`js
import { createRemoteJWKSet, jwtVerify } from "jose";

const jwks = createRemoteJWKSet(new URL("${ISSUER}/.well-known/jwks.json"));

// 1. Verify id_token (standard OIDC claims + at_hash + nonce + protext_handle)
const { payload: idPayload } = await jwtVerify(tokens.id_token, jwks, {
  issuer: "${ISSUER}",
  audience: clientId,
  typ: "JWT",
});
if (idPayload.nonce !== expectedNonce) throw new Error("nonce mismatch");

// 2. Verify signed context_token (explicit typ prevents cross-JWT confusion)
const { payload: ctxPayload } = await jwtVerify(tokens.context_token, jwks, {
  issuer: "${ISSUER}",
  audience: clientId,
  typ: "protext+jwt",
});
console.log(ctxPayload.protext.items);
\`\`\`

### D. Reading Live Context, Rotating Refresh Tokens, and Revoking

\`\`\`bash
# Fetch live consented bundle (or append ?format=jwt for signed protext+jwt)
curl -H "Authorization: Bearer <access_token>" ${ISSUER}/api/v0/context

# Rotate refresh token (supports RFC 6749 §6 downscoping; blocks escalation)
curl -X POST ${ISSUER}/oidc/token \\
  -H 'content-type: application/x-www-form-urlencoded' \\
  -d 'grant_type=refresh_token&refresh_token=<refresh_token>&client_id=px_...'

# Revoke access or refresh token (RFC 7009)
curl -X POST ${ISSUER}/oidc/revoke \\
  -H 'content-type: application/x-www-form-urlencoded' \\
  -d 'token=<token>&client_id=px_...'
\`\`\`

## 3. Categories & Well-Known Kinds Matrix

### Categories (Scopes)

${categoryLines}

### Well-Known Kinds

${kindLines}

## 4. Security Architecture Summary

- Mandatory PKCE S256 for public clients (RFC 7636 verifier 43–128 unreserved chars; 43-char base64url challenge; no \`plain\` method).
- Atomic single-use authorization codes with replay detection that revokes all tokens minted from the grant (RFC 6749 §4.1.2).
- Atomic refresh token rotation with downscoping support and strict scope-escalation rejection (RFC 6749 §6).
- Strict intersection scoping: every bundle read (\`token\`, \`refresh\`, \`userinfo\`, \`/api/v0/context\`) returns ONLY items in \`grant.itemIds\` whose category lies in \`categoriesForScopes(grant.scopes) ∩ categoriesForScopes(token.scopes)\`.
- RFC 9207 \`iss\` parameter included on both successful and error authorization redirects; verified by \`/sdk.js\`.
- Constant-time comparison for client secrets and PKCE S256 digests; explicit \`typ: "protext+jwt"\` on \`context_token\` (RFC 8725 §3.11) and \`at_hash\` on \`id_token\`.
- \`memory.*\` items default to unchecked on initial consent; private transcripts never leave the vault.

## 5. Full PROTEXT/${SPEC_VERSION} Specification (SPEC.md)

${specMd}
`;
}

const LLMS_FULL_TXT = buildLlmsFull();

export function GET() {
  return new Response(LLMS_FULL_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
      Vary: "Accept",
    },
  });
}

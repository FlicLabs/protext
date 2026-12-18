# Protext — Sign in with context

**protext.org** is the reference provider for [PROTEXT/0.1](SPEC.md), an open protocol for signing into applications with context the person owns.

It is OpenID Connect with one addition: alongside `id_token` you get `context` — typed items (`identity.name`, `work.looking-for`, `memory.note`, …) each with a `source` saying where it came from — limited to exactly the items the person ticked on the consent screen.

- Spec: [SPEC.md](SPEC.md) · rendered at https://protext.org/spec
- Discovery: https://protext.org/.well-known/openid-configuration · https://protext.org/.well-known/protext.json
- Try it: https://protext.org/demo
- Add the button: https://protext.org/developers

## What is in this repo

| Path | What |
|---|---|
| `SPEC.md` | The protocol. |
| `app/oidc/*` | Authorization (consent screen), token, userinfo, RFC 7591 registration, RFC 7009 revocation. |
| `app/api/v0/*` | `context` (the live bundle for a grant), `export` (the whole vault for its owner), `check` (handle availability). |
| `app/.well-known/*` | OIDC discovery, JWKS, `protext.json`. |
| `app/me/*` | The vault: items, importers, apps and grants, access log. |
| `app/[handle]` | Public page — only items marked public. |
| `lib/context.ts` | Categories, kinds, scopes, wire format. Keep in step with the spec. |
| `lib/importers.ts` | TeamMeet (`teammeet.io/api/person/<handle>`), America.co (`claim.america.co/api/p/<handle>`), AI memory exports (ChatGPT / Claude / Gemini JSON or plain text). |
| `public/sdk.js` | Browser SDK: PKCE sign-in, callback handling, `data-protext` form fill. |
| `examples/` | A server-side relying party in Node with `openid-client`. |
| `tests/` | `e2e.mjs` runs the whole flow in a browser against a running server; `demo.mjs` exercises the SDK; `memory.test.mjs` unit-tests the export parser. |

## Run it

```bash
npm install
cp .env.example .env.local        # DATABASE_URL (Postgres), PROTEXT_JWK (node scripts/keygen.mjs), NEXT_PUBLIC_HOST
npm run build                     # runs migrations, then builds
npm start
BASE=http://localhost:3000 node tests/e2e.mjs
```

Stack: Next.js 15, Postgres via Drizzle, `jose` for RS256. Deployed on Vercel with Neon.

## Run your own provider

Everything a relying party needs is discoverable from `/.well-known/openid-configuration` and `/.well-known/protext.json`. Set `NEXT_PUBLIC_HOST` to your domain, generate a signing key, point it at a Postgres, deploy. A person's address becomes `https://<your-host>/<handle>`.

## Status

0.1 — draft, live. Password auth; passkeys next. Personhood credentials are a reserved slot (spec §7). Contributions to the spec go through issues and PRs on this repo.

MIT © Persist

## Public MCP discovery

Find the Protext specification, OpenID discovery metadata and public documentation. Connect to `https://protext.org/api/mcp` without a key. The three public tools return links to published documents. Access to private data remains subject to separate authorization.

RSIO, the portfolio dashboard, receives the tool name, client category, duration and error status. It receives no search text or tool results.

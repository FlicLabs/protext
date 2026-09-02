# Relying parties wired to protext.org

Registered on 2026-09-02 via RFC 7591 (public clients, PKCE). Client ids are not secrets.

| App | client_id | redirect_uris | Status |
|---|---|---|---|
| Protext demo (`/demo`) | `px_demo` | `https://protext.org/demo` | live |
| America.co (`claim.america.co`) | `px_0zxS9dBVbPii` | `https://claim.america.co/protext/callback`, `http://localhost:3000/protext/callback` | live — the claim form has a "Sign in with Protext" button; the bundle seeds name, headline, bio, photo and links (`app/actions.ts → seedFromProtext`, `app/protext/callback/`). America.co also exposes `GET /api/p/<handle>` so Protext can import a page. |
| TeamMeet (`teammeet.io`) | `px_BcDnRA9slTqE` | `https://teammeet.io/protext/callback`, `http://localhost:3000/protext/callback` | registered, not yet wired — see below |

## Wiring TeamMeet (10 minutes, in the live teammeet repo — the copies under ~/Downloads are stale)

1. Serve a page at `/protext/callback` that loads `https://protext.org/sdk.js`, calls `Protext.handleCallback({ clientId: "px_BcDnRA9slTqE" })`, stores `r.context` (sessionStorage) and redirects back to where the person was.
2. On the signup / "claim your handle" screen, add `<button onclick="Protext.signIn({clientId:'px_BcDnRA9slTqE', scope:'openid profile email context:work context:link', redirectUri: location.origin + '/protext/callback'})">Sign in with Protext</button>`.
3. On return, prefill: full name ← `identity.name`, email ← `contact.email`, and draft profile items from `work.*` (they carry `source.provider` — keep it; a Protext-sourced item is a claim the person already published elsewhere).
4. TeamMeet already exports the reverse direction: `GET /api/person/<handle>` is what `lib/importers.ts` reads.

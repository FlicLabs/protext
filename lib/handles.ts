/** Every route on protext.org is a reserved word, so nobody can claim `oidc` or `spec`. */
const RESERVED = new Set([
  "api", "oidc", "spec", "claim", "login", "logout", "me", "apps", "developers", "demo", "docs",
  "about", "admin", "blog", "www", "app", "auth", "sdk", "static", "public", "assets", "well-known",
  ".well-known", "protext", "sign-in", "signin", "signup", "register", "settings", "account", "help",
  "support", "terms", "privacy", "legal", "status", "import", "export", "vault", "context", "id",
  "identity", "personhood", "verify", "connect", "callback", "oauth", "jwks", "openid", "reset", "new",
  "null", "undefined", "root", "system", "team", "teams", "people", "person", "u", "p", "r", "go",
]);

export const HANDLE_RE = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;

export function normalizeHandle(raw: string): string {
  return raw.trim().toLowerCase().replace(/^@/, "");
}

export function handleProblem(h: string): string | null {
  if (!h) return "Pick a handle.";
  if (h.length < 2) return "At least 2 characters.";
  if (h.length > 30) return "At most 30 characters.";
  if (!HANDLE_RE.test(h)) return "Letters, numbers and dashes only.";
  if (RESERVED.has(h)) return "That one is reserved.";
  return null;
}

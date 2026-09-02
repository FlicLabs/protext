import "server-only";
import { SignJWT, importJWK, exportJWK, generateKeyPair, type JWK, type CryptoKey } from "jose";
type KeyLike = CryptoKey | Uint8Array;
import { and, eq, gt, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { id, sha256, token } from "./ids";
import { ISSUER } from "./domain";
import { categoriesForScopes, categoryOf, oidcClaims, toWire, type ContextBundle, type WireItem } from "./context";

export const ACCESS_TTL = 3600;               // 1h
export const REFRESH_TTL = 90 * 86400;        // 90d
export const CODE_TTL = 300;                  // 5m
export const ID_TOKEN_TTL = 3600;

/* ---------- signing keys ---------- */

let cached: { priv: KeyLike; pub: JWK; kid: string } | null = null;

/**
 * PROTEXT_JWK = a private RSA JWK (JSON) with a `kid`. Generate one with `node scripts/keygen.mjs`.
 * Without it (local dev / preview builds) an ephemeral key is generated per process — tokens then
 * only verify against the same instance, which is fine for trying things and wrong for production.
 */
export async function keys() {
  if (cached) return cached;
  const raw = process.env.PROTEXT_JWK;
  if (raw) {
    const jwk = JSON.parse(raw) as JWK;
    const priv = (await importJWK(jwk, "RS256")) as KeyLike;
    const { d: _d, p: _p, q: _q, dp: _dp, dq: _dq, qi: _qi, ...pub } = jwk;
    cached = { priv, pub: { ...pub, use: "sig", alg: "RS256" }, kid: jwk.kid ?? "protext-1" };
  } else {
    const { privateKey, publicKey } = await generateKeyPair("RS256", { modulusLength: 2048 });
    const pub = await exportJWK(publicKey);
    const kid = "ephemeral-" + id(6);
    cached = { priv: privateKey as KeyLike, pub: { ...pub, kid, use: "sig", alg: "RS256" }, kid };
    console.warn("[protext] PROTEXT_JWK not set — using an ephemeral signing key");
  }
  return cached;
}

async function sign(payload: Record<string, unknown>, ttl: number, aud: string) {
  const k = await keys();
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "RS256", kid: k.kid, typ: "JWT" })
    .setIssuer(ISSUER).setAudience(aud).setIssuedAt().setExpirationTime(Math.floor(Date.now() / 1000) + ttl)
    .sign(k.priv);
}

/* ---------- what a grant lets an app see ---------- */

export async function itemsForGrant(grant: { userId: string; itemIds: string[]; scopes: string[] }): Promise<WireItem[]> {
  if (!grant.itemIds.length) return [];
  const allowed = categoriesForScopes(grant.scopes);
  const rows = await db.select().from(schema.items)
    .where(and(eq(schema.items.userId, grant.userId), inArray(schema.items.id, grant.itemIds)));
  // an item can only travel if its category is still inside the granted scopes
  return rows.filter((r) => { const c = categoryOf(r.kind); return c && allowed.has(c); }).map(toWire);
}

export async function bundleFor(user: { id: string; handle: string }, grant: { userId: string; itemIds: string[]; scopes: string[] }): Promise<ContextBundle> {
  return { protext: "0.1", sub: user.id, handle: user.handle, issued_at: new Date().toISOString(), items: await itemsForGrant(grant), personhood: [] };
}

export async function idToken(user: { id: string; handle: string }, clientId: string, nonce: string | null, items: WireItem[]) {
  const claims: Record<string, unknown> = { ...oidcClaims(items), protext_handle: user.handle, protext_url: `${ISSUER}/${user.handle}` };
  if (nonce) claims.nonce = nonce;
  return sign({ sub: user.id, ...claims }, ID_TOKEN_TTL, clientId);
}

/** A signed copy of the bundle, so a relying party can hand it to a third party who can verify where it came from. */
export async function contextToken(bundle: ContextBundle, clientId: string) {
  return sign({ sub: bundle.sub, protext: bundle }, ACCESS_TTL, clientId);
}

/* ---------- opaque tokens ---------- */

export async function issueTokens(grant: { id: string; userId: string; clientId: string; scopes: string[] }, withRefresh: boolean) {
  const access = token(32);
  await db.insert(schema.tokens).values({ id: sha256(access), kind: "access", clientId: grant.clientId, userId: grant.userId, grantId: grant.id, scopes: grant.scopes, expiresAt: new Date(Date.now() + ACCESS_TTL * 1000) });
  let refresh: string | undefined;
  if (withRefresh) {
    refresh = token(32);
    await db.insert(schema.tokens).values({ id: sha256(refresh), kind: "refresh", clientId: grant.clientId, userId: grant.userId, grantId: grant.id, scopes: grant.scopes, expiresAt: new Date(Date.now() + REFRESH_TTL * 1000) });
  }
  return { access, refresh };
}

export async function lookupToken(raw: string, kind: "access" | "refresh") {
  const [t] = await db.select().from(schema.tokens).where(and(eq(schema.tokens.id, sha256(raw)), eq(schema.tokens.kind, kind), gt(schema.tokens.expiresAt, new Date()))).limit(1);
  if (!t) return null;
  const [grant] = await db.select().from(schema.grants).where(eq(schema.grants.id, t.grantId)).limit(1);
  if (!grant) return null; // revoked
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, t.userId)).limit(1);
  if (!user) return null;
  return { token: t, grant, user };
}

export async function bearer(req: Request) {
  const h = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  if (!m) return null;
  return lookupToken(m[1].trim(), "access");
}

export async function logAccess(userId: string, clientId: string, what: string, n: number) {
  await db.insert(schema.accessLog).values({ id: id(), userId, clientId, what, itemCount: String(n) });
}

/* ---------- clients ---------- */

export async function getClient(clientId: string) {
  const [c] = await db.select().from(schema.clients).where(eq(schema.clients.id, clientId)).limit(1);
  return c ?? null;
}

export function redirectAllowed(client: { redirectUris: string[] }, uri: string): boolean {
  if (client.redirectUris.includes(uri)) return true;
  // loopback for local development, per RFC 8252 §7.3 — any port
  try { const u = new URL(uri); if ((u.hostname === "127.0.0.1" || u.hostname === "localhost") && client.redirectUris.some((r) => { const x = new URL(r); return x.hostname === u.hostname && x.pathname === u.pathname; })) return true; } catch { /* fallthrough */ }
  return false;
}

export function oauthError(redirectUri: string | null, error: string, description: string, state?: string | null) {
  if (!redirectUri) return Response.json({ error, error_description: description }, { status: 400 });
  const u = new URL(redirectUri);
  u.searchParams.set("error", error); u.searchParams.set("error_description", description);
  if (state) u.searchParams.set("state", state);
  return Response.redirect(u.toString(), 302);
}

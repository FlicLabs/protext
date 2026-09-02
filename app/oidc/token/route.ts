import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { sha256 } from "@/lib/ids";
import { ACCESS_TTL, bundleFor, contextToken, getClient, idToken, issueTokens, logAccess, lookupToken } from "@/lib/oidc";

export const dynamic = "force-dynamic";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, authorization" };
const err = (error: string, error_description: string, status = 400) => Response.json({ error, error_description }, { status, headers: { ...CORS, "Cache-Control": "no-store" } });

export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

export async function POST(req: Request) {
  let body: URLSearchParams;
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) body = new URLSearchParams(Object.entries((await req.json()) as Record<string, string>));
  else body = new URLSearchParams(await req.text());

  // client authentication: Basic header, or client_secret in the body, or none (public client + PKCE)
  let clientId = body.get("client_id") ?? ""; let clientSecret = body.get("client_secret");
  const basic = /^Basic\s+(.+)$/i.exec(req.headers.get("authorization") ?? "");
  if (basic) { const [i, s] = Buffer.from(basic[1], "base64").toString().split(":"); clientId = decodeURIComponent(i); clientSecret = decodeURIComponent(s ?? ""); }
  const client = await getClient(clientId);
  if (!client) return err("invalid_client", "Unknown client_id.", 401);
  if (client.secretHash) { if (!clientSecret || sha256(clientSecret) !== client.secretHash) return err("invalid_client", "Bad client_secret.", 401); }

  const grantType = body.get("grant_type");

  if (grantType === "authorization_code") {
    const code = body.get("code") ?? "";
    const [row] = await db.select().from(schema.authCodes).where(eq(schema.authCodes.id, sha256(code))).limit(1);
    if (!row || row.clientId !== client.id) return err("invalid_grant", "Unknown code.");
    if (row.usedAt) { // replay: kill everything minted from this grant (RFC 6749 §4.1.2)
      await db.delete(schema.tokens).where(eq(schema.tokens.grantId, row.grantId));
      return err("invalid_grant", "Code already used; tokens from it were revoked.");
    }
    if (row.expiresAt < new Date()) return err("invalid_grant", "Code expired.");
    if (row.redirectUri !== (body.get("redirect_uri") ?? "")) return err("invalid_grant", "redirect_uri mismatch.");
    if (row.codeChallenge) {
      const v = body.get("code_verifier") ?? "";
      if (!v) return err("invalid_grant", "code_verifier required.");
      const calc = createHash("sha256").update(v).digest("base64url");
      if (calc !== row.codeChallenge) return err("invalid_grant", "PKCE verification failed.");
    }
    await db.update(schema.authCodes).set({ usedAt: new Date() }).where(eq(schema.authCodes.id, row.id));
    const [grant] = await db.select().from(schema.grants).where(eq(schema.grants.id, row.grantId)).limit(1);
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, row.userId)).limit(1);
    if (!grant || !user) return err("invalid_grant", "Grant was revoked.");
    const { access, refresh } = await issueTokens({ id: grant.id, userId: user.id, clientId: client.id, scopes: row.scopes }, row.scopes.includes("offline_access"));
    const bundle = await bundleFor(user, { userId: user.id, itemIds: grant.itemIds, scopes: row.scopes });
    await logAccess(user.id, client.id, "token", bundle.items.length);
    return Response.json({
      token_type: "Bearer", access_token: access, expires_in: ACCESS_TTL, ...(refresh ? { refresh_token: refresh } : {}), scope: row.scopes.join(" "),
      id_token: await idToken(user, client.id, row.nonce, bundle.items),
      // Protext extension: the context rides along with the tokens, so one round-trip is enough.
      context: bundle, context_token: await contextToken(bundle, client.id),
    }, { headers: { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache" } });
  }

  if (grantType === "refresh_token") {
    const found = await lookupToken(body.get("refresh_token") ?? "", "refresh");
    if (!found || found.token.clientId !== client.id) return err("invalid_grant", "Bad refresh token.");
    await db.delete(schema.tokens).where(eq(schema.tokens.id, found.token.id)); // rotate
    const { access, refresh } = await issueTokens({ id: found.grant.id, userId: found.user.id, clientId: client.id, scopes: found.token.scopes }, true);
    const bundle = await bundleFor(found.user, { userId: found.user.id, itemIds: found.grant.itemIds, scopes: found.token.scopes });
    await logAccess(found.user.id, client.id, "refresh", bundle.items.length);
    return Response.json({ token_type: "Bearer", access_token: access, expires_in: ACCESS_TTL, refresh_token: refresh, scope: found.token.scopes.join(" "), id_token: await idToken(found.user, client.id, null, bundle.items), context: bundle, context_token: await contextToken(bundle, client.id) },
      { headers: { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache" } });
  }

  return err("unsupported_grant_type", "Use authorization_code or refresh_token.");
}

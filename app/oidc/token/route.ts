import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { sha256 } from "@/lib/ids";
import { categoriesForScopes, parseScopes, validScopes } from "@/lib/context";
import { ACCESS_TTL, bundleFor, contextToken, getClient, idToken, issueTokens, logAccess, lookupToken } from "@/lib/oidc";
import {
  constantTimeEqual,
  extractClientCredentials,
  parseFormOrJsonBody,
  validateRefreshScopes,
  verifyPkceS256,
} from "@/lib/oidc-protocol";

export const dynamic = "force-dynamic";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, authorization" };
const err = (error: string, error_description: string, status = 400, extraHeaders?: Record<string, string>) =>
  Response.json(
    { error, error_description },
    { status, headers: { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache", ...(extraHeaders ?? {}) } },
  );

export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

export async function POST(req: Request) {
  const parsed = parseFormOrJsonBody(req.headers.get("content-type"), await req.text());
  if (!parsed.ok) return err(parsed.error, parsed.description, 400);
  const body = parsed.params;

  // Client authentication: RFC 6749 §2.3 (Basic header, client_secret_post, or none for PKCE public clients)
  const creds = extractClientCredentials({ authorizationHeader: req.headers.get("authorization"), body });
  if (!creds.ok) {
    return err(
      creds.error,
      creds.description,
      creds.status,
      creds.usedBasic && creds.status === 401 ? { "WWW-Authenticate": 'Basic realm="protext"' } : undefined,
    );
  }
  const { clientId, clientSecret, usedBasic } = creds;
  const auth401Headers = usedBasic ? { "WWW-Authenticate": 'Basic realm="protext"' } : undefined;

  const client = await getClient(clientId);
  if (!client) return err("invalid_client", "Unknown client_id.", 401, auth401Headers);
  if (client.secretHash) {
    if (!clientSecret || !constantTimeEqual(sha256(clientSecret), client.secretHash)) {
      return err("invalid_client", "Bad client_secret.", 401, auth401Headers);
    }
  }

  const grantType = body.get("grant_type");

  if (grantType === "authorization_code") {
    const code = body.get("code") ?? "";
    if (!code) return err("invalid_request", "code is required.");
    const [row] = await db.select().from(schema.authCodes).where(eq(schema.authCodes.id, sha256(code))).limit(1);
    if (!row || !constantTimeEqual(row.clientId, client.id)) return err("invalid_grant", "Unknown code.");
    if (row.usedAt) { // replay: kill everything minted from this grant (RFC 6749 §4.1.2)
      await db.delete(schema.tokens).where(eq(schema.tokens.grantId, row.grantId));
      return err("invalid_grant", "Code already used; tokens from it were revoked.");
    }
    if (row.expiresAt < new Date()) return err("invalid_grant", "Code expired.");
    const redirectUri = body.get("redirect_uri") ?? "";
    if (!constantTimeEqual(row.redirectUri, redirectUri)) return err("invalid_grant", "redirect_uri mismatch.");

    // Defense-in-depth PKCE verification (RFC 7636 + OAuth 2.1)
    if (!client.secretHash && !row.codeChallenge) {
      return err("invalid_grant", "Public clients must complete PKCE.");
    }
    const verifier = body.get("code_verifier") ?? "";
    if (row.codeChallenge) {
      if (!verifier) return err("invalid_grant", "code_verifier required.");
      if (row.codeChallengeMethod !== "S256" || !verifyPkceS256(verifier, row.codeChallenge)) {
        return err("invalid_grant", "PKCE verification failed.");
      }
    } else if (verifier) {
      return err("invalid_grant", "Unexpected code_verifier for non-PKCE code.");
    }

    // Atomic single-use claim prevents concurrent TOCTOU double-redemption
    const claimed = await db
      .update(schema.authCodes)
      .set({ usedAt: new Date() })
      .where(and(eq(schema.authCodes.id, row.id), isNull(schema.authCodes.usedAt)))
      .returning({ id: schema.authCodes.id });
    if (claimed.length === 0) {
      await db.delete(schema.tokens).where(eq(schema.tokens.grantId, row.grantId));
      return err("invalid_grant", "Code already used; tokens from it were revoked.");
    }

    const [grant] = await db.select().from(schema.grants).where(eq(schema.grants.id, row.grantId)).limit(1);
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, row.userId)).limit(1);
    if (!grant || !user) return err("invalid_grant", "Grant was revoked.");
    const { access, refresh } = await issueTokens({ id: grant.id, userId: user.id, clientId: client.id, scopes: row.scopes }, row.scopes.includes("offline_access"));
    const bundle = await bundleFor(user, { userId: user.id, itemIds: grant.itemIds, scopes: grant.scopes, tokenScopes: row.scopes });
    await logAccess(user.id, client.id, "token", bundle.items.length);
    return Response.json({
      token_type: "Bearer",
      access_token: access,
      expires_in: ACCESS_TTL,
      ...(refresh ? { refresh_token: refresh } : {}),
      scope: row.scopes.join(" "),
      id_token: await idToken(user, client.id, row.nonce, bundle.items, access),
      // Protext extension: the context rides along with the tokens, so one round-trip is enough.
      context: bundle,
      context_token: await contextToken(bundle, client.id),
    }, { headers: { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache" } });
  }

  if (grantType === "refresh_token") {
    const rawRefresh = body.get("refresh_token") ?? "";
    if (!rawRefresh) return err("invalid_request", "refresh_token is required.");
    const found = await lookupToken(rawRefresh, "refresh");
    if (!found || !constantTimeEqual(found.token.clientId, client.id)) return err("invalid_grant", "Bad refresh token.");

    const scopeCheck = validateRefreshScopes({
      requestedRaw: body.get("scope"),
      tokenScopes: found.token.scopes,
      grantScopes: found.grant.scopes,
      parseScopes,
      validScopes,
      categoriesForScopes,
    });
    if (!scopeCheck.ok) return err(scopeCheck.error, scopeCheck.description, 400);

    // Atomic rotation prevents concurrent refresh token replay
    const rotated = await db
      .delete(schema.tokens)
      .where(and(eq(schema.tokens.id, found.token.id), eq(schema.tokens.kind, "refresh"), eq(schema.tokens.clientId, client.id)))
      .returning({ id: schema.tokens.id });
    if (rotated.length === 0) return err("invalid_grant", "Refresh token already used.");

    const effectiveScopes = scopeCheck.scopes;
    const { access, refresh } = await issueTokens({ id: found.grant.id, userId: found.user.id, clientId: client.id, scopes: effectiveScopes }, true);
    const bundle = await bundleFor(found.user, {
      userId: found.user.id,
      itemIds: found.grant.itemIds,
      scopes: found.grant.scopes,
      tokenScopes: effectiveScopes,
    });
    await logAccess(found.user.id, client.id, "refresh", bundle.items.length);
    return Response.json({
      token_type: "Bearer",
      access_token: access,
      expires_in: ACCESS_TTL,
      refresh_token: refresh,
      scope: effectiveScopes.join(" "),
      id_token: await idToken(found.user, client.id, null, bundle.items, access),
      context: bundle,
      context_token: await contextToken(bundle, client.id),
    }, { headers: { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache" } });
  }

  return err("unsupported_grant_type", "Use authorization_code or refresh_token.");
}

import { bearer, bundleFor, logAccess } from "@/lib/oidc";
import { oidcClaims } from "@/lib/context";
import { ISSUER } from "@/lib/domain";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "authorization" };

export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

async function handle(req: Request) {
  const found = await bearer(req);
  if (!found) {
    return new Response(JSON.stringify({ error: "invalid_token" }), {
      status: 401,
      headers: { ...CORS, "WWW-Authenticate": 'Bearer realm="protext", error="invalid_token"', "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  const bundle = await bundleFor(found.user, {
    userId: found.user.id,
    itemIds: found.grant.itemIds,
    scopes: found.grant.scopes,
    tokenScopes: found.token.scopes,
  });
  await logAccess(found.user.id, found.token.clientId, "userinfo", bundle.items.length);
  return Response.json(
    { sub: found.user.id, ...oidcClaims(bundle.items), protext_handle: found.user.handle, protext_url: `${ISSUER}/${found.user.handle}`, protext: bundle },
    { headers: { ...CORS, "Cache-Control": "no-store" } },
  );
}
export const GET = handle;
export const POST = handle;

import { bearer, bundleFor, contextToken, logAccess } from "@/lib/oidc";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "authorization" };
export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

/** The live bundle for a grant. Call it again later: context changes, and the grant is what lets it follow you. */
export async function GET(req: Request) {
  const found = await bearer(req);
  if (!found) return Response.json({ error: "invalid_token" }, { status: 401, headers: CORS });
  const bundle = await bundleFor(found.user, { userId: found.user.id, itemIds: found.grant.itemIds, scopes: found.token.scopes });
  await logAccess(found.user.id, found.token.clientId, "context", bundle.items.length);
  const signed = new URL(req.url).searchParams.get("format") === "jwt";
  if (signed) return new Response(await contextToken(bundle, found.token.clientId), { headers: { ...CORS, "Content-Type": "application/jwt", "Cache-Control": "no-store" } });
  return Response.json(bundle, { headers: { ...CORS, "Cache-Control": "no-store" } });
}

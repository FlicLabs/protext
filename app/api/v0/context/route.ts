import { bearer, bundleFor, contextToken, logAccess } from "@/lib/oidc";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "authorization" };
export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

/** The live bundle for a grant. Call it again later: context changes, and the grant is what lets it follow you. */
export async function GET(req: Request) {
  const found = await bearer(req);
  if (!found) {
    return Response.json(
      { error: "invalid_token" },
      { status: 401, headers: { ...CORS, "WWW-Authenticate": 'Bearer realm="protext", error="invalid_token"', "Cache-Control": "no-store" } },
    );
  }
  const format = new URL(req.url).searchParams.get("format");
  if (format !== null && format !== "json" && format !== "jwt") {
    return Response.json(
      { error: "invalid_request", error_description: "Supported formats: json, jwt." },
      { status: 400, headers: { ...CORS, "Cache-Control": "no-store" } },
    );
  }
  const bundle = await bundleFor(found.user, {
    userId: found.user.id,
    itemIds: found.grant.itemIds,
    scopes: found.grant.scopes,
    tokenScopes: found.token.scopes,
  });
  await logAccess(found.user.id, found.token.clientId, "context", bundle.items.length);
  if (format === "jwt") {
    return new Response(await contextToken(bundle, found.token.clientId), {
      headers: { ...CORS, "Content-Type": "application/jwt", "Cache-Control": "no-store" },
    });
  }
  return Response.json(bundle, { headers: { ...CORS, "Cache-Control": "no-store" } });
}

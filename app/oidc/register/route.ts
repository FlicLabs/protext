import { db, schema } from "@/db";
import { id, sha256, token } from "@/lib/ids";
import { ISSUER } from "@/lib/domain";
import { validateRegistrationPayload } from "@/lib/oidc-protocol";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" };
export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

/**
 * RFC 7591 dynamic client registration. Anyone can register an app; that is the point of an open protocol.
 * The consent screen tells people the app is self-registered, and the person still decides item by item.
 */
export async function POST(req: Request) {
  let raw: unknown;
  try { raw = await req.json(); } catch { return Response.json({ error: "invalid_client_metadata", error_description: "Body must be JSON." }, { status: 400, headers: { ...CORS, "Cache-Control": "no-store" } }); }
  const checked = validateRegistrationPayload(raw);
  if (!checked.ok) {
    return Response.json(
      { error: checked.error, error_description: checked.description },
      { status: 400, headers: { ...CORS, "Cache-Control": "no-store" } },
    );
  }
  const { name, redirectUris, website, logoUrl, authMethod, confidential } = checked;
  const clientId = "px_" + id(12);
  const secret = confidential ? token(32) : null;
  await db.insert(schema.clients).values({
    id: clientId,
    secretHash: secret ? sha256(secret) : null,
    name,
    website,
    logoUrl,
    redirectUris,
    dynamic: true,
  });
  return Response.json({
    client_id: clientId,
    ...(secret ? { client_secret: secret, client_secret_expires_at: 0 } : {}),
    client_id_issued_at: Math.floor(Date.now() / 1000),
    client_name: name,
    redirect_uris: redirectUris,
    ...(website ? { client_uri: website } : {}),
    ...(logoUrl ? { logo_uri: logoUrl } : {}),
    token_endpoint_auth_method: authMethod,
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    authorization_endpoint: `${ISSUER}/oidc/authorize`,
    token_endpoint: `${ISSUER}/oidc/token`,
  }, { status: 201, headers: { ...CORS, "Cache-Control": "no-store" } });
}

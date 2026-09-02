import { db, schema } from "@/db";
import { id, sha256, token } from "@/lib/ids";
import { ISSUER } from "@/lib/domain";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" };
export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

/**
 * RFC 7591 dynamic client registration. Anyone can register an app; that is the point of an open protocol.
 * The consent screen tells people the app is self-registered, and the person still decides item by item.
 */
export async function POST(req: Request) {
  let b: { client_name?: string; redirect_uris?: string[]; client_uri?: string; logo_uri?: string; token_endpoint_auth_method?: string };
  try { b = await req.json(); } catch { return Response.json({ error: "invalid_client_metadata", error_description: "Body must be JSON." }, { status: 400, headers: CORS }); }
  const name = (b.client_name ?? "").toString().trim().slice(0, 80);
  const uris = Array.isArray(b.redirect_uris) ? b.redirect_uris.map(String) : [];
  if (name.length < 2) return Response.json({ error: "invalid_client_metadata", error_description: "client_name required." }, { status: 400, headers: CORS });
  if (!uris.length || uris.length > 10) return Response.json({ error: "invalid_redirect_uri", error_description: "1–10 redirect_uris required." }, { status: 400, headers: CORS });
  for (const r of uris) { try { const u = new URL(r); if (u.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(u.hostname)) throw 0; if (u.hash) throw 0; } catch { return Response.json({ error: "invalid_redirect_uri", error_description: `${r}: must be https (or localhost), no fragment.` }, { status: 400, headers: CORS }); } }
  const website = b.client_uri && /^https:\/\//.test(b.client_uri) ? b.client_uri : null;
  const logo = b.logo_uri && /^https:\/\//.test(b.logo_uri) ? b.logo_uri : null;
  const confidential = (b.token_endpoint_auth_method ?? "none") !== "none";
  const clientId = "px_" + id(12);
  const secret = confidential ? token(32) : null;
  await db.insert(schema.clients).values({ id: clientId, secretHash: secret ? sha256(secret) : null, name, website, logoUrl: logo, redirectUris: uris, dynamic: true });
  return Response.json({
    client_id: clientId, ...(secret ? { client_secret: secret, client_secret_expires_at: 0 } : {}), client_id_issued_at: Math.floor(Date.now() / 1000),
    client_name: name, redirect_uris: uris, token_endpoint_auth_method: confidential ? "client_secret_post" : "none",
    grant_types: ["authorization_code", "refresh_token"], response_types: ["code"],
    authorization_endpoint: `${ISSUER}/oidc/authorize`, token_endpoint: `${ISSUER}/oidc/token`,
  }, { status: 201, headers: { ...CORS, "Cache-Control": "no-store" } });
}

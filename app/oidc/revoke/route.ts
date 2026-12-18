import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { sha256 } from "@/lib/ids";
import { getClient } from "@/lib/oidc";
import { constantTimeEqual, extractClientCredentials, parseFormOrJsonBody } from "@/lib/oidc-protocol";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, authorization" };
const NO_STORE = { ...CORS, "Cache-Control": "no-store", Pragma: "no-cache" };
export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

/**
 * RFC 7009 token revocation.
 * Confidential clients must authenticate; a client may only revoke tokens belonging to itself.
 * Unknown or already-revoked tokens still return 200 to prevent token existence oracles.
 */
export async function POST(req: Request) {
  const parsed = parseFormOrJsonBody(req.headers.get("content-type"), await req.text());
  if (!parsed.ok) {
    return Response.json({ error: parsed.error, error_description: parsed.description }, { status: 400, headers: NO_STORE });
  }
  const body = parsed.params;

  const creds = extractClientCredentials({ authorizationHeader: req.headers.get("authorization"), body });
  if (!creds.ok) {
    return Response.json(
      { error: creds.error, error_description: creds.description },
      { status: creds.status, headers: { ...NO_STORE, ...(creds.usedBasic && creds.status === 401 ? { "WWW-Authenticate": 'Basic realm="protext"' } : {}) } },
    );
  }

  let authenticatedClientId: string | null = null;
  if (creds.clientId) {
    const client = await getClient(creds.clientId);
    const auth401Headers: Record<string, string> = creds.usedBasic ? { "WWW-Authenticate": 'Basic realm="protext"' } : {};
    if (!client) {
      return Response.json({ error: "invalid_client", error_description: "Unknown client_id." }, { status: 401, headers: { ...NO_STORE, ...auth401Headers } });
    }
    if (client.secretHash) {
      if (!creds.clientSecret || !constantTimeEqual(sha256(creds.clientSecret), client.secretHash)) {
        return Response.json({ error: "invalid_client", error_description: "Bad client_secret." }, { status: 401, headers: { ...NO_STORE, ...auth401Headers } });
      }
    }
    authenticatedClientId = client.id;
  }

  const t = body.get("token");
  if (t) {
    const [tok] = await db.select().from(schema.tokens).where(eq(schema.tokens.id, sha256(t))).limit(1);
    if (tok) {
      let authorized = false;
      if (authenticatedClientId) {
        authorized = constantTimeEqual(tok.clientId, authenticatedClientId);
      } else {
        // Without client auth, only allow revoking public-client tokens (confidential clients must authenticate)
        const owner = await getClient(tok.clientId);
        authorized = Boolean(owner && !owner.secretHash);
      }
      if (authorized) {
        if (tok.kind === "refresh") {
          // RFC 7009 §2.2: revoking a refresh token also invalidates associated access tokens for the grant
          await db.delete(schema.tokens).where(eq(schema.tokens.grantId, tok.grantId));
        } else {
          await db.delete(schema.tokens).where(eq(schema.tokens.id, tok.id));
        }
      }
    }
  }
  return new Response(null, { status: 200, headers: NO_STORE });
}

import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { sha256 } from "@/lib/ids";

export const dynamic = "force-dynamic";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, authorization" };
export async function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

/** RFC 7009. Always 200 — a revoked or unknown token is the same outcome. */
export async function POST(req: Request) {
  const body = new URLSearchParams(await req.text());
  const t = body.get("token");
  if (t) await db.delete(schema.tokens).where(eq(schema.tokens.id, sha256(t)));
  return new Response(null, { status: 200, headers: CORS });
}

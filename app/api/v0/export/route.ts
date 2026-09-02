import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/auth";
import { toWire } from "@/lib/context";

export const dynamic = "force-dynamic";

/** The whole vault, for its owner, as a 0.1 bundle. */
export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ error: "Log in first." }, { status: 401 });
  const rows = await db.select().from(schema.items).where(eq(schema.items.userId, user.id)).orderBy(schema.items.kind);
  const bundle = { protext: "0.1", sub: user.id, handle: user.handle, issued_at: new Date().toISOString(), items: rows.map((r) => ({ ...toWire(r), visibility: r.visibility })), personhood: [] };
  return Response.json(bundle, { headers: { "Content-Disposition": `attachment; filename="${user.handle}.protext.json"`, "Cache-Control": "no-store" } });
}

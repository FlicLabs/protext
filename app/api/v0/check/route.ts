import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { handleProblem, normalizeHandle } from "@/lib/handles";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const h = normalizeHandle(new URL(req.url).searchParams.get("handle") ?? "");
  const problem = handleProblem(h);
  if (problem) return Response.json({ handle: h, available: false, reason: problem });
  const [row] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.handle, h)).limit(1);
  return Response.json({ handle: h, available: !row, ...(row ? { reason: "Taken." } : {}) }, { headers: { "Cache-Control": "no-store" } });
}

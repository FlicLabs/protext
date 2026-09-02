import { keys } from "@/lib/oidc";

export const dynamic = "force-dynamic";

export async function GET() {
  const k = await keys();
  return Response.json({ keys: [k.pub] }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=600" } });
}

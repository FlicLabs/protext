import { destroySession } from "@/lib/auth";
import { ISSUER } from "@/lib/domain";

export const dynamic = "force-dynamic";
export async function GET() { await destroySession(); return Response.redirect(ISSUER + "/", 302); }

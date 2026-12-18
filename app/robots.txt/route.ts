import { NextResponse } from "next/server";
import { APP_URL } from "@/lib/domain";

export function GET() {
  const body = `User-agent: *
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/
Disallow: /api/
Disallow: /logout
Content-Signal: ai-train=yes, search=yes, ai-input=yes

Sitemap: ${APP_URL}/sitemap.xml
`;
  return new NextResponse(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

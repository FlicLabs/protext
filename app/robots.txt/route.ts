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

User-agent: GPTBot
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: ChatGPT-User
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: OAI-SearchBot
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: ClaudeBot
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: Claude-SearchBot
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: Claude-Web
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: anthropic-ai
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: PerplexityBot
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: Google-Extended
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

User-agent: Applebot-Extended
Allow: /
Allow: /api/mcp
Disallow: /me
Disallow: /oidc/

Content-Signal: ai-train=yes, search=yes, ai-input=yes

Sitemap: ${APP_URL}/sitemap.xml
`;
  return new NextResponse(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

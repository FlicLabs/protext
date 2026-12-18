import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingIncludes: { "/spec": ["./SPEC.md"], "/llms-full.txt": ["./SPEC.md"] },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }], destination: "/llms.md" },
        { source: "/spec", has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }], destination: "/llms-full.txt" },
      ],
    };
  },
  async headers() {
    return [
      { source: "/(.*)", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Vary", value: "Accept" },
        { key: "Link", value: '<https://protext.org/.well-known/api-catalog>; rel="api-catalog", <https://protext.org/llms.txt>; rel="describedby"; type="text/plain", <https://protext.org/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json", <https://protext.org/.well-known/agent-card.json>; rel="agent-card"; type="application/json"' },
      ] },
      { source: "/llms.md", headers: [{ key: "Content-Type", value: "text/markdown; charset=utf-8" }, { key: "Vary", value: "Accept" }, { key: "x-markdown-tokens", value: "1200" }, { key: "Access-Control-Allow-Origin", value: "*" }] },
      { source: "/.well-known/api-catalog", headers: [{ key: "Content-Type", value: "application/linkset+json; charset=utf-8" }, { key: "Access-Control-Allow-Origin", value: "*" }] },
      { source: "/.well-known/oauth-protected-resource", headers: [{ key: "Content-Type", value: "application/json; charset=utf-8" }, { key: "Access-Control-Allow-Origin", value: "*" }] },
      { source: "/.well-known/oauth-authorization-server", headers: [{ key: "Content-Type", value: "application/json; charset=utf-8" }, { key: "Access-Control-Allow-Origin", value: "*" }] },
      { source: "/sdk.js", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }, { key: "Cache-Control", value: "public, max-age=300" }] },
    ];
  },
};
export default nextConfig;

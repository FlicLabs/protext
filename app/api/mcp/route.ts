import {serve,type Envelope} from "./usage";
import { NextResponse } from "next/server";

const SERVER_INFO = {
  name: "protext-mcp",
  version: "0.1.1",
};

const TOOLS = [
  {
    name: "get_protocol_spec",
    description: "Return PROTEXT/0.1 protocol summary, license, and specification URLs.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_oidc_discovery",
    description: "Return Protext OpenID Connect / OAuth 2.1 + PKCE discovery and context endpoints.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_public_pages",
    description: "List primary documentation, developer, demo, and guide URLs on protext.org.",
    inputSchema: { type: "object", properties: {} },
  },
];

const CORS = {
  "Access-Control-Allow-Origin": "https://protext.org",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET(request: Request) {
  const origin=request.headers.get("origin");
  if(origin && !["https://protext.org"].includes(origin))return new Response(null,{status:403});
  if(request.headers.get("accept")?.toLowerCase().includes("text/event-stream")){
    return new Response(null,{status:405,headers:{Allow:"POST, OPTIONS","Cache-Control":"no-store",Vary:"Accept, Origin"}});
  }
  return NextResponse.json(
    {
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      protocolVersion: "2025-03-26",
      transport: "streamable-http",
      endpoint: "https://protext.org/api/mcp",
      tools: TOOLS.map((t) => t.name),
    },
    { headers: CORS }
  );
}

export async function POST(req: Request) {
  return serve(req, dispatch);
}

async function dispatch(body: Envelope) {
  const id = body.id ?? null;
  const method = body.method ?? "";

  if (method === "initialize") {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      },
      { headers: CORS }
    );
  }

  if (method === "notifications/initialized") {
    return new NextResponse(null, { status: 204, headers: CORS });
  }

  if (method === "tools/list") {
    return NextResponse.json({ jsonrpc: "2.0", id, result: { tools: TOOLS } }, { headers: CORS });
  }

  if (method === "tools/call") {
    const name = body.params?.name;
    let payload: unknown;
    if (name === "get_protocol_spec") {
      payload = {
        protocol: "PROTEXT/0.1",
        license: "MIT",
        spec_url: "https://protext.org/spec",
        metadata_url: "https://protext.org/.well-known/protext.json",
        github: "https://github.com/FlicLabs/protext",
      };
    } else if (name === "get_oidc_discovery") {
      payload = {
        issuer: "https://protext.org",
        openid_configuration: "https://protext.org/.well-known/openid-configuration",
        jwks_uri: "https://protext.org/.well-known/jwks.json",
        authorize_endpoint: "https://protext.org/oidc/authorize",
        token_endpoint: "https://protext.org/oidc/token",
        context_endpoint: "https://protext.org/api/v0/context",
      };
    } else if (name === "list_public_pages") {
      payload = {
        pages: [
          "https://protext.org/",
          "https://protext.org/spec",
          "https://protext.org/developers",
          "https://protext.org/demo",
          "https://protext.org/guides",
          "https://protext.org/llms.txt",
          "https://protext.org/llms-full.txt",
        ],
      };
    } else {
      return NextResponse.json(
        { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${name}` } },
        { status: 400, headers: CORS }
      );
    }
    return NextResponse.json(
      { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(payload) }] } },
      { headers: CORS }
    );
  }

  return NextResponse.json(
    { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } },
    { status: 404, headers: CORS }
  );
}

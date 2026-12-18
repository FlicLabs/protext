---
name: protext
description: >-
  Protext (PROTEXT/0.1) public Streamable HTTP MCP server for open OpenID Connect (OAuth 2.1 + PKCE, RFC 7591) portable AI memory and item-level consented user context discovery.
license: MIT
compatibility: Streamable HTTP MCP client (https://protext.org/api/mcp)
metadata:
  author: FlicLabs / Protext
  version: "0.1.1"
  homepage: https://protext.org
  repository: https://github.com/FlicLabs/protext
---

# Protext MCP Server (`protext-mcp` v0.1.1)

Use this skill whenever the user needs capabilities provided by **Protext** via its live Streamable HTTP Model Context Protocol (MCP) server.

## 1. Connect the Remote MCP Server

- **Streamable HTTP Endpoint:** `https://protext.org/api/mcp`
- **Website / Docs:** https://protext.org
- **Official MCP Registry ID:** `io.github.FlicLabs/protext`

Authentication: **Zero-auth** (no API key or account required).

```bash
claude mcp add --transport http protext https://protext.org/api/mcp
```

## 2. Live MCP Tools (3 Verified Tools)

| Tool | Parameters (`*` required) | Description |
| --- | --- | --- |
| `get_protocol_spec` | *(none)* | Return PROTEXT/0.1 protocol summary, license, and specification URLs. |
| `get_oidc_discovery` | *(none)* | Return Protext OpenID Connect / OAuth 2.1 + PKCE discovery and context endpoints. |
| `list_public_pages` | *(none)* | List primary documentation, developer, demo, and guide URLs on protext.org. |

## 3. Recommended Workflows

1. Fetch the PROTEXT/0.1 protocol summary, license, and specification URLs via Protext MCP.
2. Inspect Protext OpenID Connect and OAuth 2.1 PKCE discovery and context endpoints.
3. List Protext developer, demo, and documentation URLs to integrate Sign in with Context.

## 4. Guardrails

- Call the live MCP tools directly rather than guessing or fabricating responses.
- Verify required parameters against the live tool schema before invoking state-changing tools.
- For full endpoint details and privacy/security terms, consult https://protext.org/developers and https://protext.org/privacy.

## Public tool tracking

RSIO, the portfolio dashboard, receives the tool name, client category, duration and error status. It receives no search text or tool results.

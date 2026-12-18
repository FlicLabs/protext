"use client";

import { useState } from "react";

type ServerTab = "discovery" | "verify" | "lifecycle";

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      className="btn ghost sm"
      onClick={onCopy}
      aria-label={`Copy ${label}`}
      style={{ padding: ".26rem .6rem", fontSize: ".74rem" }}
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}

export function DeveloperQuickstart({ issuer }: { issuer: string }) {
  const [serverTab, setServerTab] = useState<ServerTab>("discovery");

  const browserSnippet = `<script src="${issuer}/sdk.js"
  data-client-id="px_…"
  data-scope="openid profile email context:work"></script>

<button data-protext-signin></button>
<input name="name"  data-protext="identity.name">
<input name="email" data-protext="contact.email">
<textarea data-protext="work.building"></textarea>

<script>
document.addEventListener("protext:signed-in", e => {
  // e.detail = { id_token, access_token, context, … }
  console.log(e.detail.context.items);
});
</script>`;

  const discoverySnippet = `issuer:       ${issuer}
discovery:    ${issuer}/.well-known/openid-configuration
jwks:         ${issuer}/.well-known/jwks.json
protext meta: ${issuer}/.well-known/protext.json
scopes:       openid profile email offline_access
              context:identity context:contact context:link
              context:work context:interest context:memory
              context:pref
token adds:   context (bundle), context_token (protext+jwt)
later reads:  GET ${issuer}/api/v0/context
              Authorization: Bearer <access_token>`;

  const verifySnippet = `import { createRemoteJWKSet, jwtVerify } from "jose";

const jwks = createRemoteJWKSet(
  new URL("${issuer}/.well-known/jwks.json"),
);

// 1. Check RFC 9207 iss on callback, then verify id_token
const { payload: id } = await jwtVerify(tokens.id_token, jwks, {
  issuer: "${issuer}",
  audience: clientId,
  typ: "JWT",
});
if (id.nonce !== expectedNonce) throw new Error("bad nonce");

// 2. Verify signed context_token (explicit typ: protext+jwt)
const { payload: ctx } = await jwtVerify(
  tokens.context_token,
  jwks,
  { issuer: "${issuer}", audience: clientId, typ: "protext+jwt" },
);
console.log(ctx.protext.items);`;

  const lifecycleSnippet = `# Read the live consented bundle (or ?format=jwt)
curl -H "Authorization: Bearer <access_token>" \\
  ${issuer}/api/v0/context

# Rotate refresh_token (RFC 6749 §6 downscoping supported)
curl -X POST ${issuer}/oidc/token \\
  -H 'content-type: application/x-www-form-urlencoded' \\
  -d 'grant_type=refresh_token&refresh_token=<rt>&client_id=px_…'

# Revoke a token (RFC 7009)
curl -X POST ${issuer}/oidc/revoke \\
  -H 'content-type: application/x-www-form-urlencoded' \\
  -d 'token=<token>&client_id=px_…'`;

  const registerSnippet = `curl -X POST ${issuer}/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{"client_name":"My app","redirect_uris":["https://myapp.com/cb"]}'
# → { "client_id": "px_…", "token_endpoint_auth_method": "none" }`;

  const activeServerCode =
    serverTab === "discovery"
      ? discoverySnippet
      : serverTab === "verify"
        ? verifySnippet
        : lifecycleSnippet;

  const endpoints = [
    { label: "openid-configuration", url: `${issuer}/.well-known/openid-configuration` },
    { label: "protext.json", url: `${issuer}/.well-known/protext.json` },
    { label: "jwks.json", url: `${issuer}/.well-known/jwks.json` },
    { label: "llms-full.txt", url: `${issuer}/llms-full.txt` },
    { label: "MCP", url: `${issuer}/api/mcp` },
  ];

  return (
    <div style={{ display: "grid", gap: "1rem", minWidth: 0 }}>
      <div className="card" style={{ minWidth: 0 }}>
        <div className="code-head">
          <div className="eyebrow">1 · Browser — two tags</div>
          <CopyButton text={browserSnippet} label="Copy HTML" />
        </div>
        <pre style={{ marginTop: ".6rem" }}>{browserSnippet}</pre>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Public client with automatic PKCE <code>S256</code>, <code>state</code>, <code>nonce</code>, and RFC 9207 <code>iss</code> checks; zero secret in the browser. The redirect URI is the page itself unless you set <code>data-redirect-uri</code>.
        </p>
      </div>

      <div className="card" style={{ minWidth: 0 }}>
        <div className="code-head">
          <div className="eyebrow">2 · Server — any OIDC library</div>
          <CopyButton text={activeServerCode} label="Copy snippet" />
        </div>
        <div className="tabs" role="tablist" aria-label="Server OIDC integration examples" style={{ marginTop: ".65rem" }}>
          <button
            type="button"
            role="tab"
            aria-selected={serverTab === "discovery"}
            className={serverTab === "discovery" ? "on" : ""}
            onClick={() => setServerTab("discovery")}
          >
            Discovery
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={serverTab === "verify"}
            className={serverTab === "verify" ? "on" : ""}
            onClick={() => setServerTab("verify")}
          >
            Node jose Verify
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={serverTab === "lifecycle"}
            className={serverTab === "lifecycle" ? "on" : ""}
            onClick={() => setServerTab("lifecycle")}
          >
            Read &amp; Revoke
          </button>
        </div>
        <pre style={{ marginTop: ".6rem" }}>{activeServerCode}</pre>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Full runnable Node example lives in <code>examples/node-relying-party/server.mjs</code>. Both <code>id_token</code> (<code>typ: &quot;JWT&quot;</code>, with <code>at_hash</code>) and <code>context_token</code> (<code>typ: &quot;protext+jwt&quot;</code>) verify against <code>/.well-known/jwks.json</code>.
        </p>
      </div>

      <div className="card" style={{ minWidth: 0 }}>
        <div className="code-head">
          <div className="eyebrow">3 · Register without an account (RFC 7591)</div>
          <CopyButton text={registerSnippet} label="Copy curl" />
        </div>
        <pre style={{ marginTop: ".6rem" }}>{registerSnippet}</pre>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Set <code>token_endpoint_auth_method</code> to <code>client_secret_post</code> or <code>client_secret_basic</code> for confidential servers. Self-registered apps are labelled on the consent screen; register on the right to attach an app to your account instead.
        </p>
      </div>

      <div className="card soft" style={{ minWidth: 0 }}>
        <div className="eyebrow" style={{ marginBottom: ".5rem" }}>Discovery &amp; agent endpoints</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: ".45rem" }}>
          {endpoints.map((ep) => (
            <a
              key={ep.label}
              href={ep.url}
              className="pill"
              style={{ textDecoration: "none", padding: ".28rem .65rem", fontSize: ".74rem" }}
            >
              {ep.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

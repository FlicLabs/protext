"use client";

import { useState } from "react";

declare global {
  interface Window {
    vital?: { track?: (event: string, path?: string, subject?: string) => void };
  }
}

const CONTEXT_SCOPES = [
  { id: "context:identity", label: "identity" },
  { id: "context:work", label: "work" },
  { id: "context:link", label: "link" },
  { id: "context:interest", label: "interest" },
  { id: "context:memory", label: "memory" },
  { id: "context:pref", label: "pref" },
] as const;

export function ProtextScopeBuilder({ issuer }: { issuer: string }) {
  const [selected, setSelected] = useState<string[]>([
    "context:work",
    "context:memory",
    "context:pref",
  ]);
  const [mode, setMode] = useState<"curl" | "sdk">("curl");
  const [copied, setCopied] = useState(false);

  const scopeString = ["openid", "profile", "email", ...selected].join(" ");

  const snippet =
    mode === "curl"
      ? `# 1. Dynamic client registration (RFC 7591 — no account required)
curl -X POST ${issuer}/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{"client_name":"My Coding Agent","redirect_uris":["http://127.0.0.1:8787/cb"]}'

# 2. OIDC Discovery & Scopes (OAuth 2.1 + PKCE)
# Issuer:    ${issuer}
# Discovery: ${issuer}/.well-known/openid-configuration
# Scopes:    ${scopeString}

# 3. Fetch consented context items (or ?format=jwt verified via /.well-known/jwks.json)
curl -H "Authorization: Bearer <access_token>" \\
  ${issuer}/api/v0/context`
      : `<script src="${issuer}/sdk.js"
  data-client-id="YOUR_CLIENT_ID"
  data-scope="${scopeString}"></script>

<button data-protext-signin></button>
<input name="name" data-protext="identity.name" />
<textarea name="building" data-protext="work.building"></textarea>`;

  function toggleScope(scope: string) {
    setCopied(false);
    setSelected((prev) =>
      prev.includes(scope)
        ? prev.length > 1
          ? prev.filter((s) => s !== scope)
          : prev
        : [...prev, scope]
    );
  }

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={{ marginTop: ".9rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: ".6rem",
          flexWrap: "wrap",
          marginBottom: ".65rem",
        }}
      >
        <div className="tabs" role="group" aria-label="Select Protext context scopes">
          {CONTEXT_SCOPES.map((s) => {
            const active = selected.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className={active ? "on" : ""}
                aria-pressed={active}
                data-vital-event="tool_used"
                data-vital-path="/scope-builder"
                onClick={() => toggleScope(s.id)}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: ".4rem", alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`btn sm ${mode === "curl" ? "" : "ghost"}`}
            data-vital-event="tool_used"
            data-vital-path="/scope-builder"
            onClick={() => {
              setMode("curl");
              setCopied(false);
            }}
          >
            cURL / Agent
          </button>
          <button
            type="button"
            className={`btn sm ${mode === "sdk" ? "" : "ghost"}`}
            data-vital-event="tool_used"
            data-vital-path="/scope-builder"
            onClick={() => {
              setMode("sdk");
              setCopied(false);
            }}
          >
            Browser SDK
          </button>
          <button
            type="button"
            className="btn sm ghost"
            data-vital-event="tool_used"
            data-vital-path="/scope-builder/copy"
            onClick={copySnippet}
          >
            {copied ? "Copied" : "Copy snippet"}
          </button>
        </div>
      </div>
      <pre style={{ marginTop: 0 }}>{snippet}</pre>
    </div>
  );
}

export function ProtextReleaseUpdatesForm() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("https://rsio.org/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          site: "protext.org",
          source: "protext_spec_updates",
          email: trimmed,
          company_website: honeypot,
          page: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("done");
      setMessage("Subscribed to PROTEXT/0.1 spec and SDK release notes.");
      setEmail("");
      window.vital?.track?.("lead", "/release-updates");
    } catch {
      setStatus("error");
      setMessage("Could not submit right now. You can also watch releases on GitHub.");
    }
  }

  return (
    <section
      id="release-updates"
      aria-labelledby="protext-updates-heading"
      className="card soft"
      style={{ marginTop: "3.25rem", maxWidth: 780 }}
    >
      <div className="eyebrow">Spec &amp; SDK updates</div>
      <h2 id="protext-updates-heading" style={{ marginTop: ".45rem", fontSize: "1.3rem" }}>
        Get PROTEXT/0.1 protocol &amp; SDK release notes
      </h2>
      <p className="small muted" style={{ margin: ".5rem 0 1rem" }}>
        Low-volume changelog notices for OIDC relying parties, coding-agent adapters, and passkey milestones. No marketing spam.
      </p>
      <form
        onSubmit={onSubmit}
        style={{ display: "flex", gap: ".55rem", flexWrap: "wrap", alignItems: "center" }}
      >
        <input
          type="text"
          name="company_website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
        />
        <input
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          aria-label="Work or developer email"
          style={{ flex: "1 1 240px", minWidth: 0 }}
        />
        <button
          type="submit"
          className="btn accent"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Subscribing…" : "Notify me"}
        </button>
      </form>
      <div
        role="status"
        aria-live="polite"
        className={status === "error" ? "error" : "ok"}
        style={{ minHeight: "1.35rem", marginTop: ".5rem" }}
      >
        {message}
      </div>
    </section>
  );
}

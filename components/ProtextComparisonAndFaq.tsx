import Link from "next/link";
import { ISSUER } from "@/lib/domain";

export interface ProtextFaqEntry {
  question: string;
  answer: string;
}

export const PROTEXT_FAQS: ProtextFaqEntry[] = [
  {
    question: "What is Protext and how does it work as a portable AI memory vault?",
    answer:
      "Protext (protext.org) is an open-source, MIT-licensed personal context vault and OpenID Connect (OIDC) provider implementing the PROTEXT/0.1 protocol. You import or add typed context items—such as your bio, work, links, preferences, and AI memory notes from ChatGPT, Claude, or Gemini exports—and share exactly the items you tick on an OIDC consent screen with any compatible AI app or coding agent.",
  },
  {
    question: "How does Protext compare to Mem0, Zep, and vendor-locked ChatGPT or Claude memory?",
    answer:
      "Mem0 and Zep are developer-managed memory layers built inside individual AI backends rather than user-owned sign-in providers, and ChatGPT or Claude memory stays locked inside one vendor's chat app. Protext puts the memory vault under the user's own handle and OpenID Connect issuer so any OIDC-compatible app can sign the user in and receive consented context items with source provenance.",
  },
  {
    question: "How do coding agents and AI apps integrate with Protext?",
    answer:
      "Any OpenID Connect or OAuth 2.1 + PKCE client can point at https://protext.org/.well-known/openid-configuration, dynamically register via RFC 7591 at /oidc/register, request scopes such as openid profile context:work context:memory, and read the live consented bundle from GET /api/v0/context with the Bearer access token.",
  },
  {
    question: "Can I self-host my own Protext vault and export all my data?",
    answer:
      "Yes. Protext is MIT-licensed Next.js + Postgres software you can run under your own domain using NEXT_PUBLIC_HOST, and authenticated owners can export their entire vault at any time from /api/v0/export or revoke any app grant in one click.",
  },
];

const COMPARISON_ROWS = [
  {
    system: "Protext (protext.org)",
    ownership: "User-owned vault + standard OpenID Connect (OAuth 2.1 + PKCE, RFC 7591)",
    consent: "Item-level consent checkboxes per sentence; source.provider + verification URL receipt",
    portability: "Portable across any OIDC app or coding agent via GET /api/v0/context & browser SDK",
    license: "MIT open-source; self-hostable or use protext.org",
  },
  {
    system: "Mem0",
    ownership: "Developer-managed memory SDK/API for app backends (no user OIDC sign-in)",
    consent: "App-controlled memory retrieval scoped to the integrating developer's store",
    portability: "Shared within apps connected to that developer's Mem0 instance",
    license: "Open-source SDK (Apache-2.0) + managed cloud",
  },
  {
    system: "Zep",
    ownership: "Developer-managed temporal knowledge-graph memory service for AI agents",
    consent: "Backend session/user memory managed by the agent application",
    portability: "Bound to the integrating agent infrastructure rather than user identity",
    license: "Open-source / Cloud platform",
  },
  {
    system: "Vendor-Locked ChatGPT / Claude Memory",
    ownership: "Proprietary memory trapped inside a single AI chat provider's account",
    consent: "Vendor-specific chat settings; no third-party OIDC app consent flow",
    portability: "Manual export/copy-paste only (Protext can import ChatGPT, Claude & Gemini exports)",
    license: "Closed-source proprietary SaaS",
  },
];

const AGENT_SNIPPET = `# 1. Dynamic client registration (RFC 7591 — no account required)
curl -X POST ${ISSUER}/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{"client_name":"My Coding Agent","redirect_uris":["http://127.0.0.1:8787/cb"]}'

# 2. OIDC Discovery & Scopes (OAuth 2.1 + PKCE)
# Issuer:    ${ISSUER}
# Discovery: ${ISSUER}/.well-known/openid-configuration
# Scopes:    openid profile email context:work context:memory context:pref

# 3. Fetch consented context items (or ?format=jwt verified via /.well-known/jwks.json)
curl -H "Authorization: Bearer <access_token>" \\
  ${ISSUER}/api/v0/context`;

export default function ProtextComparisonAndFaq() {
  return (
    <>
      <section
        id="comparison"
        aria-labelledby="protext-comparison-heading"
        style={{ marginTop: "3.25rem" }}
      >
        <div className="eyebrow">Open-Source Portable AI Memory Comparison</div>
        <h2 id="protext-comparison-heading" style={{ marginTop: ".5rem" }}>
          Protext vs Mem0 vs Zep vs Vendor-Locked Memory
        </h2>
        <p className="muted" style={{ marginTop: ".6rem", maxWidth: 780 }}>
          Most AI memory tools store context inside a single app or vendor silo. Protext is an open-source (MIT) personal context vault and standard OpenID Connect provider—so your identity, work context, and AI memory notes travel with you across apps and coding agents on your terms.
        </p>

        <div className="card" style={{ marginTop: "1rem", overflowX: "auto", padding: "0.25rem 1.25rem" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: ".88rem" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", fontFamily: "var(--mono)", fontSize: ".7rem", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>System</th>
                <th style={{ textAlign: "left", borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", fontFamily: "var(--mono)", fontSize: ".7rem", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>Ownership &amp; Sign-In</th>
                <th style={{ textAlign: "left", borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", fontFamily: "var(--mono)", fontSize: ".7rem", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>Consent &amp; Provenance</th>
                <th style={{ textAlign: "left", borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", fontFamily: "var(--mono)", fontSize: ".7rem", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>Cross-App Portability</th>
                <th style={{ textAlign: "left", borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", fontFamily: "var(--mono)", fontSize: ".7rem", letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>License &amp; Hosting</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.system}>
                  <td style={{ borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", fontWeight: 700, verticalAlign: "top", whiteSpace: "nowrap" }}>{row.system}</td>
                  <td style={{ borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", color: "var(--ink-2)", verticalAlign: "top" }}>{row.ownership}</td>
                  <td style={{ borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", color: "var(--ink-2)", verticalAlign: "top" }}>{row.consent}</td>
                  <td style={{ borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", color: "var(--ink-2)", verticalAlign: "top" }}>{row.portability}</td>
                  <td style={{ borderBottom: "1px solid var(--line)", padding: ".75rem .6rem", color: "var(--ink-2)", verticalAlign: "top" }}>{row.license}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="agent-snippet"
        aria-labelledby="protext-agent-heading"
        style={{ marginTop: "3rem" }}
      >
        <div className="eyebrow">Coding-Agent &amp; OIDC Integration</div>
        <h2 id="protext-agent-heading" style={{ marginTop: ".5rem" }}>
          Connect a coding agent or app in three calls
        </h2>
        <p className="muted" style={{ marginTop: ".6rem", maxWidth: 780 }}>
          Any agent or web app that speaks OpenID Connect can self-register via RFC 7591, prompt the user with item-level checkboxes, and fetch live context from <code>/api/v0/context</code>.
        </p>
        <pre style={{ marginTop: ".9rem" }}>{AGENT_SNIPPET}</pre>
        <div style={{ display: "flex", gap: "1rem", marginTop: ".8rem", flexWrap: "wrap" }} className="small">
          <Link href="/developers">Developer docs &amp; browser SDK →</Link>
          <Link href="/spec">PROTEXT/0.1 specification →</Link>
          <Link href="/demo">Live form-fill demo →</Link>
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="protext-faq-heading"
        style={{ marginTop: "3.25rem", maxWidth: 860 }}
      >
        <div className="eyebrow">Frequently Asked Questions</div>
        <h2 id="protext-faq-heading" style={{ marginTop: ".5rem" }}>
          Portable AI Memory &amp; OpenID Connect FAQ
        </h2>
        <dl style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
          {PROTEXT_FAQS.map((item) => (
            <div key={item.question} className="card">
              <dt style={{ fontWeight: 700, fontSize: "1rem" }}>{item.question}</dt>
              <dd style={{ margin: ".45rem 0 0", color: "var(--ink-2)", fontSize: ".92rem" }}>
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

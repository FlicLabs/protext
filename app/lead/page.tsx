import type { Metadata } from "next";
import Link from "next/link";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { APP_URL } from "@/lib/domain";

export const dynamic = "force-static";

const LEAD_URL = `${APP_URL}/lead`;
const LEAD_TITLE = "Steward Protext (PROTEXT/0.1) — Lead the Protocol";
const LEAD_DESCRIPTION =
  "Lead protext.org and the open MIT PROTEXT/0.1 portable AI memory & OpenID Connect sign-in protocol through RSIO Vision and Persist Co-Foundathon.";

export const metadata: Metadata = {
  title: { absolute: LEAD_TITLE },
  description: LEAD_DESCRIPTION,
  alternates: { canonical: LEAD_URL },
  openGraph: {
    title: LEAD_TITLE,
    description: LEAD_DESCRIPTION,
    siteName: "Protext",
    type: "website",
    url: LEAD_URL,
    images: [
      {
        url: "/social/developers.png",
        width: 1200,
        height: 630,
        alt: "Protext developer guide — Add Sign in with Protext",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: LEAD_TITLE,
    description: LEAD_DESCRIPTION,
    images: ["/social/developers.png"],
  },
};

const LEAD_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${LEAD_URL}#webpage`,
      url: LEAD_URL,
      name: LEAD_TITLE,
      description: LEAD_DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${APP_URL}/#website` },
      about: { "@id": `${APP_URL}/#software` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
        { "@type": "ListItem", position: 2, name: "Lead Protext", item: LEAD_URL },
      ],
    },
  ],
};

export default function LeadProtextPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(LEAD_JSON_LD) }}
      />
      <StaticNav />
      <main className="wrap" style={{ paddingTop: "2.25rem", paddingBottom: "3.5rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">Protext</Link> / <span>Lead Protext</span>
        </nav>

        <article style={{ maxWidth: 820 }}>
          <div className="eyebrow">Steward &amp; Maintainer Brief · PROTEXT/0.1 (MIT)</div>
          <h1 style={{ fontSize: "clamp(1.95rem, 4.2vw, 2.85rem)", marginTop: ".5rem" }}>
            Steward Protext: Lead the Open Portable AI Memory Protocol
          </h1>
          <p className="lede" style={{ marginTop: ".9rem" }}>
            Protext gives every person a portable, user-owned context vault over standard OpenID Connect and OAuth 2.1 PKCE—with item-level consent and verifiable provenance receipts. Step in as founding steward or protocol lead through RSIO Vision and Persist Ventures Co-Foundathon.
          </p>

          <div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
            <a
              href="https://rsio.org/vision#join"
              rel="noopener noreferrer"
              className="btn accent"
              data-vital-event="operator_applied"
              data-vital-path="https://rsio.org/vision#join"
            >
              Apply via RSIO Vision →
            </a>
            <a
              href="https://persist.org/apply-to-cofoundathon"
              rel="noopener noreferrer"
              className="btn"
              data-vital-event="operator_applied"
              data-vital-path="https://persist.org/apply-to-cofoundathon"
            >
              Apply to Persist Co-Foundathon ↗
            </a>
            <Link
              href="/spec"
              className="btn ghost"
              data-vital-event="offer_clicked"
              data-vital-path="/spec"
            >
              Read PROTEXT/0.1 Spec
            </Link>
          </div>

          <section className="card soft" style={{ marginTop: "2rem" }}>
            <div className="eyebrow">What you inherit on day one</div>
            <ul style={{ color: "var(--ink-2)", paddingLeft: "1.2rem", marginTop: ".75rem", display: "grid", gap: ".55rem" }}>
              <li>
                <b>Category-defining protocol domain &amp; MIT reference provider:</b> Live <code>protext.org</code> running standard OIDC Core + OAuth 2.1 PKCE (<code>S256</code>), RFC 7591 dynamic client registration, RS256 JWKS signing, and full vault export.
              </li>
              <li>
                <b>Working browser SDK &amp; memory importers:</b> Zero-secret <code>/sdk.js</code> declarative form fill plus verbatim ChatGPT, Claude, and Gemini memory importers in <code>lib/importers.ts</code>.
              </li>
              <li>
                <b>10-language developer documentation:</b> Complete specification (<code>/spec</code>), 9 English technical implementation guides (<code>/guides</code>), and 46 localized protocol hubs (<code>/lang</code>).
              </li>
              <li>
                <b>Zero upfront domain acquisition cost:</b> Stewarded through RSIO and Persist Ventures so an accountable builder-operator can grow adoption across AI apps, agent frameworks, and open-identity communities.
              </li>
            </ul>
          </section>

          <section style={{ marginTop: "2.2rem" }}>
            <h2>Who should lead Protext</h2>
            <p style={{ color: "var(--ink-2)", marginTop: ".7rem" }}>
              Protocol engineers, identity/OAuth builders, or developer-tools founders who believe AI memory and personal context belong in a user-owned, open-standard vault rather than trapped inside a single AI vendor.
            </p>
            <ul style={{ color: "var(--ink-2)", paddingLeft: "1.2rem", marginTop: ".75rem", display: "grid", gap: ".5rem" }}>
              <li>Ship first-class integrations with MCP servers, OIDC relying parties, and AI agent frameworks.</li>
              <li>Steward the <code>PROTEXT/0.2</code> multi-provider discovery roadmap while preserving strict item-level consent and MIT open-source openness.</li>
              <li>Maintain honest, verifiable engineering benchmarks with zero fabricated adoption counts or vendor lock-in.</li>
            </ul>
          </section>

          <section
            className="card"
            style={{
              marginTop: "2.4rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div className="eyebrow">Claim stewardship</div>
              <p style={{ margin: ".35rem 0 0", color: "var(--ink)" }}>
                <b>Ready to steward PROTEXT/0.1 and grow the open context standard?</b>
              </p>
            </div>
            <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <a
                href="https://rsio.org/vision#join"
                rel="noopener noreferrer"
                className="btn accent"
                data-vital-event="offer_clicked"
                data-vital-path="https://rsio.org/vision#join"
              >
                Join RSIO Vision →
              </a>
              <a
                href="https://persist.org/apply-to-cofoundathon"
                rel="noopener noreferrer"
                className="btn"
                data-vital-event="offer_clicked"
                data-vital-path="https://persist.org/apply-to-cofoundathon"
              >
                Persist Co-Foundathon ↗
              </a>
              <Link href="/developers" className="btn ghost">
                Developer Quickstart
              </Link>
            </div>
          </section>
        </article>
      </main>
      <StaticFooter />
    </>
  );
}

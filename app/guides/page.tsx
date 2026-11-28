import type { Metadata } from "next";
import Link from "next/link";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { APP_URL } from "@/lib/domain";
import { GUIDES, GUIDES_HUB_FAQS } from "@/lib/guides-data";

export const dynamic = "force-static";

const PAGE_URL = `${APP_URL}/guides`;
const PAGE_TITLE = "Developer Guides — PROTEXT/0.1 OIDC, PKCE, Scopes & SDK";
const PAGE_DESC =
  "Nine technical implementation guides grounded in PROTEXT/0.1 (SPEC.md): OIDC & OAuth 2.1 PKCE, context scopes, /sdk.js autofill, RFC 7591, JWKS, provenance, importers, revocation, and self-hosting.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `${PAGE_TITLE} · Protext`,
    description: PAGE_DESC,
    siteName: "Protext",
    type: "website",
    url: PAGE_URL,
    images: [{ url: "/social/developers.png", width: 1200, height: 630, alt: "Protext developer guide — Add Sign in with Protext" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} · Protext`,
    description: PAGE_DESC,
    images: [{ url: "/social/developers.png", width: 1200, height: 630, alt: "Protext developer guide — Add Sign in with Protext" }],
  },
};

const HUB_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${PAGE_URL}#collection`,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESC,
      isPartOf: { "@id": `${APP_URL}/#website` },
      about: { "@id": `${APP_URL}/#software` },
      hasPart: GUIDES.map((g) => ({
        "@type": "TechArticle",
        name: g.title,
        url: `${APP_URL}/guides/${g.slug}`,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: PAGE_URL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: GUIDES_HUB_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ],
};

export default function GuidesHubPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(HUB_JSON_LD) }}
      />
      <StaticNav />
      <main className="wrap" style={{ paddingTop: "2rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">Protext</Link> / <span>Guides</span>
        </nav>

        <section style={{ maxWidth: 780 }}>
          <div className="eyebrow">PROTEXT/0.1 · Developer & Protocol Guides</div>
          <h1 style={{ fontSize: "clamp(1.9rem, 4.4vw, 2.9rem)", marginTop: ".45rem" }}>
            Protext implementation guides.
          </h1>
          <p className="lede" style={{ marginTop: ".9rem" }}>
            Every guide below maps directly onto <code>SPEC.md</code> and the MIT-licensed reference provider at <code>protext.org</code>—covering OpenID Connect Core, OAuth 2.1 PKCE (<code>S256</code>), typed context scopes, provenance receipts, the browser SDK, and self-hosting.
          </p>
          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: "1.2rem" }}>
            <Link href="/spec" className="btn">Read PROTEXT/0.1 Spec</Link>
            <Link href="/developers" className="btn ghost">Developer Quickstart</Link>
            <Link href="/lang" className="btn ghost">10 Languages (/lang)</Link>
          </div>
        </section>

        <section className="card soft" aria-label="Quick answer" style={{ marginTop: "1.8rem" }}>
          <div className="eyebrow">Quick answer · How to build with Protext</div>
          <p style={{ margin: ".5rem 0 .4rem", color: "var(--ink)" }}>
            <b>Start with standard OpenID Connect:</b> point any OIDC relying party at <code>https://protext.org/.well-known/openid-configuration</code>, or drop <code>https://protext.org/sdk.js</code> into HTML for zero-secret PKCE sign-in and <code>data-protext</code> form autofill.
          </p>
          <p className="small muted" style={{ margin: 0 }}>
            Request only the category scopes your app needs (<code>context:identity</code>, <code>context:contact</code>, <code>context:link</code>, <code>context:work</code>, <code>context:interest</code>, <code>context:memory</code>, <code>context:pref</code>). Users tick individual items on the consent screen, and your app receives both the inline <code>context</code> bundle and RS256-signed <code>context_token</code>.
          </p>
        </section>

        <section style={{ marginTop: "2.2rem" }}>
          <div className="eyebrow">All 9 guides</div>
          <h2 style={{ marginTop: ".4rem" }}>Protocol & SDK deep dives</h2>
          <div className="grid3" style={{ marginTop: "1.1rem" }}>
            {GUIDES.map((guide) => (
              <article key={guide.slug} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: ".75rem" }}>
                <div>
                  <div className="eyebrow">{guide.eyebrow}</div>
                  <h3 style={{ marginTop: ".4rem" }}>
                    <Link href={`/guides/${guide.slug}`} style={{ textDecoration: "none" }}>
                      {guide.title}
                    </Link>
                  </h3>
                  <p className="small muted" style={{ marginTop: ".5rem", marginBottom: 0 }}>
                    {guide.description}
                  </p>
                </div>
                <div className="small" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".5rem", paddingTop: ".5rem", borderTop: "1px solid var(--line)" }}>
                  <span className="mono muted" style={{ fontSize: ".72rem" }}>{guide.specRefs.slice(0, 2).join(" · ")}</span>
                  <Link href={`/guides/${guide.slug}`} style={{ fontWeight: 600 }}>Read guide →</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="spec" style={{ marginTop: "2.6rem", maxWidth: "100%" }}>
          <div className="eyebrow">Protocol Reference Endpoints</div>
          <h2 style={{ marginTop: ".4rem", borderTop: 0, paddingTop: 0 }}>Machine-readable endpoints on protext.org</h2>
          <table>
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Standard</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><a href="/.well-known/openid-configuration"><code>/.well-known/openid-configuration</code></a></td>
                <td>OIDC Discovery 1.0</td>
                <td>Authorization, token, userinfo, registration, revocation, JWKS, and Protext extensions</td>
              </tr>
              <tr>
                <td><a href="/.well-known/protext.json"><code>/.well-known/protext.json</code></a></td>
                <td>PROTEXT/0.1 §8</td>
                <td>Categories, well-known kinds, import sources, personhood_issuers, and SDK URL</td>
              </tr>
              <tr>
                <td><a href="/.well-known/jwks.json"><code>/.well-known/jwks.json</code></a></td>
                <td>RFC 7517 JWKS</td>
                <td>Public RS256 verification key for <code>id_token</code> and <code>context_token</code></td>
              </tr>
              <tr>
                <td><code>POST /oidc/register</code></td>
                <td>RFC 7591</td>
                <td>Dynamic public (PKCE) or confidential client registration without an account</td>
              </tr>
              <tr>
                <td><code>GET /api/v0/context</code></td>
                <td>PROTEXT/0.1 §5, §6.3</td>
                <td>Live bundle read under an active grant (add <code>?format=jwt</code> for RS256 JWS)</td>
              </tr>
              <tr>
                <td><code>GET /api/v0/export</code></td>
                <td>PROTEXT/0.1 §6.4</td>
                <td>Full vault download (<code>&lt;handle&gt;.protext.json</code>) for authenticated vault owners</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section id="faq" style={{ marginTop: "2.8rem", maxWidth: 780 }}>
          <div className="eyebrow">FAQ</div>
          <h2 style={{ marginTop: ".4rem" }}>Frequently asked questions</h2>
          <div style={{ display: "grid", gap: ".75rem", marginTop: "1rem" }}>
            {GUIDES_HUB_FAQS.map((item) => (
              <details key={item.question} className="card" style={{ padding: "1rem 1.2rem" }}>
                <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--ink)" }}>
                  {item.question}
                </summary>
                <p className="small muted" style={{ margin: ".65rem 0 0", lineHeight: 1.6 }}>
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <StaticFooter />
    </>
  );
}

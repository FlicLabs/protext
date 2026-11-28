import type { Metadata } from "next";
import Link from "next/link";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { APP_URL } from "@/lib/domain";
import {
  ALL_LOCALE_PACKS,
  buildHubAlternates,
  EN_LANG_DIRECTORY_FAQS,
  INTENT_SLUGS,
} from "@/lib/lang-data";

export const dynamic = "force-static";

const PAGE_URL = `${APP_URL}/lang`;
const PAGE_TITLE = "Protext in 10 Languages — Global PROTEXT/0.1 Developer Hubs";
const PAGE_DESC =
  "Explore PROTEXT/0.1 developer documentation in English plus 9 native languages (Spanish, Portuguese, French, German, Japanese, Korean, Hindi, Indonesian, Turkish).";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: buildHubAlternates("/lang"),
  openGraph: {
    title: `${PAGE_TITLE} · Protext`,
    description: PAGE_DESC,
    siteName: "Protext",
    type: "website",
    url: PAGE_URL,
    images: [{ url: "/social/spec.png", width: 1200, height: 630, alt: "PROTEXT/0.1 specification — Sign in with context" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} · Protext`,
    description: PAGE_DESC,
    images: [{ url: "/social/spec.png", width: 1200, height: 630, alt: "PROTEXT/0.1 specification — Sign in with context" }],
  },
};

const DIR_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${PAGE_URL}#collection`,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESC,
      inLanguage: "en",
      isPartOf: { "@id": `${APP_URL}/#website` },
      about: { "@id": `${APP_URL}/#software` },
      hasPart: ALL_LOCALE_PACKS.map((pack) => ({
        "@type": "WebPage",
        name: pack.hubTitle,
        inLanguage: pack.code,
        url: `${APP_URL}/lang/${pack.code}`,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
        { "@type": "ListItem", position: 2, name: "Languages", item: PAGE_URL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: EN_LANG_DIRECTORY_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ],
};

export default function LanguagesDirectoryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(DIR_JSON_LD) }}
      />
      <StaticNav />
      <main className="wrap" style={{ paddingTop: "2rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">Protext</Link> / <span>Languages</span>
        </nav>

        <section style={{ maxWidth: 780 }}>
          <div className="eyebrow">PROTEXT/0.1 · Global Developer Directory · 10 Languages</div>
          <h1 style={{ fontSize: "clamp(1.9rem, 4.4vw, 2.9rem)", marginTop: ".45rem" }}>
            Protext documentation in 10 languages.
          </h1>
          <p className="lede" style={{ marginTop: ".9rem" }}>
            PROTEXT/0.1 is an open, MIT-licensed OpenID Connect context protocol. Read the normative specification and nine deep-dive guides in English, or jump straight into any of the nine native-language developer hubs below.
          </p>
          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: "1.2rem" }}>
            <Link href="/guides" className="btn">English Guides (9)</Link>
            <Link href="/spec" className="btn ghost">PROTEXT/0.1 Spec</Link>
            <Link href="/developers" className="btn ghost">Developer Quickstart</Link>
          </div>
        </section>

        <section className="card soft" aria-label="Quick answer" style={{ marginTop: "1.8rem" }}>
          <div className="eyebrow">Quick answer · Consistent wire protocol worldwide</div>
          <p style={{ margin: ".5rem 0 .4rem", color: "var(--ink)" }}>
            <b>Every localized hub documents the exact same PROTEXT/0.1 wire format</b>—OpenID Connect discovery at <code>/.well-known/openid-configuration</code>, OAuth 2.1 PKCE (<code>S256</code>), the 7 fixed <code>context:*</code> categories, browser SDK <code>/sdk.js</code>, RFC 7591 registration, RFC 7009 revocation, and <code>/api/v0/export</code>.
          </p>
          <p className="small muted" style={{ margin: 0 }}>
            Applications can also request <code>context:pref</code> (including <code>pref.language</code> and <code>pref.timezone</code>) so a person&apos;s preferred language travels across apps once consented.
          </p>
        </section>

        <section style={{ marginTop: "2.2rem" }}>
          <div className="eyebrow">9 native-language hubs · 45 localized pages</div>
          <h2 style={{ marginTop: ".4rem" }}>Choose a developer hub</h2>
          <div className="grid3" style={{ marginTop: "1.1rem" }}>
            {ALL_LOCALE_PACKS.map((pack) => (
              <article key={pack.code} className="card" style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: ".5rem" }}>
                  <span className="eyebrow">{pack.englishName}</span>
                  <span className="pill">{pack.code}</span>
                </div>
                <h3>
                  <Link href={`/lang/${pack.code}`} hrefLang={pack.code} style={{ textDecoration: "none" }}>
                    {pack.nativeName}
                  </Link>
                </h3>
                <p className="small muted" style={{ margin: 0 }}>
                  {pack.hubDescription}
                </p>
                <ul className="small" style={{ margin: ".25rem 0 0", paddingLeft: "1.1rem", display: "grid", gap: ".3rem", color: "var(--ink-2)" }}>
                  {INTENT_SLUGS.map((slug) => (
                    <li key={slug}>
                      <Link href={`/lang/${pack.code}/${slug}`} hrefLang={pack.code}>
                        {pack.intents[slug].title}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div style={{ paddingTop: ".5rem", borderTop: "1px solid var(--line)", marginTop: "auto" }} className="small">
                  <Link href={`/lang/${pack.code}`} hrefLang={pack.code} style={{ fontWeight: 600 }}>
                    Open {pack.nativeName} hub →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" style={{ marginTop: "2.8rem", maxWidth: 780 }}>
          <div className="eyebrow">FAQ</div>
          <h2 style={{ marginTop: ".4rem" }}>Frequently asked questions</h2>
          <div style={{ display: "grid", gap: ".75rem", marginTop: "1rem" }}>
            {EN_LANG_DIRECTORY_FAQS.map((item) => (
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

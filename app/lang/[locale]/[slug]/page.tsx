import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { APP_URL } from "@/lib/domain";
import {
  ALL_LOCALE_PACKS,
  buildIntentAlternates,
  getLocalePack,
  INTENT_CODE_SNIPPETS,
  INTENT_SLUGS,
  INTENT_TO_EN_GUIDE,
  isIntentSlug,
  LOCALE_CODES,
} from "@/lib/lang-data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of LOCALE_CODES) {
    for (const slug of INTENT_SLUGS) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const pack = getLocalePack(locale);
  if (!pack || !isIntentSlug(slug)) return {};
  const intent = pack.intents[slug];
  const url = `${APP_URL}/lang/${pack.code}/${slug}`;
  const fullTitle = `${intent.metaTitle} · Protext`;
  const image = {
    url: "/social/developers.png",
    width: 1200,
    height: 630,
    alt: "Protext developer guide — Add Sign in with Protext",
  };
  return {
    title: intent.metaTitle,
    description: intent.description,
    alternates: buildIntentAlternates(pack.code, slug),
    openGraph: {
      title: fullTitle,
      description: intent.description,
      siteName: "Protext",
      type: "article",
      locale: pack.code,
      url,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: intent.description,
      images: [image],
    },
  };
}

export default async function LocaleIntentPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const pack = getLocalePack(locale);
  if (!pack || !isIntentSlug(slug)) notFound();

  const intent = pack.intents[slug];
  const url = `${APP_URL}/lang/${pack.code}/${slug}`;
  const hubUrl = `${APP_URL}/lang/${pack.code}`;
  const peerSlugs = INTENT_SLUGS.filter((s) => s !== slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: intent.title,
        description: intent.description,
        url,
        inLanguage: pack.code,
        version: "0.1",
        license: "https://opensource.org/licenses/MIT",
        author: { "@id": `${APP_URL}/#organization` },
        publisher: { "@id": `${APP_URL}/#organization` },
        isPartOf: { "@id": `${APP_URL}/#website` },
        about: { "@id": `${APP_URL}/#software` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: pack.ui.home, item: APP_URL },
          { "@type": "ListItem", position: 2, name: pack.ui.languages, item: `${APP_URL}/lang` },
          { "@type": "ListItem", position: 3, name: pack.nativeName, item: hubUrl },
          { "@type": "ListItem", position: 4, name: intent.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: pack.code,
        mainEntity: intent.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <StaticNav />
      <main className="wrap" lang={pack.code} style={{ paddingTop: "2rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">{pack.ui.home}</Link> /{" "}
          <Link href="/lang">{pack.ui.languages}</Link> /{" "}
          <Link href={`/lang/${pack.code}`} hrefLang={pack.code}>{pack.nativeName}</Link> /{" "}
          <span>{intent.title}</span>
        </nav>

        <article style={{ maxWidth: 820 }}>
          <div className="eyebrow">{intent.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(1.85rem, 4vw, 2.65rem)", marginTop: ".45rem" }}>
            {intent.title}
          </h1>
          <p className="lede" style={{ marginTop: ".85rem" }}>
            {intent.description}
          </p>

          <section className="card soft" aria-label={pack.ui.quickAnswer} style={{ marginTop: "1.6rem" }}>
            <div className="eyebrow">{pack.ui.quickAnswer}</div>
            <p style={{ margin: ".5rem 0 .45rem", color: "var(--ink)" }}>
              <b>{intent.summaryLead}</b>
            </p>
            <p className="small muted" style={{ margin: 0 }}>
              {intent.summaryDetail}
            </p>
          </section>

          <section className="spec" style={{ marginTop: "2.2rem", maxWidth: "100%" }}>
            <h2 style={{ borderTop: 0, paddingTop: 0, marginTop: 0 }}>{intent.tableTitle}</h2>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    {intent.table.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {intent.table.rows.map((row) => (
                    <tr key={row[0]}>
                      <td style={{ fontWeight: 600, color: "var(--ink)" }}>{row[0]}</td>
                      <td><code>{row[1]}</code></td>
                      <td>{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section style={{ marginTop: "2rem" }}>
            <div className="eyebrow">PROTEXT/0.1</div>
            <h2 style={{ marginTop: ".4rem" }}>{intent.codeTitle}</h2>
            <p className="small muted" style={{ marginTop: ".4rem" }}>{intent.codeNote}</p>
            <pre style={{ marginTop: ".75rem" }}><code>{INTENT_CODE_SNIPPETS[slug]}</code></pre>
          </section>

          <section style={{ marginTop: "2rem" }}>
            <h2>{intent.highlightsTitle}</h2>
            <ul style={{ color: "var(--ink-2)", paddingLeft: "1.2rem", marginTop: ".75rem", display: "grid", gap: ".5rem" }}>
              {intent.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </section>

          <section className="card" style={{ marginTop: "2.2rem", display: "flex", gap: ".6rem", flexWrap: "wrap", alignItems: "center" }}>
            <Link href="/spec" className="btn">{pack.ui.specLink}</Link>
            <Link href="/developers" className="btn accent">{pack.ui.developersLink}</Link>
            <Link href={INTENT_TO_EN_GUIDE[slug]} hrefLang="en" className="btn ghost">
              {pack.ui.englishDeepDive}
            </Link>
          </section>

          <section id="faq" style={{ marginTop: "2.6rem" }}>
            <div className="eyebrow">FAQ</div>
            <h2 style={{ marginTop: ".4rem" }}>{pack.ui.faqTitle}</h2>
            <div style={{ display: "grid", gap: ".75rem", marginTop: "1rem" }}>
              {intent.faqs.map((item) => (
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

          <section style={{ marginTop: "2.6rem" }}>
            <div className="eyebrow">{pack.ui.peerTopics}</div>
            <div className="grid3" style={{ marginTop: ".9rem" }}>
              {peerSlugs.map((peerSlug) => {
                const peer = pack.intents[peerSlug];
                return (
                  <div key={peerSlug} className="card">
                    <div className="eyebrow">{peer.eyebrow}</div>
                    <h3 style={{ marginTop: ".35rem" }}>
                      <Link href={`/lang/${pack.code}/${peerSlug}`} hrefLang={pack.code} style={{ textDecoration: "none" }}>
                        {peer.title}
                      </Link>
                    </h3>
                    <p className="small muted" style={{ marginTop: ".45rem", marginBottom: ".7rem" }}>
                      {peer.description}
                    </p>
                    <Link href={`/lang/${pack.code}/${peerSlug}`} hrefLang={pack.code} className="small" style={{ fontWeight: 600 }}>
                      {pack.ui.readGuide}
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>

          <section style={{ marginTop: "2.4rem" }}>
            <div className="eyebrow">{pack.ui.otherLanguages}</div>
            <div className="tabs" style={{ marginTop: ".75rem" }}>
              <Link href="/lang" hrefLang="en">English (/lang)</Link>
              {ALL_LOCALE_PACKS.map((other) => (
                <Link
                  key={other.code}
                  href={`/lang/${other.code}/${slug}`}
                  hrefLang={other.code}
                  className={other.code === pack.code ? "on" : undefined}
                >
                  {other.nativeName} ({other.code})
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>
      <StaticFooter />
    </>
  );
}

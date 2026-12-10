import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { APP_URL } from "@/lib/domain";
import {
  ALL_LOCALE_PACKS,
  buildHubAlternates,
  getLocalePack,
  INTENT_SLUGS,
  LOCALE_CODES,
} from "@/lib/lang-data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALE_CODES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const pack = getLocalePack(locale);
  if (!pack) return {};
  const url = `${APP_URL}/lang/${pack.code}`;
  const fullTitle = pack.hubSeoTitle ?? `${pack.hubMetaTitle} · Protext`;
  const image = {
    url: "/social/spec.png",
    width: 1200,
    height: 630,
    alt: "PROTEXT/0.1 specification — Sign in with context",
  };
  return {
    title: pack.hubSeoTitle ? { absolute: pack.hubSeoTitle } : pack.hubMetaTitle,
    description: pack.hubDescription,
    alternates: buildHubAlternates(`/lang/${pack.code}`),
    openGraph: {
      title: fullTitle,
      description: pack.hubDescription,
      siteName: "Protext",
      type: "website",
      locale: pack.code,
      url,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: pack.hubDescription,
      images: [image],
    },
  };
}

export default async function LocaleHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const pack = getLocalePack(locale);
  if (!pack) notFound();

  const url = `${APP_URL}/lang/${pack.code}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        url,
        name: pack.hubTitle,
        description: pack.hubDescription,
        inLanguage: pack.code,
        isPartOf: { "@id": `${APP_URL}/#website` },
        about: { "@id": `${APP_URL}/#software` },
        hasPart: INTENT_SLUGS.map((slug) => ({
          "@type": "TechArticle",
          name: pack.intents[slug].title,
          inLanguage: pack.code,
          url: `${APP_URL}/lang/${pack.code}/${slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: pack.ui.home, item: APP_URL },
          { "@type": "ListItem", position: 2, name: pack.ui.languages, item: `${APP_URL}/lang` },
          { "@type": "ListItem", position: 3, name: pack.nativeName, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: pack.code,
        mainEntity: pack.hubFaqs.map((item) => ({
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
          <Link href="/">{pack.ui.home}</Link> / <Link href="/lang">{pack.ui.languages}</Link> / <span>{pack.nativeName}</span>
        </nav>

        <section style={{ maxWidth: 800 }}>
          <div className="eyebrow">{pack.hubEyebrow}</div>
          <h1 style={{ fontSize: "clamp(1.85rem, 4.2vw, 2.75rem)", marginTop: ".45rem" }}>
            {pack.hubTitle}
          </h1>
          <p className="lede" style={{ marginTop: ".9rem" }}>
            {pack.hubLead}
          </p>
          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: "1.2rem" }}>
            <Link href="/spec" className="btn">{pack.ui.specLink}</Link>
            {pack.hubDemoCta ? (
              <Link href="/demo" className="btn accent">{pack.hubDemoCta}</Link>
            ) : null}
            <Link href="/developers" className={pack.hubDemoCta ? "btn ghost" : "btn accent"}>{pack.ui.developersLink}</Link>
            <Link href="/guides" className="btn ghost">{pack.ui.guidesEn}</Link>
          </div>
        </section>

        <section className="card soft" aria-label={pack.ui.quickAnswer} style={{ marginTop: "1.8rem" }}>
          <div className="eyebrow">{pack.ui.quickAnswer}</div>
          <p style={{ margin: ".5rem 0 .45rem", color: "var(--ink)" }}>
            <b>{pack.hubQuickAnswerLead}</b>
          </p>
          <p className="small muted" style={{ margin: 0 }}>
            {pack.hubQuickAnswerDetail}
          </p>
        </section>

        <section style={{ marginTop: "2.2rem" }}>
          <div className="eyebrow">{pack.nativeName} · 4 Core Guides</div>
          <h2 style={{ marginTop: ".4rem" }}>{pack.ui.topicsTitle}</h2>
          <div className="grid2" style={{ marginTop: "1rem" }}>
            {INTENT_SLUGS.map((slug) => {
              const intent = pack.intents[slug];
              return (
                <article key={slug} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: ".65rem" }}>
                  <div>
                    <div className="eyebrow">{intent.eyebrow}</div>
                    <h3 style={{ marginTop: ".35rem" }}>
                      <Link href={`/lang/${pack.code}/${slug}`} hrefLang={pack.code} style={{ textDecoration: "none" }}>
                        {intent.title}
                      </Link>
                    </h3>
                    <p className="small muted" style={{ marginTop: ".45rem", marginBottom: 0 }}>
                      {intent.description}
                    </p>
                  </div>
                  <div className="small" style={{ paddingTop: ".5rem", borderTop: "1px solid var(--line)" }}>
                    <Link href={`/lang/${pack.code}/${slug}`} hrefLang={pack.code} style={{ fontWeight: 600 }}>
                      {pack.ui.readGuide}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="spec" style={{ marginTop: "2.4rem", maxWidth: "100%" }}>
          <h2 style={{ borderTop: 0, paddingTop: 0, marginTop: 0 }}>{pack.hubTableTitle}</h2>
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  {pack.hubTable.headers.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pack.hubTable.rows.map((row) => (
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

        <section id="faq" style={{ marginTop: "2.6rem", maxWidth: 800 }}>
          <div className="eyebrow">FAQ</div>
          <h2 style={{ marginTop: ".4rem" }}>{pack.ui.faqTitle}</h2>
          <div style={{ display: "grid", gap: ".75rem", marginTop: "1rem" }}>
            {pack.hubFaqs.map((item) => (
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
          <div className="eyebrow">{pack.ui.otherLanguages}</div>
          <div className="tabs" style={{ marginTop: ".75rem" }}>
            <Link href="/lang" hrefLang="en">English (/lang)</Link>
            {ALL_LOCALE_PACKS.map((other) => (
              <Link
                key={other.code}
                href={`/lang/${other.code}`}
                hrefLang={other.code}
                className={other.code === pack.code ? "on" : undefined}
              >
                {other.nativeName} ({other.code})
              </Link>
            ))}
          </div>
        </section>
      </main>
      <StaticFooter />
    </>
  );
}

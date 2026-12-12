import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { StickyOfferBar } from "@/components/StickyOfferBar";
import { APP_URL } from "@/lib/domain";
import { getGuide, GUIDES, GUIDE_SLUGS } from "@/lib/guides-data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const url = `${APP_URL}/guides/${guide.slug}`;
  const fullTitle = `${guide.metaTitle} · Protext`;
  const image = {
    url: "/social/developers.png",
    width: 1200,
    height: 630,
    alt: "Protext developer guide — Add Sign in with Protext",
  };
  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description: guide.description,
      siteName: "Protext",
      type: "article",
      url,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: guide.description,
      images: [image],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const url = `${APP_URL}/guides/${guide.slug}`;
  const related = guide.relatedSlugs
    .map((s) => GUIDES.find((g) => g.slug === s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: guide.title,
        description: guide.description,
        url,
        inLanguage: "en",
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
          { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${APP_URL}/guides` },
          { "@type": "ListItem", position: 3, name: guide.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((item) => ({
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
      <main className="wrap" style={{ paddingTop: "2rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">Protext</Link> / <Link href="/guides">Guides</Link> / <span>{guide.title}</span>
        </nav>

        <article style={{ maxWidth: 820 }}>
          <div className="eyebrow">{guide.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(1.85rem, 4vw, 2.7rem)", marginTop: ".45rem" }}>
            {guide.title}
          </h1>
          <p className="lede" style={{ marginTop: ".85rem" }}>
            {guide.description}
          </p>
          <div style={{ display: "flex", gap: ".45rem", flexWrap: "wrap", marginTop: ".9rem" }}>
            {guide.specRefs.map((ref) => (
              <span key={ref} className="pill">{ref}</span>
            ))}
          </div>

          <section className="card soft" aria-label="Quick answer" style={{ marginTop: "1.6rem" }}>
            <div className="eyebrow">Quick answer · PROTEXT/0.1</div>
            <p style={{ margin: ".5rem 0 .45rem", color: "var(--ink)" }}>
              <b>{guide.quickAnswerLead}</b>
            </p>
            <p className="small muted" style={{ margin: 0 }}>
              {guide.quickAnswerDetail}
            </p>
          </section>

          <section className="spec" style={{ marginTop: "2.2rem", maxWidth: "100%" }}>
            <h2 style={{ borderTop: 0, paddingTop: 0, marginTop: 0 }}>{guide.table.caption}</h2>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    {guide.table.headers.map((header) => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.table.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, idx) => (
                        <td key={`${row[0]}-${idx}`} style={idx === 0 ? { fontWeight: 600, color: "var(--ink)" } : undefined}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section style={{ marginTop: "2rem" }}>
            <div className="eyebrow">Wire format & code example</div>
            <h2 style={{ marginTop: ".4rem" }}>{guide.codeTitle}</h2>
            <p className="small muted" style={{ marginTop: ".4rem" }}>{guide.codeCaption}</p>
            <pre style={{ marginTop: ".75rem" }}><code>{guide.code}</code></pre>
          </section>

          {guide.sections.map((section) => (
            <section key={section.heading} style={{ marginTop: "2.2rem" }}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} style={{ color: "var(--ink-2)", marginTop: ".75rem" }}>{p}</p>
              ))}
              {section.bullets && (
                <ul style={{ color: "var(--ink-2)", paddingLeft: "1.2rem", marginTop: ".75rem", display: "grid", gap: ".45rem" }}>
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="card" style={{ marginTop: "2.4rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <div>
              <div className="eyebrow">Next step</div>
              <p style={{ margin: ".35rem 0 0", color: "var(--ink)" }}>
                <b>Verify against the normative specification or register your client.</b>
              </p>
            </div>
            <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <Link href="/pricing" className="btn accent" data-vital-event="offer_clicked" data-vital-path="/pricing">Managed Plans ($9/mo) →</Link>
              <Link href="/developers" className="btn" data-vital-event="offer_clicked" data-vital-path="/developers">Developer Quickstart</Link>
              <Link href="/spec" className="btn ghost" data-vital-event="offer_clicked" data-vital-path="/spec">Read PROTEXT/0.1 Spec</Link>
              <Link href="/lead" className="btn ghost" data-vital-event="operator_applied" data-vital-path="/lead">Lead Protext</Link>
              <Link href="/lang" className="btn ghost">10 Languages</Link>
            </div>
          </section>

          <section id="faq" style={{ marginTop: "2.6rem" }}>
            <div className="eyebrow">FAQ</div>
            <h2 style={{ marginTop: ".4rem" }}>Frequently asked questions</h2>
            <div style={{ display: "grid", gap: ".75rem", marginTop: "1rem" }}>
              {guide.faqs.map((item) => (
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

          <section style={{ marginTop: "2.8rem" }}>
            <div className="eyebrow">Related guides</div>
            <h2 style={{ marginTop: ".4rem" }}>Continue exploring PROTEXT/0.1</h2>
            <div className="grid3" style={{ marginTop: "1rem" }}>
              {related.map((peer) => (
                <div key={peer.slug} className="card">
                  <div className="eyebrow">{peer.eyebrow}</div>
                  <h3 style={{ marginTop: ".35rem" }}>
                    <Link href={`/guides/${peer.slug}`} style={{ textDecoration: "none" }}>{peer.title}</Link>
                  </h3>
                  <p className="small muted" style={{ marginTop: ".45rem", marginBottom: ".75rem" }}>
                    {peer.description}
                  </p>
                  <Link href={`/guides/${peer.slug}`} className="small" style={{ fontWeight: 600 }}>Read guide →</Link>
                </div>
              ))}
            </div>
          </section>
        </article>
      </main>
      <StaticFooter />
      <StickyOfferBar />
    </>
  );
}

import { publicSEO } from "@/lib/public-seo";
import { APP_URL } from "@/lib/domain";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { marked } from "marked";
import { StaticFooter, StaticNav } from "@/components/StaticChrome";

export const dynamic = "force-static";
export const metadata = publicSEO("/spec");

const SPEC_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": `${APP_URL}/spec#article`,
      headline: "PROTEXT/0.1 Specification — Sign in with Context over OpenID Connect",
      description:
        "Official PROTEXT/0.1 open specification covering OpenID Connect discovery, OAuth 2.1 PKCE (S256), RFC 7591 dynamic client registration, typed context scopes, provenance receipts, and portable vaults.",
      url: `${APP_URL}/spec`,
      version: "0.1",
      license: "https://opensource.org/licenses/MIT",
      author: { "@id": `${APP_URL}/#organization` },
      publisher: { "@id": `${APP_URL}/#organization` },
      isPartOf: { "@id": `${APP_URL}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
        { "@type": "ListItem", position: 2, name: "PROTEXT/0.1 Specification", item: `${APP_URL}/spec` },
      ],
    },
  ],
};

function enhanceSpecHtml(rawHtml: string): string {
  // Mark the <200-char opening protocol summary paragraph as .lede and wrap tables for mobile zero-overflow scroll.
  let pCount = 0;
  const withLede = rawHtml.replace(/<p>/g, (match) => {
    pCount += 1;
    return pCount === 2 ? '<p class="lede">' : match;
  });
  return withLede.replace(/<table>([\s\S]*?)<\/table>/g, '<div class="table-wrap"><table>$1</table></div>');
}

export default async function Spec() {
  const md = await readFile(path.join(process.cwd(), "SPEC.md"), "utf8");
  const html = enhanceSpecHtml(await marked.parse(md, { gfm: true }));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SPEC_JSON_LD) }}
      />
      <StaticNav />
      <main className="wrap">
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", marginTop: "1rem" }} className="small">
          <a href="https://github.com/FlicLabs/protext/blob/main/SPEC.md">SPEC.md on GitHub</a>
          <a href="/.well-known/openid-configuration">openid-configuration</a>
          <a href="/.well-known/protext.json">protext.json</a>
          <a href="/.well-known/jwks.json">jwks.json</a>
          <a href="/llms-full.txt">llms-full.txt</a>
          <Link href="/guides">Developer guides</Link>
          <Link href="/lang">10 languages</Link>
        </div>
        <article className="spec" dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <StaticFooter />
    </>
  );
}

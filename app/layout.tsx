import type { Metadata } from "next";
import Script from "next/script";
import "./published-fonts.css";
import "./globals.css";
import { APP_URL } from "@/lib/domain";
import { VitalAnalytics } from "@/components/VitalAnalytics";

const sans = { variable: "__variable_f367f3" };
const mono = { variable: "__variable_747d7b" };

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: "Protext — Sign In With Portable AI Memory & Open OIDC Vault", template: "%s · Protext" },
  description: "Carry portable AI memory, identity, work & links across apps with Protext (PROTEXT/0.1). Free MIT OpenID Connect vault with item-level consent & live demo.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  openGraph: { siteName: "Protext", type: "website", images: ["/og.png"], 
  videos: [{"url":"https://protext.org/assets/home-motion-20261024.mp4","width":1200,"height":630,"type":"video/mp4"}],
},
  twitter: { card: "summary_large_image" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      name: "Protext",
      alternateName: "PROTEXT/0.1",
      url: APP_URL,
      logo: `${APP_URL}/favicon.png`,
      sameAs: ["https://github.com/FlicLabs/protext"],
      description: "Maintainers of the MIT-licensed PROTEXT/0.1 open protocol and reference OpenID Connect context vault at protext.org.",
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      name: "Protext",
      alternateName: "PROTEXT/0.1",
      url: APP_URL,
      description: "Official Protext (PROTEXT/0.1) open protocol and reference provider for signing in with portable, user-owned context over OpenID Connect.",
      publisher: { "@id": `${APP_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${APP_URL}/#software`,
      name: "Protext",
      alternateName: "PROTEXT/0.1",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      url: APP_URL,
      softwareVersion: "0.1",
      isAccessibleForFree: true,
      license: "https://opensource.org/licenses/MIT",
      description: "Open protocol and MIT-licensed reference provider for OpenID Connect sign-in with item-level consented context bundles and verifiable provenance receipts.",
      featureList: [
        "OpenID Connect Core and OAuth 2.1 authorization code flow with PKCE (S256)",
        "Item-level user consent across typed context categories (identity, contact, link, work, interest, memory, pref)",
        "Provenance receipts with source provider and verification URL",
        "RFC 7591 dynamic client registration and RFC 7009 token revocation",
        "RS256 signed context_token verifiable via JWKS",
        "Portable vault export and self-hostable MIT reference provider",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      publisher: { "@id": `${APP_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM Context" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/published/e4af272ccee01ff0-s.p.woff2" crossOrigin="anonymous" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/published/558ca1a6aa3cb55e-s.p.woff2" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        {children}
        <VitalAnalytics />
        <Script
          src="https://rsio-capi.cuelayer.workers.dev/p.js?site=protext.org"
          data-site="protext.org"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

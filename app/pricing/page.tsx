import type { Metadata } from "next";
import Link from "next/link";
import { StaticFooter, StaticNav, safeJsonLd } from "@/components/StaticChrome";
import { ProtextCheckoutButton } from "@/components/ProtextCheckoutButton";
import { PROTEXT_PLANS } from "@/lib/checkout";
import { APP_URL } from "@/lib/domain";

export const dynamic = "force-static";

const PRICING_URL = `${APP_URL}/pricing`;
const PRICING_TITLE = "Protext Pricing — Free MIT Protocol, Hosted Pro & Developer Plans";
const PRICING_DESCRIPTION =
  "Self-host PROTEXT/0.1 free under MIT, or upgrade to Hosted Pro ($9/mo or $79/yr) and Developer & Team ($49/mo) with instant Stripe checkout.";

export const metadata: Metadata = {
  title: { absolute: PRICING_TITLE },
  description: PRICING_DESCRIPTION,
  alternates: { canonical: PRICING_URL },
  openGraph: {
    title: PRICING_TITLE,
    description: PRICING_DESCRIPTION,
    siteName: "Protext",
    type: "website",
    url: PRICING_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: PRICING_TITLE,
    description: PRICING_DESCRIPTION,
  },
};

const PRICING_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PRICING_URL}#webpage`,
      url: PRICING_URL,
      name: PRICING_TITLE,
      description: PRICING_DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${APP_URL}/#website` },
      about: { "@id": `${APP_URL}/#software` },
    },
    {
      "@type": "Product",
      name: "Protext Managed Vault & Developer Plans",
      description:
        "Managed portable AI memory and OpenID Connect context vault built on the MIT-licensed PROTEXT/0.1 open protocol.",
      url: PRICING_URL,
      offers: [
        {
          "@type": "Offer",
          name: "Open Protocol & Core Handle (Free)",
          price: "0",
          priceCurrency: "USD",
          url: `${APP_URL}/claim`,
        },
        ...PROTEXT_PLANS.map((plan) => ({
          "@type": "Offer",
          name: plan.name,
          price: String(plan.priceUsd),
          priceCurrency: "USD",
          url: plan.stripeUrl,
        })),
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
        { "@type": "ListItem", position: 2, name: "Pricing", item: PRICING_URL },
      ],
    },
  ],
};

export default function ProtextPricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(PRICING_JSON_LD) }}
      />
      <StaticNav />
      <main className="wrap" style={{ paddingTop: "2.25rem", paddingBottom: "3.5rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">Protext</Link> / <span>Pricing</span>
        </nav>

        <header style={{ maxWidth: 780, marginBottom: "2rem" }}>
          <div className="eyebrow">Open Protocol · Managed Hosting · Stripe Checkout</div>
          <h1 style={{ fontSize: "clamp(2rem, 4.4vw, 3rem)", marginTop: ".5rem" }}>
            Free open protocol. Simple managed plans.
          </h1>
          <p className="lede" style={{ marginTop: ".75rem" }}>
            The PROTEXT/0.1 specification and reference OIDC server are MIT-licensed and free to
            self-host forever. Choose a managed plan below when you want zero-ops cloud hosting on{" "}
            <code>protext.org</code> or verified Relying-Party app limits for production AI tools.
          </p>
        </header>

        <section
          aria-label="Paid Plans"
          className="grid3"
          style={{ alignItems: "stretch", marginBottom: "1.75rem" }}
        >
          {PROTEXT_PLANS.map((plan) => (
            <div
              key={plan.id}
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1.1rem",
                borderColor: plan.badge ? "var(--accent)" : "var(--line)",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: ".5rem",
                    marginBottom: ".5rem",
                  }}
                >
                  <h2 style={{ fontSize: "1.15rem" }}>{plan.name}</h2>
                  {plan.badge ? (
                    <span
                      className="pill"
                      style={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        fontWeight: 700,
                      }}
                    >
                      {plan.badge}
                    </span>
                  ) : null}
                </div>

                <div style={{ display: "flex", alignItems: "baseline", gap: ".35rem" }}>
                  <span style={{ fontSize: "2.25rem", fontWeight: 700, letterSpacing: "-.03em" }}>
                    {plan.priceDisplay}
                  </span>
                  <span className="small muted">{plan.cadence}</span>
                </div>
                {plan.sublabel ? (
                  <p className="small" style={{ color: "var(--accent)", margin: ".25rem 0 0" }}>
                    {plan.sublabel}
                  </p>
                ) : null}

                <p className="small" style={{ color: "var(--ink-2)", marginTop: ".75rem" }}>
                  {plan.summary}
                </p>

                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: "1rem 0 0",
                    display: "grid",
                    gap: ".45rem",
                    fontSize: ".88rem",
                    color: "var(--ink-2)",
                  }}
                >
                  {plan.features.map((feat) => (
                    <li key={feat} style={{ display: "flex", gap: ".5rem", alignItems: "start" }}>
                      <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">
                        ✓
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <ProtextCheckoutButton
                  plan={plan}
                  placement="pricing_grid"
                  accent={Boolean(plan.badge)}
                />
                <p className="hint" style={{ marginTop: ".5rem", textAlign: "center" }}>
                  {plan.billingNote}
                </p>
              </div>
            </div>
          ))}
        </section>

        <section className="card soft" aria-label="Free Self-Hosted & Core Handle">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <div style={{ maxWidth: 640 }}>
              <div className="eyebrow">Free Forever · MIT License</div>
              <h2 style={{ fontSize: "1.25rem", marginTop: ".35rem" }}>
                Open Protocol &amp; Core Handle — $0
              </h2>
              <p className="small" style={{ color: "var(--ink-2)", margin: ".4rem 0 0" }}>
                Claim a free <code>@handle</code> on <code>protext.org</code>, test the live OIDC +
                PKCE demo, or self-host the complete MIT reference provider on your own
                infrastructure with full data portability.
              </p>
            </div>
            <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <Link
                href="/claim"
                className="btn ghost"
                data-vital-event="signup_started"
                data-vital-path="/claim"
              >
                Claim free handle
              </Link>
              <Link href="/developers" className="btn ghost">
                Read developer docs
              </Link>
            </div>
          </div>
        </section>
      </main>
      <StaticFooter />
    </>
  );
}

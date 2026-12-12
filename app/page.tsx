import { publicSEO } from "@/lib/public-seo";
import { APP_URL } from "@/lib/domain";
import { PROTEXT_PLANS } from "@/lib/checkout";
import Link from "next/link";
import { ProtextCheckoutButton } from "@/components/ProtextCheckoutButton";
import ProtextComparisonAndAgentSnippet, {
  PROTEXT_COMPARISON_FAQS,
} from "@/components/ProtextComparisonAndFaq";
import { ProtextReleaseUpdatesForm } from "@/components/ProtextInteractiveBlocks";
import { StickyOfferBar } from "@/components/StickyOfferBar";
import { StaticFooter, StaticNav } from "@/components/StaticChrome";

export const dynamic = "force-static";
export const metadata = (() => { const original = publicSEO("/"); return { ...original, openGraph: { ...original.openGraph, videos: [{"url":"https://protext.org/assets/home-motion-20261024.mp4","width":1200,"height":630,"type":"video/mp4"}] } }; })();

const HOME_FAQS = [
  ...PROTEXT_COMPARISON_FAQS,
  {
    question: "What is Protext (PROTEXT/0.1)?",
    answer:
      "Protext is an open, MIT-licensed protocol and reference OpenID Connect provider at protext.org for signing into applications with portable, user-owned context—such as identity, work, social links, preferences, and AI memory—released item by item with verifiable provenance.",
  },
  {
    question: "How does Protext work with existing OpenID Connect (OIDC) libraries?",
    answer:
      "Protext is a standard profile of OpenID Connect Core and OAuth 2.1 using the authorization code flow with PKCE (S256). Any standard OIDC relying party can point at https://protext.org/.well-known/openid-configuration to receive a standard ID token and userinfo claims, while Protext-aware apps also receive the consented context bundle.",
  },
  {
    question: "How does item-level consent work in Protext?",
    answer:
      "Applications request category scopes such as context:identity, context:work, context:link, or context:memory. On the consent screen, the person sees every matching item with its value and source provider and checks or unchecks individual items; memory.* items default to unchecked and nothing is shared by default.",
  },
  {
    question: "What is a provenance receipt in a Protext context bundle?",
    answer:
      "Every context item carries a source object containing source.provider, source.imported_at, and optional public source.url and one-line source.evidence. Underlying private transcripts, chats, or files are never placed inside the context bundle.",
  },
  {
    question: "Can developers register an app without creating an account first?",
    answer:
      "Yes. Protext supports RFC 7591 dynamic client registration at POST https://protext.org/oidc/register for immediate PKCE public clients, as well as a browser SDK (/sdk.js) and standard server-side OIDC endpoints with RS256 tokens verified via /.well-known/jwks.json.",
  },
  {
    question: "Can I export my vault or self-host a Protext provider?",
    answer:
      "Yes. Full vault export is required by the PROTEXT/0.1 specification (§6.4), grants can be revoked at any time via /me/apps or RFC 7009 revocation, and the reference implementation and specification are open-source under the MIT license on GitHub.",
  },
];

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${APP_URL}/#webpage`,
      url: APP_URL,
      name: "Protext — Portable AI Memory & Open OIDC Sign-In Vault (MIT)",
      description:
        "Carry portable AI memory, identity, work & links across apps with Protext (PROTEXT/0.1). Free MIT OpenID Connect vault with item-level consent & live demo.",
      isPartOf: { "@id": `${APP_URL}/#website` },
      about: { "@id": `${APP_URL}/#software` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Protext", item: APP_URL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: HOME_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

const SAMPLE = `{
  "protext": "0.1",
  "sub": "u_9f3k…",
  "handle": "jack",
  "items": [
    { "kind": "identity.name", "value": "Jackson Jesionowski",
      "source": { "provider": "teammeet.io", "url": "https://teammeet.io/jack" } },
    { "kind": "work.looking-for", "value": "a CEO to take SyncedIn and run it",
      "source": { "provider": "teammeet.io",
                  "evidence": "published profile item, attributed to the speaker's own microphone" } },
    { "kind": "link.social", "value": { "url": "https://america.co/jack", "label": "America.co" },
      "source": { "provider": "america.co" } },
    { "kind": "memory.note", "value": "Prefers a single HTML file over a zip.",
      "source": { "provider": "claude" } }
  ],
  "personhood": []
}`;

export default async function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <StaticNav />
      <main className="wrap">
        <section style={{ padding: "4rem 0 3rem", maxWidth: 780 }}>
          <div className="eyebrow">An open protocol · PROTEXT/0.1 · OpenID Connect + OAuth 2.1 PKCE</div>
          <h1 style={{ marginTop: ".8rem" }}>Sign in with Protext.</h1>
          <p className="lede" style={{ marginTop: "1rem" }}>
            <strong>What is Protext?</strong> Protext (<code>PROTEXT/0.1</code>) is the free, MIT-licensed OpenID Connect vault that carries your portable AI memory, identity, work profile, and links across apps. Your context lives in a vault you own; every app receives only the items you tick, with a verifiable source receipt for each one.
          </p>
          <div
            aria-label="Protext verified quick facts"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: ".5rem 1rem",
              marginTop: "1rem",
              padding: ".65rem .9rem",
              borderRadius: "10px",
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              fontSize: ".86rem",
            }}
          >
            <span><strong>Free MIT</strong> self-hostable OIDC + PKCE</span>
            <span className="muted" aria-hidden="true">·</span>
            <span><strong>Item-level consent</strong> + source receipts</span>
            <span className="muted" aria-hidden="true">·</span>
            <Link href="/demo" data-vital-event="tool_used" data-vital-path="/demo" style={{ fontWeight: 600 }}>Try live demo →</Link>
            <span className="muted" aria-hidden="true">·</span>
            <Link href="/pricing" data-vital-event="offer_clicked" data-vital-path="/pricing" style={{ fontWeight: 600 }}>Managed cloud ($9/mo) →</Link>
            <span className="muted" aria-hidden="true">·</span>
            <Link href="/lead" data-vital-event="operator_applied" data-vital-path="/lead" style={{ fontWeight: 600 }}>Lead Protext →</Link>
          </div>
          <form action="/claim" method="get" style={{ display: "flex", gap: ".5rem", marginTop: "1.6rem", maxWidth: 480, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: ".4rem", flex: 1, minWidth: 240 }}>
              <span className="mono muted">protext.org/</span>
              <input type="text" name="handle" placeholder="you" autoCapitalize="none" spellCheck={false} aria-label="handle" />
            </div>
            <button className="btn accent" type="submit" data-vital-event="signup_started" data-vital-path="/claim">Claim your handle</button>
          </form>
          <div
            className="card"
            aria-label="Managed Pro and Team upgrade options"
            style={{
              marginTop: "1.15rem",
              padding: ".95rem 1.05rem",
              background: "var(--bg-2)",
              borderColor: "var(--line)",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: ".45rem 1rem",
              }}
            >
              <span className="eyebrow" style={{ color: "var(--ink-2)" }}>
                Managed Hosting · Instant Stripe Checkout
              </span>
              <Link
                href="/pricing"
                className="small"
                style={{ fontWeight: 600 }}
                data-vital-event="offer_clicked"
                data-vital-path="/pricing"
              >
                Compare all plans →
              </Link>
            </div>
            <p className="small muted" style={{ margin: ".35rem 0 .7rem" }}>
              Self-host PROTEXT/0.1 free under MIT, or skip ops with a managed cloud vault on{" "}
              <code>protext.org</code>:
            </p>
            <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
              {PROTEXT_PLANS.map((plan) => (
                <ProtextCheckoutButton
                  key={plan.id}
                  plan={plan}
                  placement="home_hero_strip"
                  accent={Boolean(plan.badge)}
                  compact
                  fullWidth={false}
                />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: "1rem", marginTop: ".9rem", flexWrap: "wrap" }} className="small">
            <Link href="/demo" data-vital-event="tool_used" data-vital-path="/demo">See it fill a form →</Link>
            <Link href="/developers" data-vital-event="offer_clicked" data-vital-path="/developers">Developer quickstart →</Link>
            <Link href="/guides">Implementation guides →</Link>
            <Link href="/lang">10 languages →</Link>
            <Link href="/spec" data-vital-event="offer_clicked" data-vital-path="/spec">Read PROTEXT/0.1 spec →</Link>
            <a href="https://github.com/FlicLabs/protext" data-vital-event="offer_clicked" data-vital-path="/github">Source, MIT →</a>
          </div>
        </section>

        <section className="card soft" aria-label="Protext quick summary" style={{ marginBottom: "1.5rem" }}>
          <div className="eyebrow">Direct answer · What is Protext (PROTEXT/0.1)?</div>
          <p style={{ margin: ".5rem 0 .45rem", color: "var(--ink)" }}>
            <b>Protext</b> is a free, MIT-licensed <b>OpenID Connect (OIDC) sign-in protocol and portable personal AI memory vault</b> hosted at <code>protext.org</code> (and self-hostable anywhere).
          </p>
          <p className="small muted" style={{ margin: "0 0 .55rem" }}>
            Standard OIDC libraries sign users in via <code>/.well-known/openid-configuration</code> using OAuth 2.1 PKCE (<code>S256</code>) and RFC 7591 dynamic registration. Protext-aware apps additionally request typed category scopes (<code>context:identity</code>, <code>context:contact</code>, <code>context:link</code>, <code>context:work</code>, <code>context:interest</code>, <code>context:memory</code>, <code>context:pref</code>) and receive an inline or RS256-signed context bundle containing only the items the person approved.
          </p>
          <ul className="small muted" style={{ margin: 0, paddingLeft: "1.15rem", display: "grid", gap: ".2rem" }}>
            <li><b style={{ color: "var(--ink)" }}>Pricing &amp; license:</b> Free to use and self-host under the MIT license (no token, no lock-in), with optional Hosted Pro ($9/mo or $79/yr) and Developer &amp; Team ($49/mo) managed plans.</li>
            <li><b style={{ color: "var(--ink)" }}>Consent unit:</b> Item-by-item checkboxes with provenance receipts (<code>source.provider</code> + public URL).</li>
            <li><b style={{ color: "var(--ink)" }}>Zero-setup registration:</b> <code>POST /oidc/register</code> (RFC 7591) or drop-in <code>/sdk.js</code> browser script.</li>
          </ul>
        </section>

        <section className="grid3" style={{ marginTop: "1rem" }}>
          <div className="card"><div className="eyebrow">1 · Collect</div><h3 style={{ marginTop: ".4rem" }}>Pull your context in</h3><p className="small muted">From TeamMeet (what you said you&apos;re building, on your own mic), your America.co page, the memory your AI already keeps about you, or by typing it. Every item keeps its source.</p></div>
          <div className="card"><div className="eyebrow">2 · Consent</div><h3 style={{ marginTop: ".4rem" }}>Tick, don&apos;t trust</h3><p className="small muted">An app asks for categories. You see each item that would go and untick any of it. The unit of consent is the sentence, not the account.</p></div>
          <div className="card"><div className="eyebrow">3 · Carry</div><h3 style={{ marginTop: ".4rem" }}>It works for you</h3><p className="small muted">Forms fill themselves. Profiles are drafted before you arrive. Update your context once and every app you allowed can fetch the new version. Revoke any of them in one click.</p></div>
        </section>

        <section id="pricing" aria-labelledby="home-pricing-heading" style={{ marginTop: "3rem" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: ".75rem 1rem",
              marginBottom: "1.1rem",
            }}
          >
            <div style={{ maxWidth: 720 }}>
              <div className="eyebrow">Open Protocol · Managed Hosting · Stripe Checkout</div>
              <h2 id="home-pricing-heading" style={{ marginTop: ".45rem" }}>
                Free open protocol. Simple managed plans.
              </h2>
              <p className="small muted" style={{ margin: ".45rem 0 0" }}>
                The PROTEXT/0.1 specification and reference OIDC server are MIT-licensed and free to
                self-host forever. Choose a managed plan below when you want zero-ops cloud hosting on{" "}
                <code>protext.org</code> or verified Relying-Party app limits for production AI tools.
              </p>
            </div>
            <Link
              href="/pricing"
              className="btn ghost sm"
              data-vital-event="offer_clicked"
              data-vital-path="/pricing"
            >
              Full plan details →
            </Link>
          </div>

          <div className="grid3" style={{ alignItems: "stretch" }}>
            {PROTEXT_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1rem",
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
                      marginBottom: ".45rem",
                    }}
                  >
                    <h3 style={{ fontSize: "1.08rem" }}>{plan.name}</h3>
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
                    <span style={{ fontSize: "2rem", fontWeight: 700, letterSpacing: "-.03em" }}>
                      {plan.priceDisplay}
                    </span>
                    <span className="small muted">{plan.cadence}</span>
                  </div>
                  {plan.sublabel ? (
                    <p className="small" style={{ color: "var(--accent)", margin: ".2rem 0 0" }}>
                      {plan.sublabel}
                    </p>
                  ) : null}

                  <p className="small" style={{ color: "var(--ink-2)", marginTop: ".65rem" }}>
                    {plan.summary}
                  </p>

                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: ".85rem 0 0",
                      display: "grid",
                      gap: ".4rem",
                      fontSize: ".84rem",
                      color: "var(--ink-2)",
                    }}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} style={{ display: "flex", gap: ".45rem", alignItems: "start" }}>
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
                    placement="home_pricing_band"
                    accent={Boolean(plan.badge)}
                  />
                  <p className="hint" style={{ marginTop: ".45rem", textAlign: "center" }}>
                    {plan.billingNote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <ProtextComparisonAndAgentSnippet />

        <section className="grid2" style={{ marginTop: "3rem", alignItems: "start" }}>
          <div>
            <div className="eyebrow">What an app receives</div>
            <h2 style={{ marginTop: ".5rem" }}>A bundle, not a blob.</h2>
            <p className="muted" style={{ marginTop: ".8rem" }}>Standard OpenID Connect on the outside — any OIDC library signs in with Protext today and gets a name and email. Protext-aware apps also get <code>context</code>: typed items with provenance. The quote never travels; the claim does, with a pointer to where it can be checked.</p>
            <p className="muted"><b>Personhood</b> is a slot on the bundle, reserved now and pluggable later — World ID, Human Passport, an EU wallet — so a proof of being a person rides with your context instead of being one more login.</p>
            <div style={{ marginTop: "1rem", display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <Link href="/developers" className="btn" data-vital-event="offer_clicked" data-vital-path="/developers">Add the button to your app</Link>
              <Link href="/spec" className="btn ghost" data-vital-event="offer_clicked" data-vital-path="/spec">Specification</Link>
            </div>
          </div>
          <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: ".74rem" }}>{SAMPLE}</pre>
        </section>

        <section style={{ marginTop: "3.5rem", maxWidth: 780 }}>
          <div className="eyebrow">Principles</div>
          <h2 style={{ marginTop: ".5rem" }}>What the protocol promises</h2>
          <div style={{ display: "grid", gap: ".9rem", marginTop: "1rem" }} className="muted">
            <p><b style={{ color: "var(--ink)" }}>You own it.</b> The vault is yours; export is a promise, not a feature request. Run your own provider — the discovery document tells apps where you live.</p>
            <p><b style={{ color: "var(--ink)" }}>Nothing leaves by default.</b> Every item starts private. Consent is item-level and revocable; every read is logged where you can see it.</p>
            <p><b style={{ color: "var(--ink)" }}>Provenance, not transcripts.</b> Items carry <code>source.provider</code> and a URL a verifier can visit. The underlying conversation, meeting or chat is never part of the bundle.</p>
            <p><b style={{ color: "var(--ink)" }}>Standards, not a new silo.</b> OpenID Connect, OAuth 2.1 with PKCE, RFC 7591 registration, JWKS. If it speaks &ldquo;Sign in with Google&rdquo;, it speaks Protext.</p>
            <p><b style={{ color: "var(--ink)" }}>Open.</b> MIT-licensed reference implementation, open spec, no token, no chain.</p>
          </div>
        </section>

        <section id="faq" style={{ marginTop: "3.5rem", maxWidth: 780 }}>
          <div className="eyebrow">FAQ</div>
          <h2 style={{ marginTop: ".5rem" }}>Frequently asked questions</h2>
          <div style={{ display: "grid", gap: ".75rem", marginTop: "1.2rem" }}>
            {HOME_FAQS.map((item) => (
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

        <ProtextReleaseUpdatesForm />
      </main>
      <StaticFooter />
      <StickyOfferBar />
    </>
  );
}

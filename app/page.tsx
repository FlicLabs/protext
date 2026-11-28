import Link from "next/link";
import { Footer, Nav } from "@/components/Chrome";
import ProtextComparisonAndFaq, { PROTEXT_FAQS } from "@/components/ProtextComparisonAndFaq";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const homeFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PROTEXT_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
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
  const user = await getUser();
  return (
    <>
      <Nav />
      <main className="wrap">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homeFaqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <section style={{ padding: "4rem 0 3rem", maxWidth: 780 }}>
          <div className="eyebrow">An open protocol · PROTEXT/0.1</div>
          <h1 style={{ marginTop: ".8rem" }}>Sign in with Protext.</h1>
          <p className="lede" style={{ marginTop: "1rem" }}>
            Every app starts you from zero: who are you, what do you do, what are you looking for. Protext is the sign-in that carries the answers.
            Your context lives in a vault you own; an app gets exactly the items you tick, with a receipt for where each one came from.
          </p>
          <form action="/claim" method="get" style={{ display: "flex", gap: ".5rem", marginTop: "1.6rem", maxWidth: 480, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: ".4rem", flex: 1, minWidth: 240 }}>
              <span className="mono muted">protext.org/</span>
              <input type="text" name="handle" placeholder="you" autoCapitalize="none" spellCheck={false} aria-label="handle" />
            </div>
            <button className="btn accent" type="submit">{user ? "Claim another" : "Claim your handle"}</button>
          </form>
          <div style={{ display: "flex", gap: "1rem", marginTop: ".9rem", flexWrap: "wrap" }} className="small">
            <Link href="/demo">See it fill a form →</Link>
            <Link href="/spec">Read the spec →</Link>
            <a href="https://github.com/FlicLabs/protext">Source, MIT →</a>
          </div>
        </section>

        <section className="grid3" style={{ marginTop: "1rem" }}>
          <div className="card"><div className="eyebrow">1 · Collect</div><h3 style={{ marginTop: ".4rem" }}>Pull your context in</h3><p className="small muted">From TeamMeet (what you said you're building, on your own mic), your America.co page, the memory your AI already keeps about you, or by typing it. Every item keeps its source.</p></div>
          <div className="card"><div className="eyebrow">2 · Consent</div><h3 style={{ marginTop: ".4rem" }}>Tick, don't trust</h3><p className="small muted">An app asks for categories. You see each item that would go and untick any of it. The unit of consent is the sentence, not the account.</p></div>
          <div className="card"><div className="eyebrow">3 · Carry</div><h3 style={{ marginTop: ".4rem" }}>It works for you</h3><p className="small muted">Forms fill themselves. Profiles are drafted before you arrive. Update your context once and every app you allowed can fetch the new version. Revoke any of them in one click.</p></div>
        </section>

        <ProtextComparisonAndFaq />

        <section className="grid2" style={{ marginTop: "3rem", alignItems: "start" }}>
          <div>
            <div className="eyebrow">What an app receives</div>
            <h2 style={{ marginTop: ".5rem" }}>A bundle, not a blob.</h2>
            <p className="muted" style={{ marginTop: ".8rem" }}>Standard OpenID Connect on the outside — any OIDC library signs in with Protext today and gets a name and email. Protext-aware apps also get <code>context</code>: typed items with provenance. The quote never travels; the claim does, with a pointer to where it can be checked.</p>
            <p className="muted"><b>Personhood</b> is a slot on the bundle, reserved now and pluggable later — World ID, Human Passport, an EU wallet — so a proof of being a person rides with your context instead of being one more login.</p>
            <div style={{ marginTop: "1rem", display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <Link href="/developers" className="btn">Add the button to your app</Link>
              <Link href="/spec" className="btn ghost">Specification</Link>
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
            <p><b style={{ color: "var(--ink)" }}>Standards, not a new silo.</b> OpenID Connect, OAuth 2.1 with PKCE, RFC 7591 registration, JWKS. If it speaks "Sign in with Google", it speaks Protext.</p>
            <p><b style={{ color: "var(--ink)" }}>Open.</b> MIT-licensed reference implementation, open spec, no token, no chain.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

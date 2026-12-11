import Link from "next/link";

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function StaticNav() {
  return (
    <div className="wrap">
      <nav className="nav" aria-label="Primary">
        <Link href="/" className="wordmark"><i /> PROTEXT</Link>
        <div className="links">
          <Link href="/spec" data-vital-event="offer_clicked" data-vital-path="/spec">Spec</Link>
          <Link href="/developers" data-vital-event="offer_clicked" data-vital-path="/developers">Developers</Link>
          <Link href="/pricing" data-vital-event="offer_clicked" data-vital-path="/pricing">Pricing</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/lang">Languages</Link>
          <Link href="/demo" data-vital-event="tool_used" data-vital-path="/demo">Try it</Link>
          <Link href="/login" data-vital-event="signup_started" data-vital-path="/login">Log in</Link>
          <Link href="/claim" className="btn sm" data-vital-event="signup_started" data-vital-path="/claim">Claim your handle</Link>
        </div>
      </nav>
    </div>
  );
}

export function StaticFooter() {
  return (
    <div className="wrap">
      <footer className="footer">
        <span className="wordmark" style={{ color: "var(--ink)" }}><i /> PROTEXT/0.1</span>
        <Link href="/spec" data-vital-event="offer_clicked" data-vital-path="/spec">Specification</Link>
        <Link href="/developers" data-vital-event="offer_clicked" data-vital-path="/developers">Developers</Link>
        <Link href="/pricing" data-vital-event="offer_clicked" data-vital-path="/pricing">Pricing</Link>
        <Link href="/guides">Guides</Link>
        <Link href="/lang">Languages</Link>
        <Link href="/lead" data-vital-event="offer_clicked" data-vital-path="/lead">Lead Protext</Link>
        <a href="/.well-known/openid-configuration">OpenID discovery</a>
        <a href="/.well-known/protext.json">protext.json</a>
        <a href="https://github.com/FlicLabs/protext" data-vital-event="offer_clicked" data-vital-path="/github">Source (MIT)</a>
        <span>Your data. Working for you.</span>
      </footer>
    </div>
  );
}

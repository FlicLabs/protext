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
          <Link href="/spec">Spec</Link>
          <Link href="/developers">Developers</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/lang">Languages</Link>
          <Link href="/demo">Try it</Link>
          <Link href="/login">Log in</Link>
          <Link href="/claim" className="btn sm">Claim your handle</Link>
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
        <Link href="/spec">Specification</Link>
        <Link href="/developers">Developers</Link>
        <Link href="/guides">Guides</Link>
        <Link href="/lang">Languages</Link>
        <a href="/.well-known/openid-configuration">OpenID discovery</a>
        <a href="/.well-known/protext.json">protext.json</a>
        <a href="https://github.com/FlicLabs/protext">Source (MIT)</a>
        <span>Your data. Working for you.</span>
      </footer>
    </div>
  );
}

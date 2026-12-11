import Link from "next/link";
import { getUser } from "@/lib/auth";

export async function Nav() {
  const user = await getUser();
  return (
    <div className="wrap">
      <nav className="nav">
        <Link href="/" className="wordmark"><i /> PROTEXT</Link>
        <div className="links">
          <Link href="/spec">Spec</Link>
          <Link href="/developers">Developers</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/demo">Try it</Link>
          {user ? (
            <>
              <Link href="/me">Your context</Link>
              <Link href="/me/apps">Apps</Link>
              <Link href={`/${user.handle}`} className="mono small">@{user.handle}</Link>
              <a href="/logout" className="btn ghost sm">Log out</a>
            </>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/claim" className="btn sm">Claim your handle</Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}

export function Footer() {
  return (
    <div className="wrap">
      <footer className="footer">
        <span className="wordmark" style={{ color: "var(--ink)" }}><i /> PROTEXT/0.1</span>
        <Link href="/spec">Specification</Link>
        <Link href="/pricing">Pricing</Link>
        <a href="/.well-known/openid-configuration">OpenID discovery</a>
        <a href="/.well-known/protext.json">protext.json</a>
        <a href="https://github.com/FlicLabs/protext">Source (MIT)</a>
        <span>Your data. Working for you.</span>
      </footer>
    </div>
  );
}

export function ProtextButton({ href = "#", label = "Sign in with Protext" }: { href?: string; label?: string }) {
  return <a className="protext-btn" href={href}><i /> {label}</a>;
}

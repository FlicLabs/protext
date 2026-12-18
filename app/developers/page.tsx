import { publicSEO } from "@/lib/public-seo";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Nav } from "@/components/Chrome";
import { StaticFooter } from "@/components/StaticChrome";
import { RegisterClientForm } from "@/components/Forms";
import { DeveloperQuickstart } from "@/components/DeveloperQuickstart";
import { getUser } from "@/lib/auth";
import { ISSUER } from "@/lib/domain";
import { deleteClient } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = publicSEO("/developers");

export default async function Developers() {
  const user = await getUser();
  const mine = user ? await db.select().from(schema.clients).where(eq(schema.clients.ownerUserId, user.id)) : [];
  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "1.5rem 1.25rem 0" }}>
        <div className="eyebrow">Developers</div>
        <h1 style={{ fontSize: "2.2rem", marginTop: ".3rem" }}>Add “Sign in with Protext”.</h1>
        <p className="lede" style={{ marginTop: ".6rem" }}>
          Protext is standard OpenID Connect + OAuth 2.1 PKCE. Point any OIDC client at <code>{ISSUER}</code>—or drop in <code>/sdk.js</code>—to sign users in with consented context bundles.
        </p>
        <div className="small muted" style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: ".6rem" }}>
          <Link href="/guides">Implementation guides →</Link>
          <Link href="/spec">PROTEXT/0.1 spec →</Link>
          <a href="/llms-full.txt">llms-full.txt →</a>
          <Link href="/lang">10 languages →</Link>
        </div>

        <div className="grid2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
          <DeveloperQuickstart issuer={ISSUER} />
          <div style={{ display: "grid", gap: "1rem", minWidth: 0 }}>
            <div className="card">
              <div className="eyebrow" style={{ marginBottom: ".6rem" }}>Register an app</div>
              {user ? <RegisterClientForm /> : <p className="small muted" style={{ margin: 0 }}><Link href="/login?next=/developers" data-vital-event="signup_started" data-vital-path="/login">Log in</Link> or <Link href="/claim" data-vital-event="signup_started" data-vital-path="/claim">claim a handle</Link> to register apps under your account — or use the RFC 7591 curl on the left.</p>}
            </div>
            {mine.length > 0 && (
              <div className="card">
                <div className="eyebrow" style={{ marginBottom: ".4rem" }}>Your apps</div>
                {mine.map((c) => (
                  <div key={c.id} className="item" style={{ gridTemplateColumns: "1fr auto" }}>
                    <div style={{ minWidth: 0, overflowWrap: "anywhere" }}><b>{c.name}</b> <span className="mono small muted">{c.id}</span><div className="small muted">{c.secretHash ? "confidential" : "public (PKCE)"} · {c.redirectUris.join(", ")}</div></div>
                    <form action={deleteClient}><input type="hidden" name="id" value={c.id} /><button className="btn ghost sm" type="submit">Delete</button></form>
                  </div>
                ))}
              </div>
            )}
            <div className="card soft small muted">
              <b style={{ color: "var(--ink)" }}>What people see.</b> A consent screen listing every item your scopes unlock, with checkboxes (<code>memory.*</code> defaults unchecked). Ask for the narrowest scopes you can, and say on your own page why you want each. <Link href="/spec">Spec §6.1</Link>.
            </div>
          </div>
        </div>
      </main>
      <StaticFooter />
    </>
  );
}

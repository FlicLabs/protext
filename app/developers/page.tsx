import { publicSEO } from "@/lib/public-seo";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Nav } from "@/components/Chrome";
import { StaticFooter } from "@/components/StaticChrome";
import { RegisterClientForm } from "@/components/Forms";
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
        <p className="muted" style={{ maxWidth: 640 }}>Protext is OpenID Connect. If your stack already has a “Sign in with Google” integration, point it at <code>{ISSUER}</code> and it works. The extra you get is <code>context</code>. Read step-by-step <Link href="/guides">implementation guides</Link> or browse <Link href="/lang">10 languages</Link>.</p>

        <div className="grid2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="card">
              <div className="eyebrow">1 · Browser — two tags</div>
              <pre style={{ marginTop: ".6rem" }}>{`<script src="${ISSUER}/sdk.js"
  data-client-id="px_…"
  data-scope="openid profile email context:work"></script>

<button data-protext-signin></button>
<input name="name"  data-protext="identity.name">
<input name="email" data-protext="contact.email">
<textarea data-protext="work.building"></textarea>

<script>
document.addEventListener("protext:signed-in", e => {
  // e.detail = { id_token, access_token, context, … }
  console.log(e.detail.context.items);
});
</script>`}</pre>
              <p className="small muted" style={{ marginBottom: 0 }}>Public client with PKCE; no secret in the browser. The redirect URI is the page itself unless you set <code>data-redirect-uri</code>.</p>
            </div>
            <div className="card">
              <div className="eyebrow">2 · Server — any OIDC library</div>
              <pre style={{ marginTop: ".6rem" }}>{`issuer:        ${ISSUER}
discovery:     ${ISSUER}/.well-known/openid-configuration
scopes:        openid profile email offline_access
               context:identity context:contact context:link
               context:work context:interest context:memory context:pref
token response adds:  context (bundle), context_token (RS256 JWS)
later reads:   GET ${ISSUER}/api/v0/context
               Authorization: Bearer <access_token>`}</pre>
              <p className="small muted" style={{ marginBottom: 0 }}>Node example with <code>openid-client</code> is in the repo under <code>examples/</code>. Verify <code>id_token</code> / <code>context_token</code> against <code>/.well-known/jwks.json</code>.</p>
            </div>
            <div className="card">
              <div className="eyebrow">3 · Register without an account (RFC 7591)</div>
              <pre style={{ marginTop: ".6rem" }}>{`curl -X POST ${ISSUER}/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{"client_name":"My app","redirect_uris":["https://myapp.com/cb"]}'
→ { "client_id": "px_…", … }`}</pre>
              <p className="small muted" style={{ marginBottom: 0 }}>Self-registered apps are labelled as such on the consent screen. Register below to attach the app to your account instead.</p>
            </div>
          </div>
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="card">
              <div className="eyebrow" style={{ marginBottom: ".6rem" }}>Register an app</div>
              {user ? <RegisterClientForm /> : <p className="small muted" style={{ margin: 0 }}><Link href="/login?next=/developers" data-vital-event="signup_started" data-vital-path="/login">Log in</Link> or <Link href="/claim" data-vital-event="signup_started" data-vital-path="/claim">claim a handle</Link> to register apps under your account — or use the curl above.</p>}
            </div>
            {mine.length > 0 && (
              <div className="card">
                <div className="eyebrow" style={{ marginBottom: ".4rem" }}>Your apps</div>
                {mine.map((c) => (
                  <div key={c.id} className="item" style={{ gridTemplateColumns: "1fr auto" }}>
                    <div><b>{c.name}</b> <span className="mono small muted">{c.id}</span><div className="small muted">{c.secretHash ? "confidential" : "public (PKCE)"} · {c.redirectUris.join(", ")}</div></div>
                    <form action={deleteClient}><input type="hidden" name="id" value={c.id} /><button className="btn ghost sm" type="submit">Delete</button></form>
                  </div>
                ))}
              </div>
            )}
            <div className="card soft small muted">
              <b style={{ color: "var(--ink)" }}>What people see.</b> A consent screen listing every item your scopes unlock, with checkboxes. Ask for the narrowest scopes you can, and say on your own page why you want each. <Link href="/spec">Spec §6.1</Link>.
            </div>
          </div>
        </div>
      </main>
      <StaticFooter />
    </>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { Footer, Nav } from "@/components/Chrome";
import { getUser } from "@/lib/auth";
import { isSafeHttpUrl, safeHostname } from "@/lib/oidc-protocol";
import { revokeGrant } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Apps" };

export default async function Apps() {
  const user = await getUser();
  if (!user) redirect("/login?next=/me/apps");
  const grants = await db.select({ g: schema.grants, c: schema.clients }).from(schema.grants).innerJoin(schema.clients, eq(schema.clients.id, schema.grants.clientId)).where(eq(schema.grants.userId, user.id)).orderBy(desc(schema.grants.updatedAt));
  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "1.5rem 1.25rem 0", maxWidth: 760 }}>
        <div className="eyebrow">Apps</div>
        <h1 style={{ fontSize: "2rem", marginTop: ".3rem" }}>Who has your context</h1>
        <p className="muted small">Revoking an app deletes its grant and every token minted from it. The next time it asks, you start from a clean consent screen.</p>
        <div style={{ display: "grid", gap: ".8rem", marginTop: "1.2rem" }}>
          {grants.length === 0 && <div className="card">No app has your context yet. <Link href="/demo">Try the demo</Link> to see what a grant looks like.</div>}
          {grants.map(({ g, c }) => (
            <div key={g.id} className="card" style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
              <div>
                <b>{c.name}</b> {c.website && isSafeHttpUrl(c.website) && <a className="small muted" href={c.website} target="_blank" rel="noopener noreferrer">{safeHostname(c.website)}</a>}
                <div className="small muted">{g.itemIds.length} items · scopes <code>{g.scopes.join(" ")}</code> · since {new Date(g.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ display: "flex", gap: ".5rem" }}>
                <Link className="btn ghost sm" href={`/me/apps/${c.id}`}>Edit</Link>
                <form action={revokeGrant}><input type="hidden" name="clientId" value={c.id} /><button className="btn danger sm" type="submit">Revoke</button></form>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

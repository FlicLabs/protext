import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Footer, Nav } from "@/components/Chrome";
import { getUser } from "@/lib/auth";
import { CATEGORIES, categoriesForScopes, categoryOf, display, kindLabel, type Category } from "@/lib/context";
import { updateGrant } from "./actions";

export const dynamic = "force-dynamic";

export default async function EditGrant({ params }: { params: Promise<{ clientId: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/me/apps");
  const { clientId } = await params;
  const [row] = await db.select({ g: schema.grants, c: schema.clients }).from(schema.grants).innerJoin(schema.clients, eq(schema.clients.id, schema.grants.clientId)).where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, clientId))).limit(1);
  if (!row) notFound();
  const cats = categoriesForScopes(row.g.scopes);
  const items = (await db.select().from(schema.items).where(eq(schema.items.userId, user.id)).orderBy(schema.items.kind)).filter((r) => { const c = categoryOf(r.kind); return c && cats.has(c); });
  const on = new Set(row.g.itemIds);
  const byCat = new Map<Category, typeof items>();
  for (const it of items) { const c = categoryOf(it.kind)!; byCat.set(c, [...(byCat.get(c) ?? []), it]); }
  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "1.5rem 1.25rem 0", maxWidth: 680 }}>
        <div className="eyebrow"><Link href="/me/apps">Apps</Link> / {row.c.name}</div>
        <h1 style={{ fontSize: "1.8rem", marginTop: ".3rem" }}>What {row.c.name} can see</h1>
        <p className="muted small">Changes apply to its next read. Items you add later are not shared until you tick them here.</p>
        <form action={updateGrant}>
          <input type="hidden" name="clientId" value={row.c.id} />
          {Array.from(cats).map((c) => (
            <div key={c} className="card" style={{ marginTop: ".8rem", padding: ".9rem 1.1rem" }}>
              <div className="eyebrow" style={{ marginBottom: ".3rem" }}>{CATEGORIES[c].label}</div>
              {(byCat.get(c) ?? []).length === 0 && <div className="small muted">Nothing here.</div>}
              {(byCat.get(c) ?? []).map((it) => (
                <label key={it.id} className="item" style={{ cursor: "pointer" }}>
                  <input type="checkbox" name="item" value={it.id} defaultChecked={on.has(it.id)} className="chk" />
                  <div><div className="kind">{kindLabel(it.kind)}</div><div className="val">{display(it.value)}</div></div><span />
                </label>
              ))}
            </div>
          ))}
          <div style={{ display: "flex", gap: ".6rem", marginTop: "1rem" }}><button className="btn accent" type="submit">Save</button><Link className="btn ghost" href="/me/apps">Back</Link></div>
        </form>
      </main>
      <Footer />
    </>
  );
}

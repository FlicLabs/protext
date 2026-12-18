import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Footer, Nav } from "@/components/Chrome";
import { AddItemForm, ImportForm } from "@/components/Forms";
import { getUser } from "@/lib/auth";
import { CATEGORIES, categoryOf, display, kindLabel, type Category } from "@/lib/context";
import { isSafeHttpUrl } from "@/lib/oidc-protocol";
import { deleteItem, toggleVisibility } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your context" };

export default async function Me({ searchParams }: { searchParams: Promise<{ welcome?: string; added?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login?next=/me");
  const q = await searchParams;
  const rows = await db.select().from(schema.items).where(eq(schema.items.userId, user.id)).orderBy(schema.items.kind, desc(schema.items.updatedAt));
  const log = await db.select({ clientId: schema.accessLog.clientId, what: schema.accessLog.what, n: schema.accessLog.itemCount, at: schema.accessLog.createdAt, name: schema.clients.name })
    .from(schema.accessLog).leftJoin(schema.clients, eq(schema.clients.id, schema.accessLog.clientId))
    .where(eq(schema.accessLog.userId, user.id)).orderBy(desc(schema.accessLog.createdAt)).limit(8);
  const byCat = new Map<Category, typeof rows>();
  for (const r of rows) { const c = categoryOf(r.kind); if (!c) continue; byCat.set(c, [...(byCat.get(c) ?? []), r]); }
  const publicCount = rows.filter((r) => r.visibility === "public").length;

  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "1.5rem 1.25rem 0" }}>
        {q.welcome && <div className="card soft" style={{ marginBottom: "1rem" }}><b>You're in.</b> <span className="muted">This is your vault. Pull in what already exists about you, then try <Link href="/demo">the demo</Link> to watch a form fill itself.</span></div>}
        {q.added && <div className="ok" style={{ marginBottom: "1rem" }}>Saved {q.added} items. They're private until you say otherwise.</div>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: "1rem", flexWrap: "wrap" }}>
          <div><div className="eyebrow">Vault</div><h1 style={{ fontSize: "2rem", marginTop: ".3rem" }}>Your context</h1></div>
          <div className="small muted">{rows.length} items · {publicCount} public · <Link href={`/${user.handle}`}>protext.org/{user.handle}</Link></div>
        </div>

        <div className="grid2" style={{ marginTop: "1.5rem", alignItems: "start", gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)" }}>
          <div style={{ display: "grid", gap: "1rem" }}>
            {rows.length === 0 && <div className="card"><b>Empty vault.</b> <span className="muted">Import from the right, or add an item.</span></div>}
            {(Object.keys(CATEGORIES) as Category[]).filter((c) => byCat.has(c)).map((c) => (
              <div key={c} className="card" style={{ padding: ".6rem 1.1rem" }}>
                <div className="eyebrow" style={{ padding: ".4rem 0" }}>{CATEGORIES[c].label} <span className="muted" style={{ textTransform: "none", letterSpacing: 0 }}>· scope <code>context:{c}</code></span></div>
                {byCat.get(c)!.map((it) => (
                  <div key={it.id} className="item">
                    <form action={toggleVisibility}><input type="hidden" name="id" value={it.id} /><button type="submit" className={`pill ${it.visibility === "public" ? "pub" : ""}`} title="Toggle public/private" style={{ cursor: "pointer", marginTop: ".2rem" }}>{it.visibility}</button></form>
                    <div>
                      <div className="kind">{kindLabel(it.kind)}{it.label && it.kind !== "link.social" ? ` · ${it.label}` : ""}</div>
                      <div className="val">{display(it.value)}</div>
                      <div className="src">from {it.source.url && isSafeHttpUrl(it.source.url) ? <a href={it.source.url} target="_blank" rel="noopener noreferrer">{it.source.provider}</a> : it.source.provider} · {new Date(it.updatedAt).toLocaleDateString()}{it.source.evidence ? ` · ${it.source.evidence}` : ""}</div>
                    </div>
                    <form action={deleteItem}><input type="hidden" name="id" value={it.id} /><button type="submit" className="btn ghost sm" aria-label="Delete">×</button></form>
                  </div>
                ))}
              </div>
            ))}
            {log.length > 0 && (
              <div className="card soft">
                <div className="eyebrow">Recent reads</div>
                <div className="small muted" style={{ marginTop: ".4rem" }}>Every time context leaves the vault it is written down here.</div>
                {log.map((l, i) => <div key={i} className="small" style={{ marginTop: ".35rem" }}><b>{l.name ?? l.clientId}</b> read {l.n} items via <code>{l.what}</code> · {new Date(l.at).toLocaleString()}</div>)}
                <Link href="/me/apps" className="small" style={{ display: "inline-block", marginTop: ".5rem" }}>Manage apps →</Link>
              </div>
            )}
          </div>
          <div style={{ display: "grid", gap: "1rem" }}>
            <div className="card"><div className="eyebrow" style={{ marginBottom: ".6rem" }}>Import</div><ImportForm /></div>
            <div className="card"><div className="eyebrow" style={{ marginBottom: ".6rem" }}>Add by hand</div><AddItemForm /></div>
            <div className="card soft small muted">
              <b style={{ color: "var(--ink)" }}>Export</b> — your vault as JSON, any time: <a href="/api/v0/export">/api/v0/export</a>. Portability is a promise.
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

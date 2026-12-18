import type { Metadata } from "next";
import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Footer, Nav } from "@/components/Chrome";
import { CATEGORIES, categoryOf, display, kindLabel, type Category } from "@/lib/context";
import { HANDLE_RE } from "@/lib/handles";
import { ISSUER } from "@/lib/domain";
import { isSafeHttpUrl } from "@/lib/oidc-protocol";

export const dynamic = "force-dynamic";

async function load(handle: string) {
  if (!HANDLE_RE.test(handle)) return null;
  const [user] = await db.select().from(schema.users).where(eq(schema.users.handle, handle)).limit(1);
  if (!user) return null;
  const items = await db.select().from(schema.items).where(and(eq(schema.items.userId, user.id), eq(schema.items.visibility, "public"))).orderBy(schema.items.kind);
  return { user, items };
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const d = await load(handle.toLowerCase());
  const name = d?.items.find((i) => i.kind === "identity.name")?.value as string | undefined;
  const title = d ? `${name ?? "@" + handle}` : "Unclaimed";
  const description = d ? `${name ?? "@" + handle} on Protext — context they chose to make public.` : `protext.org/${handle} is unclaimed.`;
  const url = `${ISSUER}/${handle.toLowerCase()}`;
  const image = { url: "/og.png", width: 1200, height: 630, alt: "Protext — context you choose to make public" };
  return { title, description, alternates: { canonical: url }, robots: !d || d.items.length === 0 ? { index: false, follow: true } : undefined,
    openGraph: { title: `${title} · Protext`, description, url, siteName: "Protext", type: "profile", images: [image] },
    twitter: { card: "summary_large_image", title: `${title} · Protext`, description, images: [image] } };
}

export default async function Handle({ params }: { params: Promise<{ handle: string }> }) {
  const { handle: raw } = await params;
  const handle = raw.toLowerCase();
  const d = await load(handle);
  if (!d) {
    return (<><Nav /><main className="wrap" style={{ padding: "4rem 1.25rem", maxWidth: 560 }}><div className="eyebrow">Unclaimed</div><h1 style={{ fontSize: "2.2rem", marginTop: ".5rem" }}>protext.org/{handle}</h1><p className="muted">Nobody has claimed this handle. {HANDLE_RE.test(handle) ? <Link href={`/claim?handle=${handle}`} className="btn accent sm" style={{ marginLeft: ".4rem" }}>Claim it</Link> : "It isn't a valid handle."}</p></main><Footer /></>);
  }
  const get = (k: string) => d.items.find((i) => i.kind === k)?.value as string | undefined;
  const name = get("identity.name"), avatar = get("identity.avatar"), headline = get("identity.headline"), bio = get("identity.bio");
  const rest = d.items.filter((i) => !["identity.name", "identity.avatar", "identity.headline", "identity.bio", "identity.handle"].includes(i.kind));
  const byCat = new Map<Category, typeof rest>();
  for (const it of rest) { const c = categoryOf(it.kind)!; byCat.set(c, [...(byCat.get(c) ?? []), it]); }
  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "2.5rem 1.25rem 0", maxWidth: 680 }}>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          {avatar && isSafeHttpUrl(avatar) ? <img src={avatar} alt="" width={72} height={72} style={{ borderRadius: 18, objectFit: "cover" }} /> : <div style={{ width: 72, height: 72, borderRadius: 18, background: "var(--bg-2)", display: "grid", placeItems: "center", fontSize: "1.6rem", fontWeight: 700 }}>{(name ?? handle).slice(0, 1).toUpperCase()}</div>}
          <div>
            <h1 style={{ fontSize: "1.9rem" }}>{name ?? `@${handle}`}</h1>
            <div className="mono small muted">protext.org/{handle}</div>
            {headline && <div className="muted" style={{ marginTop: ".2rem" }}>{headline}</div>}
          </div>
        </div>
        {bio && <p style={{ marginTop: "1.2rem", whiteSpace: "pre-wrap" }}>{bio}</p>}
        {Array.from(byCat.entries()).map(([c, items]) => (
          <div key={c} className="card" style={{ marginTop: "1rem", padding: ".6rem 1.1rem" }}>
            <div className="eyebrow" style={{ padding: ".4rem 0" }}>{CATEGORIES[c].label}</div>
            {items.map((it) => (
              <div key={it.id} className="item" style={{ gridTemplateColumns: "1fr" }}>
                <div><div className="kind">{kindLabel(it.kind)}{it.label && it.kind !== "link.social" ? ` · ${it.label}` : ""}</div>
                  <div className="val">{typeof it.value === "object" && it.value && "url" in (it.value as object) && isSafeHttpUrl((it.value as { url: string }).url) ? <a href={(it.value as { url: string }).url} target="_blank" rel="noopener noreferrer">{display(it.value)}</a> : display(it.value)}</div>
                  <div className="src">from {it.source.url && isSafeHttpUrl(it.source.url) ? <a href={it.source.url} target="_blank" rel="noopener noreferrer">{it.source.provider}</a> : it.source.provider}</div></div>
              </div>
            ))}
          </div>
        ))}
        {rest.length === 0 && !bio && <p className="muted small" style={{ marginTop: "1rem" }}>Nothing public yet.</p>}
        <div className="card soft small muted" style={{ marginTop: "1.5rem" }}>Apps can ask for more than what's on this page — with {name ?? handle}'s say-so, item by item. <Link href="/developers">Sign in with Protext →</Link> <span className="mono">{ISSUER.replace("https://", "")}/{handle}</span></div>
      </main>
      <Footer />
    </>
  );
}

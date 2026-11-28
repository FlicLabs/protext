import Script from "next/script";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { Footer, Nav } from "@/components/Chrome";
import { ISSUER } from "@/lib/domain";
import { DemoClient } from "./DemoClient";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, title: "Try it — a form that fills itself" };

const DEMO_CLIENT_ID = "px_demo";

/** The demo is a real relying party: a public client registered like any other. It just happens to live here. */
async function ensureDemoClient() {
  const [c] = await db.select().from(schema.clients).where(eq(schema.clients.id, DEMO_CLIENT_ID)).limit(1);
  const uri = `${ISSUER}/demo`;
  if (!c) await db.insert(schema.clients).values({ id: DEMO_CLIENT_ID, name: "Protext demo app", website: ISSUER, redirectUris: [uri], dynamic: false });
  else if (!c.redirectUris.includes(uri)) await db.update(schema.clients).set({ redirectUris: [...c.redirectUris, uri] }).where(eq(schema.clients.id, DEMO_CLIENT_ID));
}

export default async function Demo() {
  await ensureDemoClient();
  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "1.5rem 1.25rem 0" }}>
        <div className="eyebrow">Demo relying party</div>
        <h1 style={{ fontSize: "2rem", marginTop: ".3rem" }}>A signup form that fills itself.</h1>
        <p className="muted" style={{ maxWidth: 640 }}>This is an ordinary HTML form with <code>data-protext</code> attributes on its fields and one script tag. Press the button, choose what to share, come back filled in. No demo data — it uses <i>your</i> vault, so <a href="/me">put something in it</a> first.</p>
        <DemoClient clientId={DEMO_CLIENT_ID} issuer={ISSUER} />
      </main>
      <Footer />
      <Script src="/sdk.js" strategy="afterInteractive" />
    </>
  );
}

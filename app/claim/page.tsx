import { redirect } from "next/navigation";
import { Footer, Nav } from "@/components/Chrome";
import { ClaimForm } from "@/components/Forms";
import { getUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/oidc-protocol";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, title: "Claim your handle" };

export default async function Claim({ searchParams }: { searchParams: Promise<{ handle?: string; next?: string }> }) {
  const q = await searchParams;
  if (await getUser()) redirect(safeNextPath(q.next) ?? "/me");
  return (
    <>
      <Nav />
      <main className="wrap grid2" style={{ padding: "2.5rem 1.25rem", alignItems: "start" }}>
        <div>
          <div className="eyebrow">Step one</div>
          <h1 style={{ marginTop: ".6rem", fontSize: "2.4rem" }}>Claim your handle.</h1>
          <p className="muted" style={{ marginTop: ".8rem" }}>Your handle is your address: <span className="mono">protext.org/you</span>. Apps will show it when you sign in; your public page shows only what you mark public.</p>
        </div>
        <ClaimForm initialHandle={q.handle ?? ""} />
      </main>
      <Footer />
    </>
  );
}

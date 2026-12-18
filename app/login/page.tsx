import { redirect } from "next/navigation";
import { Footer, Nav } from "@/components/Chrome";
import { LoginForm } from "@/components/Forms";
import { getUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/oidc-protocol";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, title: "Log in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; for?: string }> }) {
  const q = await searchParams;
  const next = safeNextPath(q.next) ?? undefined;
  if (await getUser()) redirect(next ?? "/me");
  return (
    <>
      <Nav />
      <main className="wrap grid2" style={{ padding: "2.5rem 1.25rem", alignItems: "start" }}>
        <div><div className="eyebrow">Welcome back</div><h1 style={{ marginTop: ".6rem", fontSize: "2.4rem" }}>Log in.</h1></div>
        <LoginForm next={next} forApp={q.for} />
      </main>
      <Footer />
    </>
  );
}

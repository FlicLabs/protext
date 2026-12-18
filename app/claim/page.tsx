import Link from "next/link";
import { redirect } from "next/navigation";
import { Footer, Nav } from "@/components/Chrome";
import { ClaimForm } from "@/components/Forms";
import { ProtextCheckoutButton } from "@/components/ProtextCheckoutButton";
import { getUser } from "@/lib/auth";
import { PROTEXT_PLANS } from "@/lib/checkout";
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

          <section
            aria-label="Managed Pro and Team Plans"
            className="card"
            style={{ marginTop: "1.5rem", display: "grid", gap: ".9rem" }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: ".4rem .75rem",
                }}
              >
                <span className="eyebrow">Managed Hosting · Stripe Checkout</span>
                <Link
                  href="/pricing"
                  className="small"
                  style={{ fontWeight: 600 }}
                  data-vital-event="offer_clicked"
                  data-vital-path="/pricing"
                >
                  Compare all plans →
                </Link>
              </div>
              <h2 style={{ fontSize: "1.1rem", marginTop: ".35rem" }}>
                Want zero-ops hosting or team OIDC limits?
              </h2>
              <p className="small muted" style={{ margin: ".3rem 0 0" }}>
                Your core handle and MIT open protocol are free forever. Upgrade directly to Hosted Pro or Developer &amp; Team anytime:
              </p>
            </div>

            <div style={{ display: "grid", gap: ".65rem" }}>
              {PROTEXT_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  style={{
                    padding: ".75rem .85rem",
                    borderRadius: 10,
                    border: plan.badge ? "1px solid var(--accent)" : "1px solid var(--line)",
                    background: "var(--bg)",
                    display: "grid",
                    gap: ".5rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      gap: ".5rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: ".45rem", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: ".92rem" }}>{plan.name}</strong>
                      {plan.badge ? (
                        <span
                          className="pill"
                          style={{
                            borderColor: "var(--accent)",
                            color: "var(--accent)",
                            fontWeight: 700,
                          }}
                        >
                          {plan.badge}
                        </span>
                      ) : null}
                    </div>
                    <span className="small" style={{ fontWeight: 700 }}>
                      {plan.priceDisplay}{" "}
                      <span className="muted" style={{ fontWeight: 400 }}>
                        {plan.cadence}
                      </span>
                    </span>
                  </div>
                  {plan.sublabel ? (
                    <p className="hint" style={{ margin: 0, color: "var(--accent)" }}>
                      {plan.sublabel}
                    </p>
                  ) : null}
                  <ProtextCheckoutButton
                    plan={plan}
                    placement="claim_upgrade_prompt"
                    accent={Boolean(plan.badge)}
                    compact
                  />
                </div>
              ))}
            </div>
            <p className="hint" style={{ margin: 0 }}>
              Instant Stripe Checkout · Cancel anytime · Full MIT data portability
            </p>
          </section>
        </div>
        <ClaimForm initialHandle={q.handle ?? ""} />
      </main>
      <Footer />
    </>
  );
}

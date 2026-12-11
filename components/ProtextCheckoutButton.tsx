"use client";

import type { ProtextCheckoutPlan } from "@/lib/checkout";

export function ProtextCheckoutButton({
  plan,
  placement,
  accent = false,
}: {
  plan: ProtextCheckoutPlan;
  placement: string;
  accent?: boolean;
}) {
  const handleClick = () => {
    try {
      const w = window as Window & {
        vital?: { track?: (event: string, path?: string) => void };
        rsioAds?: { track?: (event: string, params?: Record<string, unknown>) => void };
      };
      w.vital?.track?.("offer_clicked", `/pricing?plan=${plan.id}&placement=${placement}`);
      w.rsioAds?.track?.("InitiateCheckout", {
        value: plan.priceUsd,
        currency: "USD",
        content_name: plan.name,
        content_ids: [plan.id],
        placement,
      });
    } catch {
      // Non-blocking
    }
  };

  return (
    <a
      href={plan.stripeUrl}
      onClick={handleClick}
      data-vital-event="offer_clicked"
      data-vital-path={`/checkout/${plan.id}`}
      className={accent ? "btn accent" : "btn"}
      style={{ width: "100%", textAlign: "center" }}
    >
      {plan.ctaLabel}
    </a>
  );
}

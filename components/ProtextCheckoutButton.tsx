"use client";

import type { ProtextCheckoutPlan } from "@/lib/checkout";

export function ProtextCheckoutButton({
  plan,
  placement,
  accent = false,
  compact = false,
  fullWidth = true,
}: {
  plan: ProtextCheckoutPlan;
  placement: string;
  accent?: boolean;
  compact?: boolean;
  fullWidth?: boolean;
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

  const classes = [
    "btn",
    accent ? "accent" : "",
    compact ? "sm" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={plan.stripeUrl}
      onClick={handleClick}
      data-vital-event="offer_clicked"
      data-vital-path={`/checkout/${plan.id}`}
      className={classes}
      style={fullWidth ? { width: "100%", textAlign: "center" } : undefined}
    >
      {plan.ctaLabel}
    </a>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { PROTEXT_STRIPE_LINKS } from "@/lib/checkout";

export function StickyOfferBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside
      aria-label="Protext managed hosting plans"
      data-sticky-offer-bar="true"
      style={{
        position: "fixed",
        left: "50%",
        bottom: "14px",
        transform: "translateX(-50%)",
        zIndex: 60,
        width: "min(860px, calc(100vw - 24px))",
        background: "var(--card, #ffffff)",
        color: "var(--ink, #111827)",
        border: "1px solid var(--line, #e5e7eb)",
        borderRadius: "14px",
        boxShadow: "0 14px 36px rgba(15, 23, 42, 0.16)",
        padding: "10px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        flexWrap: "wrap",
      }}
    >
      <div style={{ fontSize: "0.88rem", lineHeight: 1.35, minWidth: 0 }}>
        <strong style={{ color: "var(--ink)" }}>Protext Managed Cloud:</strong>{" "}
        <span className="muted">
          Hosted Pro $9/mo ($79/yr) &middot; Developer &amp; Team $49/mo &middot; Self-host MIT free
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <Link
          href="/pricing"
          className="btn ghost"
          style={{ padding: "6px 11px", fontSize: "0.82rem" }}
          data-vital-event="offer_clicked"
          data-vital-path="/pricing"
        >
          Compare Plans
        </Link>
        <a
          href={PROTEXT_STRIPE_LINKS.protext_pro_annual}
          target="_blank"
          rel="noopener noreferrer"
          className="btn accent"
          style={{ padding: "6px 12px", fontSize: "0.82rem" }}
          data-vital-event="offer_clicked"
          data-vital-path="stripe:protext_pro_annual"
        >
          Start Pro — $79/yr →
        </a>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss pricing bar"
          style={{
            border: "none",
            background: "transparent",
            color: "var(--muted, #6b7280)",
            cursor: "pointer",
            fontSize: "1rem",
            lineHeight: 1,
            padding: "4px 6px",
          }}
        >
          ×
        </button>
      </div>
    </aside>
  );
}

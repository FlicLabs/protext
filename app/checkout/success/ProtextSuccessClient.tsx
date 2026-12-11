"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getProtextPlanById } from "@/lib/checkout";

export default function ProtextSuccessClient() {
  const searchParams = useSearchParams();
  const planId = searchParams.get("plan") || "";
  const sessionId = searchParams.get("session_id") || "";
  const plan = getProtextPlanById(planId);

  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [appDomain, setAppDomain] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const w = window as Window & {
        vital?: { track?: (event: string, path?: string) => void };
        rsioAds?: { track?: (event: string, params?: Record<string, unknown>) => void };
      };
      w.vital?.track?.("checkout_completed", `/checkout/success?plan=${planId || "protext"}`);
      if (sessionId && !sessionId.startsWith("cs_test_")) {
        w.rsioAds?.track?.("Subscribe", {
          value: plan?.priceUsd ?? 0,
          currency: "USD",
          content_name: plan?.name || "Protext Plan",
          content_ids: [planId || "protext"],
          event_id: `stripe_${sessionId}`,
        });
      }
    } catch {
      // Non-blocking
    }
  }, [planId, sessionId, plan]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter the email address used at Stripe checkout.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("https://rsio.org/api/intake", {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: "protext.org",
          domain: "protext.org",
          email: cleanEmail,
          source: "/checkout/success",
          sourcePath: "/checkout/success",
          intent: "checkout_activation",
          topic: "checkout_activation",
          subject: `[Protext Activation] ${plan?.name || planId || "Paid Plan"}`,
          message: `Stripe checkout completed for ${plan?.name || planId}. Handle: ${handle || "(not provided)"}. App domain: ${appDomain || "(not provided)"}. Session: ${sessionId || "(none)"}.`,
          fields: {
            plan: planId || "protext",
            handle: handle.trim() || undefined,
            appDomain: appDomain.trim() || undefined,
            sessionId: sessionId || undefined,
          },
          website: "",
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSubmitted(true);
    } catch {
      setError("Could not submit activation details automatically. Please try again or email founders@persist.org with your Stripe receipt.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 680 }}>
      <div className="eyebrow" style={{ color: "var(--ok)" }}>
        Payment Received · Stripe Checkout
      </div>
      <h1 style={{ fontSize: "clamp(1.75rem, 3.6vw, 2.3rem)", marginTop: ".4rem" }}>
        Welcome to {plan ? plan.name : "Protext"}
      </h1>
      <p className="small" style={{ color: "var(--ink-2)", marginTop: ".6rem" }}>
        Your Stripe receipt has been emailed to you. Link your <code>protext.org</code> handle or
        OIDC relying-party domain below so we activate your upgraded limits right away.
      </p>

      {submitted ? (
        <div
          className="card soft"
          role="status"
          style={{ marginTop: "1.25rem", borderColor: "var(--ok)" }}
        >
          <p className="ok" style={{ fontWeight: 600, margin: 0 }}>
            Activation request received.
          </p>
          <p className="small" style={{ color: "var(--ink-2)", marginTop: ".4rem" }}>
            We matched your submission to your Stripe checkout and will confirm by email. You can
            head straight to your vault or developer docs now.
          </p>
          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: ".9rem" }}>
            <Link href="/claim" className="btn sm">
              Open / Claim Handle
            </Link>
            <Link href="/developers" className="btn ghost sm">
              Developer Docs
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{ display: "grid", gap: "1rem", marginTop: "1.25rem" }}
          noValidate
        >
          <div className="field">
            <label htmlFor="protext-email">Checkout email address</label>
            <input
              id="protext-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid2">
            <div className="field">
              <label htmlFor="protext-handle">Protext handle (optional)</label>
              <input
                id="protext-handle"
                type="text"
                placeholder="@yourhandle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="protext-app-domain">OIDC app domain (Developer &amp; Team)</label>
              <input
                id="protext-app-domain"
                type="text"
                placeholder="app.example.com"
                value={appDomain}
                onChange={(e) => setAppDomain(e.target.value)}
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="error" style={{ margin: 0 }}>
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={submitting} className="btn accent">
            {submitting ? "Linking your plan…" : "Activate My Protext Plan"}
          </button>
        </form>
      )}
    </div>
  );
}

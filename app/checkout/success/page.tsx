import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { StaticFooter, StaticNav } from "@/components/StaticChrome";
import ProtextSuccessClient from "./ProtextSuccessClient";

export const metadata: Metadata = {
  title: "Checkout Complete",
  robots: { index: false, follow: false },
};

export default function ProtextCheckoutSuccessPage() {
  return (
    <>
      <StaticNav />
      <main className="wrap" style={{ paddingTop: "2.25rem", paddingBottom: "3.5rem" }}>
        <nav aria-label="Breadcrumb" className="small muted" style={{ marginBottom: ".75rem" }}>
          <Link href="/">Protext</Link> / <Link href="/pricing">Pricing</Link> /{" "}
          <span>Checkout Complete</span>
        </nav>
        <Suspense fallback={<div className="card">Loading checkout receipt…</div>}>
          <ProtextSuccessClient />
        </Suspense>
      </main>
      <StaticFooter />
    </>
  );
}

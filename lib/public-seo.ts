import type { Metadata } from "next";
import { APP_URL } from "./domain";

export const PUBLIC_PAGES = [
  { path: "/", title: "Protext — Sign In With Portable AI Memory & Open OIDC Vault", description: "Carry portable AI memory, identity, work & links across apps with Protext (PROTEXT/0.1). Free MIT OpenID Connect vault with item-level consent & live demo.", image: "/og.png", alt: "Sign in with Protext — the open protocol for context you own" },
  { path: "/developers", title: "Developers — Add Sign in with Protext (OIDC, PKCE & SDK)", description: "Integrate Sign in with Protext in minutes via OpenID Connect, OAuth 2.1 PKCE, RFC 7591 dynamic registration, or /sdk.js. Request consented context scopes.", image: "/social/developers.png", alt: "Protext developer guide — Add Sign in with Protext" },
  { path: "/spec", title: "PROTEXT/0.1 Specification — Open OIDC Context Protocol", description: "Read the PROTEXT/0.1 open specification: OIDC discovery, OAuth 2.1 PKCE, typed context scopes, provenance receipts, and portable MIT context vaults.", image: "/social/spec.png", alt: "PROTEXT/0.1 specification — Sign in with context" },
] as const;

export function publicSEO(path: string): Metadata {
  const page = PUBLIC_PAGES.find(p => p.path === path);
  if (!page) throw new Error("Review SEO and intentional artwork for " + path);
  const url = APP_URL + (path === "/" ? "" : path);
  const fullTitle = path === "/" ? page.title : page.title + " · Protext";
  const image = { url: page.image, width: 1200, height: 630, alt: page.alt };
  return {
    title: page.title, description: page.description, alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: { title: fullTitle, description: page.description, siteName: "Protext", type: "website", url, images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description: page.description, images: [image] },
  };
}

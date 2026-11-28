import type { Metadata } from "next";
import { APP_URL } from "./domain";

export const PUBLIC_PAGES = [
  { path: "/", title: "Protext — Open OIDC Sign-In & Portable Context Vault (MIT)", description: "Official Protext (PROTEXT/0.1) open protocol & vault. Sign in over OpenID Connect with portable identity, work, links & AI memory—consented item by item.", image: "/og.png", alt: "Sign in with Protext — the open protocol for context you own" },
  { path: "/developers", title: "Developers — OIDC, OAuth 2.1 PKCE & Browser SDK", description: "Add Sign in with Protext using any OpenID Connect library, OAuth 2.1 PKCE, RFC 7591 registration, or /sdk.js. Request typed context scopes with item-level consent.", image: "/social/developers.png", alt: "Protext developer guide — Add Sign in with Protext" },
  { path: "/spec", title: "PROTEXT/0.1 Spec — Open OIDC Context Protocol", description: "Read the official PROTEXT/0.1 specification: OpenID Connect discovery, OAuth 2.1 PKCE, typed context scopes, provenance receipts, and portable context vaults.", image: "/social/spec.png", alt: "PROTEXT/0.1 specification — Sign in with context" },
] as const;

export function publicSEO(path: string): Metadata {
  const page = PUBLIC_PAGES.find(p => p.path === path);
  if (!page) throw new Error("Review SEO and intentional artwork for " + path);
  const url = APP_URL + (path === "/" ? "" : path);
  const fullTitle = path === "/" ? page.title : page.title + " · Protext";
  const image = { url: page.image, width: 1200, height: 630, alt: page.alt };
  return {
    title: page.title, description: page.description, alternates: { canonical: url },
    openGraph: { title: fullTitle, description: page.description, siteName: "Protext", type: "website", url, images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description: page.description, images: [image] },
  };
}

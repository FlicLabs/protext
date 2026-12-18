/**
 * PROTEXT/0.1 — the context model. Shared by the vault UI, the OIDC endpoints and the SDK.
 * The spec lives at /spec (SPEC.md). Keep this file and the spec in agreement.
 */

/** Categories are the unit of *scope*. A relying party asks for `context:work`; the person decides item by item. */
export const CATEGORIES = {
  identity: { label: "Identity", blurb: "Name, handle, photo, bio, headline, location." },
  contact: { label: "Contact", blurb: "Email, phone — the ways to reach you." },
  link: { label: "Links", blurb: "Website and social profiles." },
  work: { label: "Work", blurb: "What you are building, the problem you are on, what you are looking for, what you can help with." },
  interest: { label: "Interests", blurb: "Topics you care about." },
  memory: { label: "Memory", blurb: "Notes an AI (or you) wrote down about how you like things done." },
  pref: { label: "Preferences", blurb: "Settings other apps should respect: language, timezone, tone." },
} as const;
export type Category = keyof typeof CATEGORIES;

/** Kinds are `<category>.<name>`. The well-known ones below have a fixed meaning; others are allowed (see spec §3.2). */
export const KINDS: Record<string, { label: string; multi?: boolean; oidc?: string; input?: "text" | "textarea" | "url" | "email" | "tel" }> = {
  "identity.name": { label: "Full name", oidc: "name", input: "text" },
  "identity.handle": { label: "Handle", oidc: "preferred_username", input: "text" },
  "identity.avatar": { label: "Photo", oidc: "picture", input: "url" },
  "identity.headline": { label: "Headline", input: "text" },
  "identity.bio": { label: "Bio", input: "textarea" },
  "identity.location": { label: "Location", input: "text" },
  "identity.birthdate": { label: "Birthdate", oidc: "birthdate", input: "text" },
  "contact.email": { label: "Email", oidc: "email", input: "email" },
  "contact.phone": { label: "Phone", oidc: "phone_number", input: "tel" },
  "link.website": { label: "Website", oidc: "website", input: "url" },
  "link.social": { label: "Social profile", multi: true, input: "url" },
  "link.booking": { label: "Booking link", input: "url" },
  "work.building": { label: "Building", multi: true, input: "textarea" },
  "work.problem": { label: "Problem I'm on", multi: true, input: "textarea" },
  "work.looking-for": { label: "Looking for", multi: true, input: "textarea" },
  "work.can-help-with": { label: "Can help with", multi: true, input: "textarea" },
  "work.role": { label: "Role", input: "text" },
  "work.company": { label: "Company", input: "text" },
  "interest.topic": { label: "Topic", multi: true, input: "text" },
  "memory.note": { label: "Memory", multi: true, input: "textarea" },
  "pref.language": { label: "Language", input: "text" },
  "pref.timezone": { label: "Timezone", oidc: "zoneinfo", input: "text" },
  "pref.tone": { label: "How to talk to me", input: "textarea" },
};

export const KIND_RE = /^[a-z]+\.[a-z][a-z0-9-]*$/;
export function categoryOf(kind: string): Category | null {
  const c = kind.split(".")[0] as Category;
  return c in CATEGORIES ? c : null;
}
export function kindLabel(kind: string): string {
  return KINDS[kind]?.label ?? kind.split(".").slice(1).join(".").replace(/-/g, " ");
}

/* ---------- scopes ---------- */

export const STANDARD_SCOPES = ["openid", "profile", "email", "offline_access"] as const;
export const CONTEXT_SCOPES = Object.keys(CATEGORIES).map((c) => `context:${c}`);
export const ALL_SCOPES = [...STANDARD_SCOPES, ...CONTEXT_SCOPES, "context:*"];

/** Which categories a scope list unlocks. `profile`/`email` map onto identity/contact for OIDC compatibility. */
export function categoriesForScopes(scopes: string[]): Set<Category> {
  const out = new Set<Category>();
  for (const s of scopes) {
    if (s === "context:*") for (const c of Object.keys(CATEGORIES)) out.add(c as Category);
    else if (s.startsWith("context:")) { const c = s.slice(8) as Category; if (c in CATEGORIES) out.add(c); }
    else if (s === "profile") { out.add("identity"); out.add("link"); }
    else if (s === "email") out.add("contact");
  }
  return out;
}

export function parseScopes(raw: string | null | undefined): string[] {
  return Array.from(new Set((raw ?? "").split(/[\s+]+/).filter(Boolean)));
}
export function validScopes(scopes: string[]): boolean {
  return scopes.every((s) => ALL_SCOPES.includes(s));
}

/* ---------- the wire format ---------- */

export type WireItem = {
  id: string;
  kind: string;
  value: unknown;
  label?: string;
  source: { provider: string; url?: string; imported_at: string; evidence?: string };
  updated_at: string;
};

export type ContextBundle = {
  protext: "0.1";
  sub: string;
  handle: string;
  issued_at: string;
  items: WireItem[];
  personhood: PersonhoodCredential[];
};

/** Reserved in 0.1. Nothing is issued yet; the slot exists so relying parties can code against it today. */
export type PersonhoodCredential = {
  issuer: string;          // e.g. "world.org", "passport.human.tech", an EUDI wallet provider
  type: string;            // e.g. "proof-of-personhood", "government-id", "liveness"
  verified_at: string;
  proof?: string;          // opaque, issuer-specific; verifiers go to the issuer
};

type Row = { id: string; kind: string; value: unknown; label: string | null; source: { provider: string; url?: string; importedAt: string; evidence?: string }; updatedAt: Date };

function safePublicUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? raw : undefined;
  } catch {
    return undefined;
  }
}

export function toWire(r: Row): WireItem {
  const sourceUrl = safePublicUrl(r.source.url);
  return {
    id: r.id, kind: r.kind, value: r.value, ...(r.label ? { label: r.label } : {}),
    source: { provider: r.source.provider, ...(sourceUrl ? { url: sourceUrl } : {}), imported_at: r.source.importedAt, ...(r.source.evidence ? { evidence: r.source.evidence } : {}) },
    updated_at: r.updatedAt.toISOString(),
  };
}

/** Standard OIDC claims derived from items — so a plain OIDC client with zero Protext knowledge still gets a name and email. */
export function oidcClaims(items: WireItem[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const it of items) {
    const k = KINDS[it.kind]?.oidc;
    if (!k || out[k] !== undefined) continue;
    if (typeof it.value === "string") {
      out[k] = it.value;
    } else if (k === "website" && it.value && typeof it.value === "object") {
      const url = (it.value as Record<string, unknown>).url;
      if (typeof url === "string" && safePublicUrl(url)) out[k] = url;
    }
  }
  if (out.email) out.email_verified = false; // 0.1 does not verify email ownership; say so rather than imply it
  return out;
}

/** Text shown for a value in the consent screen and vault. */
export function display(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    if (typeof v.url === "string") return (typeof v.label === "string" ? v.label + " — " : "") + v.url;
    return JSON.stringify(v);
  }
  return String(value);
}

import "server-only";
import type { ItemSource } from "@/db/schema";

export type Draft = { kind: string; value: unknown; label?: string; source: ItemSource };

const now = () => new Date().toISOString();
const clean = (s: unknown) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "");

/* ---------- TeamMeet — teammeet.io/api/person/<handle> (public, consented items only) ---------- */

export async function importTeamMeet(handleRaw: string): Promise<{ drafts: Draft[]; name?: string; error?: string }> {
  const handle = handleRaw.trim().toLowerCase().replace(/^@/, "").replace(/^https?:\/\/(www\.)?teammeet\.io\//, "").split("/")[0];
  if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(handle)) return { drafts: [], error: "That doesn't look like a TeamMeet handle." };
  const url = `https://teammeet.io/api/person/${encodeURIComponent(handle)}`;
  let r: Response;
  try { r = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store" }); }
  catch { return { drafts: [], error: "Could not reach teammeet.io." }; }
  if (r.status === 404) return { drafts: [], error: `No one has claimed teammeet.io/${handle}.` };
  if (!r.ok) return { drafts: [], error: `teammeet.io answered ${r.status}.` };
  const p = (await r.json()) as { handle: string; name?: string; picture?: string; bio?: string; items?: { kind: string; text: string; topics?: string[] }[]; booking?: { minutes?: number; title?: string } };
  const src = (evidence?: string): ItemSource => ({ provider: "teammeet.io", url: `https://teammeet.io/${p.handle}`, importedAt: now(), ...(evidence ? { evidence } : {}) });
  const drafts: Draft[] = [];
  if (clean(p.name)) drafts.push({ kind: "identity.name", value: clean(p.name), source: src() });
  if (clean(p.picture)) drafts.push({ kind: "identity.avatar", value: clean(p.picture), source: src() });
  if (clean(p.bio)) drafts.push({ kind: "identity.bio", value: clean(p.bio), source: src() });
  const kindMap: Record<string, string> = { building: "work.building", problem: "work.problem", "looking-for": "work.looking-for", "can-help-with": "work.can-help-with" };
  const topics = new Set<string>();
  for (const it of p.items ?? []) {
    const k = kindMap[it.kind]; if (!k || !clean(it.text)) continue;
    drafts.push({ kind: k, value: clean(it.text), source: src("published profile item, attributed to the speaker's own microphone") });
    for (const t of it.topics ?? []) if (clean(t)) topics.add(clean(t).toLowerCase());
  }
  for (const t of topics) drafts.push({ kind: "interest.topic", value: t, source: src() });
  drafts.push({ kind: "link.booking", value: `https://teammeet.io/book/${p.handle}`, label: p.booking?.title || "Book a call", source: src() });
  drafts.push({ kind: "link.social", value: { url: `https://teammeet.io/${p.handle}`, label: "TeamMeet" }, label: "TeamMeet", source: src() });
  return { drafts, name: p.name };
}

/* ---------- America.co — claim.america.co/api/p/<handle> (JSON), HTML og-tags as fallback ---------- */

export async function importAmericaCo(handleRaw: string): Promise<{ drafts: Draft[]; name?: string; error?: string }> {
  const handle = handleRaw.trim().toLowerCase().replace(/^@/, "").replace(/^https?:\/\/(www\.|claim\.)?america\.co\//, "").split("/")[0];
  if (!/^[a-z0-9][a-z0-9-]{0,28}[a-z0-9]$/.test(handle) && handle.length < 2) return { drafts: [], error: "That doesn't look like an America.co handle." };
  const pageUrl = `https://america.co/${handle}`;
  const src = (): ItemSource => ({ provider: "america.co", url: pageUrl, importedAt: now() });
  const drafts: Draft[] = [];
  // 1. JSON endpoint (added to america-co-pages alongside Protext)
  try {
    const r = await fetch(`https://claim.america.co/api/p/${encodeURIComponent(handle)}`, { headers: { accept: "application/json" }, cache: "no-store" });
    if (r.ok) {
      const p = (await r.json()) as { handle: string; displayName?: string; headline?: string; bio?: string; avatarUrl?: string | null; links?: { title: string; url: string; kind: string; brand?: string }[] };
      if (clean(p.displayName)) drafts.push({ kind: "identity.name", value: clean(p.displayName), source: src() });
      if (clean(p.headline)) drafts.push({ kind: "identity.headline", value: clean(p.headline), source: src() });
      if (clean(p.bio)) drafts.push({ kind: "identity.bio", value: clean(p.bio), source: src() });
      if (clean(p.avatarUrl)) drafts.push({ kind: "identity.avatar", value: clean(p.avatarUrl), source: src() });
      for (const l of p.links ?? []) {
        if (!/^https?:\/\//.test(l.url)) continue;
        drafts.push({ kind: l.kind === "social" ? "link.social" : "link.website", value: { url: l.url, label: clean(l.title) || l.brand || l.url }, label: clean(l.title) || l.brand, source: src() });
      }
      drafts.push({ kind: "link.social", value: { url: pageUrl, label: "America.co" }, label: "America.co", source: src() });
      return { drafts, name: p.displayName };
    }
    if (r.status === 404) return { drafts: [], error: `Nobody has claimed america.co/${handle} yet.` };
  } catch { /* fall through to HTML */ }
  // 2. og tags on the public page
  try {
    const r = await fetch(`https://claim.america.co/${encodeURIComponent(handle)}`, { headers: { accept: "text/html" }, cache: "no-store", redirect: "follow" });
    if (!r.ok) return { drafts: [], error: `america.co answered ${r.status}.` };
    const html = await r.text();
    const og = (p: string) => { const m = new RegExp(`<meta property="og:${p}" content="([^"]*)"`).exec(html); return m ? m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'") : ""; };
    if (/Nobody has claimed/i.test(html)) return { drafts: [], error: `Nobody has claimed america.co/${handle} yet.` };
    const title = og("title"), desc = og("description");
    if (title) drafts.push({ kind: "identity.name", value: title, source: src() });
    if (desc && !/every link in one place/i.test(desc)) drafts.push({ kind: "identity.bio", value: desc, source: src() });
    drafts.push({ kind: "link.social", value: { url: pageUrl, label: "America.co" }, label: "America.co", source: src() });
    return { drafts, name: title };
  } catch { return { drafts: [], error: "Could not reach america.co." }; }
}

/* ---------- AI memory export — ChatGPT / Claude / Gemini JSON, or plain text, pasted ---------- */

const PROVIDER_GUESS: [RegExp, string][] = [[/chatgpt|openai/i, "chatgpt"], [/claude|anthropic/i, "claude"], [/gemini|google/i, "gemini"]];

/** Walks any JSON shape and pulls out the strings that read like memories. Nothing is inferred; every line is verbatim. */
export function parseMemoryExport(text: string, providerHint?: string): { drafts: Draft[]; provider: string } {
  const raw = text.trim();
  let provider = providerHint?.trim().toLowerCase() || "";
  if (!provider) for (const [re, p] of PROVIDER_GUESS) if (re.test(raw.slice(0, 2000))) { provider = p; break; }
  provider ||= "ai-export";
  const lines: string[] = [];
  const push = (s: unknown) => { const c = clean(s); if (c.length >= 8 && c.length <= 1200 && !lines.includes(c)) lines.push(c); };
  const KEYS = ["memory", "memories", "content", "text", "value", "note", "summary", "fact", "description"];
  const walk = (v: unknown, depth: number, keyed: boolean) => {
    if (depth > 8 || v == null) return;
    if (typeof v === "string") { if (keyed) push(v); return; }
    if (Array.isArray(v)) { for (const x of v) walk(x, depth + 1, typeof x === "string" ? true : keyed); return; }
    if (typeof v === "object") {
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if (typeof x === "string") { if (KEYS.includes(k.toLowerCase())) push(x); }
        else walk(x, depth + 1, KEYS.includes(k.toLowerCase()) || keyed);
      }
    }
  };
  let parsed: unknown = null;
  try { parsed = JSON.parse(raw); } catch { /* not JSON */ }
  if (parsed !== null) walk(parsed, 0, false);
  if (!lines.length) for (const l of raw.split(/\r?\n/)) push(l.replace(/^[-*•\d.)\s]+/, ""));
  const src: ItemSource = { provider, importedAt: now(), evidence: "memory export pasted by the person" };
  return { drafts: lines.slice(0, 500).map((value) => ({ kind: "memory.note", value, source: src })), provider };
}

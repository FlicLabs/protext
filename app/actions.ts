"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { clientIp, createSession, getUser, hashPassword, logSignup, signupAllowed, verifyPassword } from "@/lib/auth";
import { handleProblem, normalizeHandle } from "@/lib/handles";
import { id, sha256, token } from "@/lib/ids";
import { KIND_RE, categoryOf } from "@/lib/context";
import { importAmericaCo, importTeamMeet, parseMemoryExport, type Draft } from "@/lib/importers";
import { isSafeHttpUrl, parseHttpsUrl, safeNextPath, validateRegistrationRedirectUri } from "@/lib/oidc-protocol";

export type ActionState = { error?: string; ok?: string; drafts?: Draft[]; provider?: string } | null;

const str = (fd: FormData, k: string) => (fd.get(k)?.toString() ?? "").trim();

/* ---------- account ---------- */

export async function signup(_: ActionState, fd: FormData): Promise<ActionState> {
  const handle = normalizeHandle(str(fd, "handle"));
  const email = str(fd, "email").toLowerCase();
  const password = fd.get("password")?.toString() ?? "";
  const name = str(fd, "name");
  const p = handleProblem(handle); if (p) return { error: p };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "That email doesn't look right." };
  if (password.length < 8) return { error: "Password: at least 8 characters." };
  const ip = await clientIp();
  if (!(await signupAllowed(ip))) return { error: "Too many signups from this network today." };
  const [byHandle] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.handle, handle)).limit(1);
  if (byHandle) return { error: `@${handle} is taken.` };
  const [byEmail] = await db.select({ id: schema.users.id }).from(schema.users).where(sql`lower(${schema.users.email}) = ${email}`).limit(1);
  if (byEmail) return { error: "That email already has an account — log in instead." };
  const userId = id();
  await db.insert(schema.users).values({ id: userId, handle, email, passwordHash: await hashPassword(password) });
  const now = new Date().toISOString();
  const src = { provider: "manual", importedAt: now };
  const seed = [
    { id: id(), userId, kind: "identity.handle", value: handle, source: src, visibility: "public" as const },
    { id: id(), userId, kind: "contact.email", value: email, source: src },
    ...(name ? [{ id: id(), userId, kind: "identity.name", value: name, source: src, visibility: "public" as const }] : []),
  ];
  await db.insert(schema.items).values(seed);
  await logSignup(ip);
  await createSession(userId);
  redirect("/me?welcome=1");
}

export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  const who = str(fd, "who").toLowerCase().replace(/^@/, "");
  const password = fd.get("password")?.toString() ?? "";
  const [u] = await db.select().from(schema.users).where(who.includes("@") ? sql`lower(${schema.users.email}) = ${who}` : eq(schema.users.handle, who)).limit(1);
  if (!u || !(await verifyPassword(password, u.passwordHash))) return { error: "Wrong handle/email or password." };
  await createSession(u.id);
  const next = safeNextPath(str(fd, "next"));
  redirect(next ?? "/me");
}

/* ---------- items ---------- */

async function requireUser() { const u = await getUser(); if (!u) redirect("/login"); return u; }

export async function addItem(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const kind = str(fd, "kind");
  let value: unknown = str(fd, "value");
  const label = str(fd, "label") || null;
  if (!KIND_RE.test(kind) || !categoryOf(kind)) return { error: "Unknown kind." };
  if (!value) return { error: "Say something." };
  if (kind.startsWith("link.") && typeof value === "string") {
    if (!/^https?:\/\//i.test(value)) value = "https://" + value;
    try { new URL(value as string); } catch { return { error: "That link isn't a URL." }; }
    if (kind === "link.social") value = { url: value, label: label ?? new URL(value as string).hostname.replace(/^www\./, "") };
  }
  await db.insert(schema.items).values({ id: id(), userId: u.id, kind, value, label, source: { provider: "manual", importedAt: new Date().toISOString() }, visibility: fd.get("public") ? "public" : "private" });
  revalidatePath("/me");
  return { ok: "Added." };
}

export async function deleteItem(fd: FormData) {
  const u = await requireUser();
  await db.delete(schema.items).where(and(eq(schema.items.id, str(fd, "id")), eq(schema.items.userId, u.id)));
  revalidatePath("/me");
}

export async function toggleVisibility(fd: FormData) {
  const u = await requireUser();
  const itemId = str(fd, "id");
  const [it] = await db.select().from(schema.items).where(and(eq(schema.items.id, itemId), eq(schema.items.userId, u.id))).limit(1);
  if (!it) return;
  await db.update(schema.items).set({ visibility: it.visibility === "public" ? "private" : "public", updatedAt: new Date() }).where(eq(schema.items.id, itemId));
  revalidatePath("/me"); revalidatePath(`/${u.handle}`);
}

/* ---------- importers: preview, then the person picks what to keep ---------- */

export async function previewImport(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireUser();
  const source = str(fd, "source");
  if (source === "teammeet") { const r = await importTeamMeet(str(fd, "handle")); return r.error ? { error: r.error } : { drafts: r.drafts, provider: "teammeet.io" }; }
  if (source === "americaco") { const r = await importAmericaCo(str(fd, "handle")); return r.error ? { error: r.error } : { drafts: r.drafts, provider: "america.co" }; }
  if (source === "memory") {
    const text = fd.get("text")?.toString() ?? "";
    if (text.trim().length < 8) return { error: "Paste the export first." };
    const r = parseMemoryExport(text, str(fd, "provider"));
    return r.drafts.length ? { drafts: r.drafts, provider: r.provider } : { error: "Nothing in there read like a memory line." };
  }
  return { error: "Unknown source." };
}

export async function saveDrafts(fd: FormData): Promise<void> {
  const u = await requireUser();
  const raw = fd.get("drafts")?.toString() ?? "[]";
  let drafts: Draft[] = [];
  try { drafts = JSON.parse(raw); } catch { redirect("/me?err=drafts"); }
  const keep = new Set(fd.getAll("keep").map(String));
  const rows = drafts
    .filter((d, i) => keep.has(String(i)) && typeof d?.kind === "string" && KIND_RE.test(d.kind) && categoryOf(d.kind) && typeof d.source?.provider === "string" && d.source.provider.trim().length > 0)
    .flatMap((d) => {
      // Sanitize imported values and source URLs to block javascript:/data: Stored XSS & oversized nested payloads
      let safeValue: unknown = null;
      if (typeof d.value === "string") {
        const trimmed = d.value.trim().slice(0, 2000);
        if (!trimmed) return [];
        safeValue = trimmed;
      } else if (d.kind.startsWith("link.") && d.value && typeof d.value === "object" && !Array.isArray(d.value)) {
        const v = d.value as Record<string, unknown>;
        if (typeof v.url !== "string" || !isSafeHttpUrl(v.url)) return [];
        safeValue = {
          url: v.url.slice(0, 2048),
          ...(typeof v.label === "string" && v.label.trim() ? { label: v.label.trim().slice(0, 120) } : {}),
        };
      } else {
        return [];
      }
      const safeSourceUrl = typeof d.source.url === "string" && isSafeHttpUrl(d.source.url) ? d.source.url.slice(0, 2048) : undefined;
      return [{
        id: id(),
        userId: u.id,
        kind: d.kind,
        value: safeValue,
        label: typeof d.label === "string" && d.label.trim() ? d.label.trim().slice(0, 120) : null,
        source: {
          provider: d.source.provider.trim().slice(0, 120),
          ...(safeSourceUrl ? { url: safeSourceUrl } : {}),
          importedAt: new Date().toISOString(),
          ...(typeof d.source.evidence === "string" && d.source.evidence.trim() ? { evidence: d.source.evidence.trim().slice(0, 300) } : {}),
        },
        visibility: "private" as const,
      }];
    });
  // replace single-valued kinds (a name, a photo) rather than duplicating them
  const singles = Array.from(new Set(rows.filter((r) => !["work.", "interest.", "memory.", "link.social"].some((p) => r.kind.startsWith(p))).map((r) => r.kind)));
  for (const k of singles) await db.delete(schema.items).where(and(eq(schema.items.userId, u.id), eq(schema.items.kind, k)));
  if (rows.length) await db.insert(schema.items).values(rows);
  revalidatePath("/me");
  redirect(`/me?added=${rows.length}`);
}

/* ---------- apps ---------- */

export async function revokeGrant(fd: FormData) {
  const u = await requireUser();
  const clientId = str(fd, "clientId");
  const [g] = await db.select().from(schema.grants).where(and(eq(schema.grants.userId, u.id), eq(schema.grants.clientId, clientId))).limit(1);
  if (g) { await db.delete(schema.tokens).where(eq(schema.tokens.grantId, g.id)); await db.delete(schema.grants).where(eq(schema.grants.id, g.id)); }
  revalidatePath("/me/apps");
}

export async function registerClient(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const name = str(fd, "name").slice(0, 80); const websiteRaw = str(fd, "website");
  const uris = Array.from(new Set(str(fd, "redirect_uris").split(/[\s,]+/).filter(Boolean)));
  if (name.length < 2) return { error: "Name your app." };
  if (!uris.length || uris.length > 10) return { error: "Provide 1–10 redirect URIs." };
  for (const r of uris) {
    const check = validateRegistrationRedirectUri(r);
    if (!check.ok) return { error: `${r}: ${check.reason}.` };
  }
  let website: string | null = null;
  if (websiteRaw) {
    website = parseHttpsUrl(websiteRaw);
    if (!website) return { error: "Website must be a valid https:// URL." };
  }
  const confidential = !!fd.get("confidential");
  const clientId = "px_" + id(12);
  const secret = confidential ? token(32) : null;
  await db.insert(schema.clients).values({ id: clientId, secretHash: secret ? sha256(secret) : null, name, website, redirectUris: uris, ownerUserId: u.id });
  revalidatePath("/developers");
  return { ok: secret ? `client_id: ${clientId}\nclient_secret: ${secret}\n\nThe secret is shown once.` : `client_id: ${clientId}\n(public client — use PKCE, no secret)` };
}

export async function deleteClient(fd: FormData) {
  const u = await requireUser();
  await db.delete(schema.clients).where(and(eq(schema.clients.id, str(fd, "id")), eq(schema.clients.ownerUserId, u.id)));
  revalidatePath("/developers");
}

"use server";

import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/auth";
import { id, sha256, token } from "@/lib/ids";
import { parseScopes } from "@/lib/context";
import { CODE_TTL, getClient, redirectAllowed } from "@/lib/oidc";
import { ISSUER } from "@/lib/domain";

const s = (fd: FormData, k: string) => (fd.get(k)?.toString() ?? "").trim();

/** The person said yes. Record the grant (item-level), mint a code, send them back. */
export async function approve(fd: FormData): Promise<void> {
  const user = await getUser();
  if (!user) redirect("/login");
  const client = await getClient(s(fd, "client_id"));
  const redirectUri = s(fd, "redirect_uri");
  if (!client || !redirectAllowed(client, redirectUri)) redirect("/");
  const scopes = parseScopes(s(fd, "scope"));
  const wanted = fd.getAll("item").map(String);
  // only the person's own items, ever
  const owned = wanted.length ? (await db.select({ id: schema.items.id }).from(schema.items).where(and(eq(schema.items.userId, user.id), inArray(schema.items.id, wanted)))).map((r) => r.id) : [];

  const [existing] = await db.select().from(schema.grants).where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, client.id))).limit(1);
  let grantId: string;
  if (existing) {
    grantId = existing.id;
    await db.update(schema.grants).set({ scopes: Array.from(new Set([...existing.scopes, ...scopes])), itemIds: owned, updatedAt: new Date() }).where(eq(schema.grants.id, grantId));
  } else {
    grantId = id();
    await db.insert(schema.grants).values({ id: grantId, userId: user.id, clientId: client.id, scopes, itemIds: owned });
  }

  const code = token(32);
  await db.insert(schema.authCodes).values({
    id: sha256(code), clientId: client.id, userId: user.id, grantId, redirectUri, scopes,
    codeChallenge: s(fd, "code_challenge") || null, codeChallengeMethod: s(fd, "code_challenge_method") || null,
    nonce: s(fd, "nonce") || null, expiresAt: new Date(Date.now() + CODE_TTL * 1000),
  });
  const u = new URL(redirectUri);
  u.searchParams.set("code", code);
  const state = s(fd, "state"); if (state) u.searchParams.set("state", state);
  u.searchParams.set("iss", ISSUER); // RFC 9207
  redirect(u.toString());
}

"use server";

import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/auth";
import { id, sha256, token } from "@/lib/ids";
import { categoriesForScopes, categoryOf, parseScopes, validScopes } from "@/lib/context";
import { CODE_TTL, getClient, redirectAllowed } from "@/lib/oidc";
import {
  buildAuthorizationErrorUrl,
  resolveGrantItemIdsForConsent,
  validateOpaqueParam,
  validatePkceAuthorizeParams,
} from "@/lib/oidc-protocol";
import { ISSUER } from "@/lib/domain";

const s = (fd: FormData, k: string) => (fd.get(k)?.toString() ?? "").trim();

/** The person said yes. Re-verify all OIDC/PKCE/scope invariants server-side, record item-level grant, mint code. */
export async function approve(fd: FormData): Promise<void> {
  const user = await getUser();
  if (!user) redirect("/login");
  const client = await getClient(s(fd, "client_id"));
  const redirectUri = s(fd, "redirect_uri");
  if (!client || !redirectAllowed(client, redirectUri)) redirect("/");

  const stateCheck = validateOpaqueParam(s(fd, "state") || null, "state");
  if (!stateCheck.ok) {
    redirect(buildAuthorizationErrorUrl(redirectUri, { error: stateCheck.error, description: stateCheck.description, issuer: ISSUER }));
  }
  const state = stateCheck.value;

  const nonceCheck = validateOpaqueParam(s(fd, "nonce") || null, "nonce");
  if (!nonceCheck.ok) {
    redirect(buildAuthorizationErrorUrl(redirectUri, { error: nonceCheck.error, description: nonceCheck.description, state, issuer: ISSUER }));
  }

  const scopes = parseScopes(s(fd, "scope"));
  if (!scopes.includes("openid") || !validScopes(scopes)) {
    redirect(buildAuthorizationErrorUrl(redirectUri, {
      error: "invalid_scope",
      description: "scope must include openid and contain only known Protext scopes.",
      state,
      issuer: ISSUER,
    }));
  }

  const pkce = validatePkceAuthorizeParams({
    isPublicClient: !client.secretHash,
    codeChallenge: s(fd, "code_challenge") || null,
    codeChallengeMethod: s(fd, "code_challenge_method") || null,
  });
  if (!pkce.ok) {
    redirect(buildAuthorizationErrorUrl(redirectUri, { error: pkce.error, description: pkce.description, state, issuer: ISSUER }));
  }

  const requestedCategories = categoriesForScopes(scopes);
  const wanted = Array.from(new Set(fd.getAll("item").map(String).filter(Boolean)));
  // Only the person's own items, and strictly constrained to requested scope categories
  const submittedOwnedItems = wanted.length
    ? await db
        .select({ id: schema.items.id, kind: schema.items.kind })
        .from(schema.items)
        .where(and(eq(schema.items.userId, user.id), inArray(schema.items.id, wanted)))
    : [];

  const [existing] = await db
    .select()
    .from(schema.grants)
    .where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, client.id)))
    .limit(1);

  const existingGrantedItems =
    existing && existing.itemIds.length
      ? await db
          .select({ id: schema.items.id, kind: schema.items.kind })
          .from(schema.items)
          .where(and(eq(schema.items.userId, user.id), inArray(schema.items.id, existing.itemIds)))
      : [];

  const finalItemIds = resolveGrantItemIdsForConsent({
    submittedOwnedItems,
    existingGrantedItems,
    requestedCategories,
    categoryOf,
  });

  let grantId: string;
  if (existing) {
    grantId = existing.id;
    await db
      .update(schema.grants)
      .set({ scopes: Array.from(new Set([...existing.scopes, ...scopes])), itemIds: finalItemIds, updatedAt: new Date() })
      .where(eq(schema.grants.id, grantId));
  } else {
    grantId = id();
    await db.insert(schema.grants).values({ id: grantId, userId: user.id, clientId: client.id, scopes, itemIds: finalItemIds });
  }

  const code = token(32);
  await db.insert(schema.authCodes).values({
    id: sha256(code),
    clientId: client.id,
    userId: user.id,
    grantId,
    redirectUri,
    scopes,
    codeChallenge: pkce.challenge,
    codeChallengeMethod: pkce.method,
    nonce: nonceCheck.value,
    expiresAt: new Date(Date.now() + CODE_TTL * 1000),
  });
  const u = new URL(redirectUri);
  u.searchParams.set("code", code);
  if (state) u.searchParams.set("state", state);
  u.searchParams.set("iss", ISSUER); // RFC 9207
  redirect(u.toString());
}

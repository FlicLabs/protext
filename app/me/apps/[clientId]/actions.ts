"use server";

import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/auth";
import { categoriesForScopes, categoryOf } from "@/lib/context";

export async function updateGrant(fd: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");
  const clientId = fd.get("clientId")?.toString() ?? "";
  const [grant] = await db
    .select()
    .from(schema.grants)
    .where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, clientId)))
    .limit(1);
  if (!grant) redirect("/me/apps");

  const allowedCats = categoriesForScopes(grant.scopes);
  const wanted = Array.from(new Set(fd.getAll("item").map(String).filter(Boolean)));
  const owned = wanted.length
    ? (
        await db
          .select({ id: schema.items.id, kind: schema.items.kind })
          .from(schema.items)
          .where(and(eq(schema.items.userId, user.id), inArray(schema.items.id, wanted)))
      )
        .filter((r) => {
          const c = categoryOf(r.kind);
          return c !== null && allowedCats.has(c);
        })
        .map((r) => r.id)
    : [];
  await db
    .update(schema.grants)
    .set({ itemIds: owned, updatedAt: new Date() })
    .where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, clientId)));
  redirect("/me/apps");
}

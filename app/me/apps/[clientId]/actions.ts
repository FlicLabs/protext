"use server";

import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/auth";

export async function updateGrant(fd: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");
  const clientId = fd.get("clientId")?.toString() ?? "";
  const wanted = fd.getAll("item").map(String);
  const owned = wanted.length ? (await db.select({ id: schema.items.id }).from(schema.items).where(and(eq(schema.items.userId, user.id), inArray(schema.items.id, wanted)))).map((r) => r.id) : [];
  await db.update(schema.grants).set({ itemIds: owned, updatedAt: new Date() }).where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, clientId)));
  redirect("/me/apps");
}

import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import bcrypt from "bcryptjs";
import { and, eq, gt, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { id, sha256, token } from "./ids";
import { PROTOCOL } from "./domain";

export const SESSION_COOKIE = "px_session";
const SESSION_DAYS = 90;

export const hashPassword = (pw: string) => bcrypt.hash(pw, 11);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function createSession(userId: string): Promise<void> {
  const raw = token(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.insert(schema.sessions).values({ id: sha256(raw), userId, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, raw, { httpOnly: true, sameSite: "lax", secure: PROTOCOL === "https", path: "/", expires: expiresAt });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (raw) await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(raw)));
  jar.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
}

/** Current user or null. Cached per request. */
export const getUser = cache(async () => {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const rows = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, sha256(raw)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0]?.user ?? null;
});

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
}

export async function signupAllowed(ip: string, max = 30): Promise<boolean> {
  const since = new Date(Date.now() - 86400_000);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.signupLog)
    .where(and(eq(schema.signupLog.ip, ip), gt(schema.signupLog.createdAt, since)));
  return n < max;
}
export const logSignup = (ip: string) => db.insert(schema.signupLog).values({ id: id(), ip });

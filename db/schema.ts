import { pgTable, text, timestamp, jsonb, boolean, index, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/* ---------- people ---------- */

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  handle: text("handle").notNull(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("users_email_idx").on(sql`lower(${t.email})`),
  uniqueIndex("users_handle_idx").on(t.handle),
]);

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // sha256 of the cookie token
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const signupLog = pgTable("signup_log", {
  id: text("id").primaryKey(),
  ip: text("ip").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("signup_log_ip_idx").on(t.ip, t.createdAt)]);

/* ---------- the context vault ---------- */

/** Where an item came from. `provider` is a hostname or one of the well-known names in the spec. */
export type ItemSource = {
  provider: string;          // "teammeet.io" | "america.co" | "chatgpt" | "claude" | "gemini" | "manual" | any hostname
  url?: string;              // where a verifier can look
  importedAt: string;        // ISO
  evidence?: string;         // provider-side reference (never the private transcript itself)
};

export type Visibility = "private" | "public";

export const items = pgTable("items", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),                  // "identity.name", "work.building", "memory.note" …
  value: jsonb("value").$type<unknown>().notNull(),
  label: text("label"),                          // optional human label ("Website", "Twitter")
  source: jsonb("source").$type<ItemSource>().notNull(),
  visibility: text("visibility").$type<Visibility>().notNull().default("private"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("items_user_idx").on(t.userId), index("items_user_kind_idx").on(t.userId, t.kind)]);

/* ---------- relying parties (OIDC clients) ---------- */

export const clients = pgTable("clients", {
  id: text("id").primaryKey(),                   // client_id
  secretHash: text("secret_hash"),               // null for public clients (PKCE only)
  name: text("name").notNull(),
  website: text("website"),
  logoUrl: text("logo_url"),
  redirectUris: jsonb("redirect_uris").$type<string[]>().notNull().default([]),
  ownerUserId: text("owner_user_id").references(() => users.id, { onDelete: "set null" }),
  dynamic: boolean("dynamic").notNull().default(false), // registered via RFC 7591 without an owner
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("clients_owner_idx").on(t.ownerUserId)]);

/** What a person has agreed to share with one app. Item-level, revocable. */
export const grants = pgTable("grants", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  scopes: jsonb("scopes").$type<string[]>().notNull().default([]),
  itemIds: jsonb("item_ids").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("grants_user_client_idx").on(t.userId, t.clientId)]);

export const authCodes = pgTable("auth_codes", {
  id: text("id").primaryKey(),                   // sha256 of the code
  clientId: text("client_id").notNull(),
  userId: text("user_id").notNull(),
  grantId: text("grant_id").notNull(),
  redirectUri: text("redirect_uri").notNull(),
  scopes: jsonb("scopes").$type<string[]>().notNull(),
  codeChallenge: text("code_challenge"),
  codeChallengeMethod: text("code_challenge_method"),
  nonce: text("nonce"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
});

export const tokens = pgTable("tokens", {
  id: text("id").primaryKey(),                   // sha256 of the token
  kind: text("kind").$type<"access" | "refresh">().notNull(),
  clientId: text("client_id").notNull(),
  userId: text("user_id").notNull(),
  grantId: text("grant_id").notNull(),
  scopes: jsonb("scopes").$type<string[]>().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("tokens_grant_idx").on(t.grantId)]);

/** Every time context leaves the vault, it is written down. The person can read this list. */
export const accessLog = pgTable("access_log", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  clientId: text("client_id").notNull(),
  what: text("what").notNull(),                  // "userinfo" | "context" | "id_token"
  itemCount: text("item_count").notNull().default("0"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("access_log_user_idx").on(t.userId, t.createdAt)]);

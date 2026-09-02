// Applies ./drizzle/*.sql in order, tracking what ran in a __migrations table.
// Runs at build time on Vercel (DATABASE_URL is injected by the Neon integration).
import postgres from "postgres";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL not set — skipping (preview build without a database?)");
  process.exit(0);
}
const sql = postgres(url, {
  max: 1,
  onnotice: () => {},
  ssl: url.includes("localhost") || url.includes("127.0.0.1") ? undefined : "require",
});

await sql`create table if not exists __migrations (name text primary key, ran_at timestamptz not null default now())`;
const dir = path.resolve("drizzle");
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
const done = new Set((await sql`select name from __migrations`).map((r) => r.name));
for (const f of files) {
  if (done.has(f)) continue;
  const body = await readFile(path.join(dir, f), "utf8");
  const statements = body.split("--> statement-breakpoint").map((s) => s.trim()).filter(Boolean);
  await sql.begin(async (tx) => {
    for (const s of statements) await tx.unsafe(s);
    await tx`insert into __migrations (name) values (${f})`;
  });
  console.log("[migrate] applied", f);
}
console.log(`[migrate] up to date (${files.length} migration file(s))`);
await sql.end();

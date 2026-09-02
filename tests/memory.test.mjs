// node --test tests/  — the memory-export parser must be verbatim and shape-agnostic.
import test from "node:test";
import assert from "node:assert/strict";
// The importer module is server-only; re-implement the entry through a tiny shim that strips the guard.
import { readFile } from "node:fs/promises";
const src = (await readFile(new URL("../lib/importers.ts", import.meta.url), "utf8"));
const fn = src.slice(src.indexOf("export function parseMemoryExport"), src.indexOf("return { drafts: lines.slice"))
  .replace("export function parseMemoryExport(text: string, providerHint?: string): { drafts: Draft[]; provider: string } {", "function parseMemoryExport(text, providerHint) {")
  .replace(/: \[RegExp, string\]\[\]/, "").replace(/const lines: string\[\] = \[\];/, "const lines = [];").replace(/\(s: unknown\)/, "(s)").replace(/\(v: unknown, depth: number, keyed: boolean\)/, "(v, depth, keyed)")
  .replace(/v as Record<string, unknown>/, "v").replace(/let parsed: unknown = null;/, "let parsed = null;").replace(/const src: ItemSource = /, "const src = ");
const parse = new Function("PROVIDER_GUESS", "clean", "now", fn + ' return { drafts: lines.map((value) => ({ kind: "memory.note", value, source: src })), provider }; }; return parseMemoryExport;')(
  [[/chatgpt|openai/i, "chatgpt"], [/claude|anthropic/i, "claude"], [/gemini|google/i, "gemini"]],
  (s) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim() : ""), () => new Date().toISOString());

test("ChatGPT-style JSON array of {content}", () => {
  const r = parse(JSON.stringify({ source: "ChatGPT", memories: [{ content: "User prefers concise answers." }, { content: "User is building Protext." }] }));
  assert.equal(r.provider, "chatgpt");
  assert.deepEqual(r.drafts.map((d) => d.value), ["User prefers concise answers.", "User is building Protext."]);
});
test("plain text lines with bullets", () => {
  const r = parse("- Likes dark mode\n* Lives in Los Angeles\n1. Runs a venture studio", "claude");
  assert.deepEqual(r.drafts.map((d) => d.value), ["Likes dark mode", "Lives in Los Angeles", "Runs a venture studio"]);
  assert.equal(r.provider, "claude");
});
test("nested unknown shapes still find memory strings; short junk dropped", () => {
  const r = parse(JSON.stringify({ export: { items: [{ id: 1, text: "Prefers email over calls" }, { id: 2, text: "ok" }] } }));
  assert.deepEqual(r.drafts.map((d) => d.value), ["Prefers email over calls"]);
  assert.equal(r.provider, "ai-export");
});
test("nothing invented from an empty export", () => { assert.equal(parse("{}").drafts.length, 0); });

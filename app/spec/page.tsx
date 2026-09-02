import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { Footer, Nav } from "@/components/Chrome";

export const dynamic = "force-static";
export const metadata = { title: "PROTEXT/0.1 specification", description: "The open specification for signing in with context you own." };

export default async function Spec() {
  const md = await readFile(path.join(process.cwd(), "SPEC.md"), "utf8");
  const html = await marked.parse(md, { gfm: true });
  return (
    <>
      <Nav />
      <main className="wrap">
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", marginTop: "1rem" }} className="small">
          <a href="https://github.com/persist-ventures/protext/blob/main/SPEC.md">SPEC.md on GitHub</a>
          <a href="/.well-known/openid-configuration">openid-configuration</a>
          <a href="/.well-known/protext.json">protext.json</a>
          <a href="/.well-known/jwks.json">jwks.json</a>
        </div>
        <article className="spec" dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <Footer />
    </>
  );
}

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/auth";
import { CATEGORIES, categoriesForScopes, categoryOf, display, kindLabel, parseScopes, validScopes, type Category } from "@/lib/context";
import { ISSUER } from "@/lib/domain";
import { getClient, redirectAllowed } from "@/lib/oidc";
import {
  buildAuthorizationErrorUrl,
  findDuplicateQueryParam,
  isSafeHttpUrl,
  parsePromptParam,
  safeHostname,
  validateOpaqueParam,
  validatePkceAuthorizeParams,
} from "@/lib/oidc-protocol";
import { approve } from "./actions";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in with Protext" };

type Q = Record<string, string | string[] | undefined>;
const one = (q: Q, k: string) => { const v = q[k]; return Array.isArray(v) ? v[0] : v; };

const OAUTH_QUERY_KEYS = [
  "client_id",
  "redirect_uri",
  "response_type",
  "scope",
  "state",
  "nonce",
  "code_challenge",
  "code_challenge_method",
  "prompt",
] as const;

function bounce(redirectUri: string, error: string, description: string, state?: string | null): never {
  redirect(buildAuthorizationErrorUrl(redirectUri, { error, description, state, issuer: ISSUER }));
}

export default async function Authorize({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;

  // Reject duplicate client_id / redirect_uri before trusting redirect_uri (RFC 6749 §3.1 & §4.1.2.1)
  if (Array.isArray(q.client_id) || Array.isArray(q.redirect_uri)) {
    return (
      <Shell>
        <h2>Invalid authorization request.</h2>
        <p className="muted">Parameters <code>client_id</code> and <code>redirect_uri</code> must not be repeated. Developers: see <Link href="/developers">/developers</Link>.</p>
      </Shell>
    );
  }

  const clientId = one(q, "client_id") ?? "";
  const redirectUri = one(q, "redirect_uri") ?? "";
  const client = clientId ? await getClient(clientId) : null;

  // Errors about the client or redirect must NOT bounce to an unverified redirect_uri (RFC 6749 §4.1.2.1)
  if (!client || !redirectUri || !redirectAllowed(client, redirectUri)) {
    return (
      <Shell>
        <h2>This app isn&apos;t registered correctly.</h2>
        <p className="muted">
          {!client ? `Unknown client_id "${clientId}".` : `redirect_uri is not one of the URIs registered for ${client.name}.`} Developers: see <Link href="/developers">/developers</Link>.
        </p>
      </Shell>
    );
  }

  // Validate state first so error bounces never echo malformed/duplicated state
  if (Array.isArray(q.state)) {
    bounce(redirectUri, "invalid_request", "Duplicate parameter: state.");
  }
  const stateCheck = validateOpaqueParam(one(q, "state"), "state");
  if (!stateCheck.ok) {
    bounce(redirectUri, stateCheck.error, stateCheck.description);
  }
  const state = stateCheck.value;

  const dup = findDuplicateQueryParam(q, OAUTH_QUERY_KEYS);
  if (dup) {
    bounce(redirectUri, "invalid_request", `Duplicate parameter: ${dup}.`, state);
  }

  const nonceCheck = validateOpaqueParam(one(q, "nonce"), "nonce");
  if (!nonceCheck.ok) bounce(redirectUri, nonceCheck.error, nonceCheck.description, state);
  const nonce = nonceCheck.value;

  const promptCheck = parsePromptParam(one(q, "prompt"));
  if (!promptCheck.ok) bounce(redirectUri, promptCheck.error, promptCheck.description, state);
  const prompts = promptCheck.prompts;

  const responseType = one(q, "response_type");
  const scopes = parseScopes(one(q, "scope"));
  if (responseType !== "code") bounce(redirectUri, "unsupported_response_type", "Only response_type=code is supported.", state);
  if (!scopes.includes("openid")) bounce(redirectUri, "invalid_scope", "scope must include openid.", state);
  if (!validScopes(scopes)) bounce(redirectUri, "invalid_scope", "Unknown scope. Known: openid profile email offline_access context:<category> context:*", state);

  const pkce = validatePkceAuthorizeParams({
    isPublicClient: !client.secretHash,
    codeChallenge: one(q, "code_challenge"),
    codeChallengeMethod: one(q, "code_challenge_method"),
  });
  if (!pkce.ok) bounce(redirectUri, pkce.error, pkce.description, state);

  const user = await getUser();
  if (!user) {
    if (prompts.has("none")) {
      bounce(redirectUri, "login_required", "End-user authentication is required.", state);
    }
    const here = "/oidc/authorize?" + new URLSearchParams(Object.entries(q).flatMap(([k, v]) => (v == null ? [] : [[k, Array.isArray(v) ? v[0] : v]]))).toString();
    redirect(`/login?next=${encodeURIComponent(here)}&for=${encodeURIComponent(client.name)}`);
  }

  const cats = categoriesForScopes(scopes);
  const rows = await db.select().from(schema.items).where(eq(schema.items.userId, user.id)).orderBy(schema.items.kind, schema.items.createdAt);
  const items = rows.filter((r) => { const c = categoryOf(r.kind); return c && cats.has(c); });
  const [existing] = await db.select().from(schema.grants).where(and(eq(schema.grants.userId, user.id), eq(schema.grants.clientId, client.id))).limit(1);

  const coversScopes = Boolean(existing && scopes.every((s) => existing.scopes.includes(s)));

  if (prompts.has("none") && !coversScopes) {
    bounce(redirectUri, "consent_required", "User consent is required for the requested scopes.", state);
  }

  // SSO: an app the person already approved for these scopes goes straight through, unless it asks to re-consent.
  if (existing && coversScopes && !prompts.has("consent") && !prompts.has("login")) {
    const fd = new FormData();
    fd.set("client_id", client.id);
    fd.set("redirect_uri", redirectUri);
    fd.set("scope", scopes.join(" "));
    if (state) fd.set("state", state);
    if (pkce.challenge) fd.set("code_challenge", pkce.challenge);
    if (pkce.method) fd.set("code_challenge_method", pkce.method);
    if (nonce) fd.set("nonce", nonce);
    for (const i of existing.itemIds) fd.append("item", i);
    await approve(fd);
  }

  const prior = new Set(existing?.itemIds ?? []);
  const checked = (kind: string, itemId: string) => (existing ? prior.has(itemId) : !kind.startsWith("memory."));
  const byCat = new Map<Category, typeof items>();
  for (const it of items) { const c = categoryOf(it.kind)!; byCat.set(c, [...(byCat.get(c) ?? []), it]); }

  const websiteHost = safeHostname(client.website);
  const safeLogo = isSafeHttpUrl(client.logoUrl) ? client.logoUrl : null;
  const cancelUrl = buildAuthorizationErrorUrl(redirectUri, {
    error: "access_denied",
    description: "The person declined the request.",
    state,
    issuer: ISSUER,
  });

  return (
    <Shell>
      <div style={{ display: "flex", alignItems: "center", gap: ".8rem", marginBottom: "1rem" }}>
        {safeLogo ? <img src={safeLogo} alt="" width={40} height={40} style={{ borderRadius: 10 }} /> : <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--bg-2)", display: "grid", placeItems: "center", fontWeight: 700 }}>{client.name.slice(0, 1).toUpperCase()}</div>}
        <div>
          <h2 style={{ fontSize: "1.3rem" }}>{client.name} wants your context</h2>
          <div className="small muted">{websiteHost ?? (client.dynamic ? "self-registered app" : "registered app")} · signing in as <b className="mono">@{user.handle}</b></div>
        </div>
      </div>
      <p className="small muted">Everything below is what {client.name} asked for and you have. Untick anything. Nothing else leaves your vault, and you can revoke this later under <Link href="/me/apps">Apps</Link>.</p>
      <form action={approve}>
        <input type="hidden" name="client_id" value={client.id} />
        <input type="hidden" name="redirect_uri" value={redirectUri} />
        <input type="hidden" name="scope" value={scopes.join(" ")} />
        {state && <input type="hidden" name="state" value={state} />}
        {pkce.challenge && <input type="hidden" name="code_challenge" value={pkce.challenge} />}
        {pkce.method && <input type="hidden" name="code_challenge_method" value={pkce.method} />}
        {nonce && <input type="hidden" name="nonce" value={nonce} />}
        {Array.from(cats).map((c) => (
          <div key={c} className="card" style={{ marginTop: ".8rem", padding: ".9rem 1.1rem" }}>
            <div className="eyebrow" style={{ marginBottom: ".3rem" }}>{CATEGORIES[c].label}</div>
            {(byCat.get(c) ?? []).length === 0 ? <div className="small muted">You have nothing here yet. <Link href="/me">Add some</Link> — or continue without.</div> : null}
            {(byCat.get(c) ?? []).map((it) => (
              <label key={it.id} className="item" style={{ cursor: "pointer" }}>
                <input type="checkbox" name="item" value={it.id} defaultChecked={checked(it.kind, it.id)} className="chk" />
                <div><div className="kind">{kindLabel(it.kind)}</div><div className="val">{display(it.value)}</div><div className="src">from {it.source.provider}</div></div>
                <span />
              </label>
            ))}
          </div>
        ))}
        <div style={{ display: "flex", gap: ".6rem", marginTop: "1.2rem", alignItems: "center", flexWrap: "wrap" }}>
          <button className="btn accent" type="submit">Continue to {client.name}</button>
          <a className="btn ghost" href={cancelUrl}>Cancel</a>
          <span className="hint" style={{ marginLeft: "auto" }}>scopes: <code>{scopes.join(" ")}</code></span>
        </div>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="wrap" style={{ maxWidth: 640, padding: "2.5rem 1.25rem" }}>
      <div className="wordmark" style={{ marginBottom: "1.5rem" }}><i /> PROTEXT</div>
      {children}
    </main>
  );
}

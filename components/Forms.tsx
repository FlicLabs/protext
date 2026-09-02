"use client";

import { useActionState, useEffect, useState } from "react";
import { login, signup, addItem, previewImport, registerClient, saveDrafts, type ActionState } from "@/app/actions";
import { CATEGORIES, KINDS, display, kindLabel } from "@/lib/context";

export function ClaimForm({ initialHandle = "" }: { initialHandle?: string }) {
  const [state, action, pending] = useActionState(signup, null as ActionState);
  const [handle, setHandle] = useState(initialHandle);
  const [check, setCheck] = useState<{ available: boolean; reason?: string } | null>(null);
  useEffect(() => {
    const h = handle.trim().toLowerCase().replace(/^@/, "");
    if (!h) { setCheck(null); return; }
    const t = setTimeout(() => fetch(`/api/v0/check?handle=${encodeURIComponent(h)}`).then((r) => r.json()).then(setCheck).catch(() => setCheck(null)), 250);
    return () => clearTimeout(t);
  }, [handle]);
  return (
    <form action={action} className="card" style={{ display: "grid", gap: ".9rem" }}>
      <div className="field">
        <label htmlFor="handle">Your handle</label>
        <div style={{ display: "flex", alignItems: "center", gap: ".4rem" }}>
          <span className="mono muted">protext.org/</span>
          <input id="handle" name="handle" type="text" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="you" value={handle} onChange={(e) => setHandle(e.target.value)} required autoFocus />
        </div>
        {check && (check.available ? <span className="ok">@{handle.toLowerCase().replace(/^@/, "")} is yours if you want it.</span> : <span className="error">{check.reason}</span>)}
      </div>
      <div className="field"><label htmlFor="name">Name <span className="muted">(optional — becomes your first context item)</span></label><input id="name" name="name" type="text" autoComplete="name" /></div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required /><span className="hint">8+ characters. Passkeys are on the roadmap (spec §9).</span></div>
      {state?.error && <div className="error">{state.error}</div>}
      <button className="btn accent" disabled={pending} type="submit">{pending ? "Claiming…" : "Claim it"}</button>
      <span className="hint">Already here? <a href="/login">Log in</a>.</span>
    </form>
  );
}

export function LoginForm({ next, forApp }: { next?: string; forApp?: string }) {
  const [state, action, pending] = useActionState(login, null as ActionState);
  return (
    <form action={action} className="card" style={{ display: "grid", gap: ".9rem" }}>
      {forApp && <div className="small" style={{ background: "var(--bg-2)", padding: ".6rem .8rem", borderRadius: 8 }}>Log in to continue to <b>{forApp}</b>. You'll choose what it gets on the next screen.</div>}
      {next && <input type="hidden" name="next" value={next} />}
      <div className="field"><label htmlFor="who">Handle or email</label><input id="who" name="who" type="text" autoComplete="username" autoCapitalize="none" required autoFocus /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      {state?.error && <div className="error">{state.error}</div>}
      <button className="btn accent" disabled={pending} type="submit">{pending ? "…" : "Log in"}</button>
      <span className="hint">New? <a href={`/claim${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Claim a handle</a>.</span>
    </form>
  );
}

export function AddItemForm() {
  const [state, action, pending] = useActionState(addItem, null as ActionState);
  const [kind, setKind] = useState("work.building");
  const def = KINDS[kind];
  const isSocial = kind === "link.social";
  return (
    <form action={action} style={{ display: "grid", gap: ".7rem" }}>
      <div className="field">
        <label htmlFor="kind">What kind of thing</label>
        <select id="kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
          {Object.entries(CATEGORIES).map(([c, v]) => (
            <optgroup key={c} label={v.label}>{Object.keys(KINDS).filter((k) => k.startsWith(c + ".")).map((k) => <option key={k} value={k}>{KINDS[k].label}</option>)}</optgroup>
          ))}
        </select>
      </div>
      {isSocial && <div className="field"><label htmlFor="label">Platform</label><input id="label" name="label" type="text" placeholder="Twitter, LinkedIn, GitHub…" /></div>}
      <div className="field">
        <label htmlFor="value">{def?.label ?? "Value"}</label>
        {def?.input === "textarea" ? <textarea id="value" name="value" required /> : <input id="value" name="value" type={def?.input === "email" ? "email" : def?.input === "tel" ? "tel" : "text"} inputMode={def?.input === "url" ? "url" : undefined} placeholder={def?.input === "url" ? "example.com or https://…" : undefined} required />}
      </div>
      <label className="small" style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><input type="checkbox" name="public" /> Show on my public page</label>
      {state?.error && <div className="error">{state.error}</div>}
      {state?.ok && <div className="ok">{state.ok}</div>}
      <button className="btn sm" disabled={pending} type="submit">{pending ? "…" : "Add to my context"}</button>
    </form>
  );
}

export function ImportForm() {
  const [state, action, pending] = useActionState(previewImport, null as ActionState);
  const [source, setSource] = useState<"teammeet" | "americaco" | "memory">("teammeet");
  const drafts = state?.drafts;
  if (drafts?.length) {
    return (
      <form action={saveDrafts} style={{ display: "grid", gap: ".6rem" }}>
        <input type="hidden" name="drafts" value={JSON.stringify(drafts)} />
        <div className="small">Found <b>{drafts.length}</b> items at <b>{state?.provider}</b>. Everything starts private. Untick what you don't want.</div>
        <div className="card" style={{ padding: ".4rem 1rem", maxHeight: 420, overflow: "auto" }}>
          {drafts.map((d, i) => (
            <label key={i} className="item" style={{ cursor: "pointer" }}>
              <input type="checkbox" name="keep" value={i} defaultChecked className="chk" />
              <div><div className="kind">{kindLabel(d.kind)}</div><div className="val">{display(d.value)}</div></div>
              <span />
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: ".5rem" }}>
          <button className="btn accent sm" type="submit">Save selected</button>
          <a className="btn ghost sm" href="/me">Discard</a>
        </div>
      </form>
    );
  }
  return (
    <form action={action} style={{ display: "grid", gap: ".7rem" }}>
      <div className="tabs" role="tablist">
        {([["teammeet", "TeamMeet"], ["americaco", "America.co"], ["memory", "AI memory export"]] as const).map(([k, l]) => (
          <button key={k} type="button" className={source === k ? "on" : ""} onClick={() => setSource(k)}>{l}</button>
        ))}
      </div>
      <input type="hidden" name="source" value={source} />
      {source === "teammeet" && (
        <div className="field"><label htmlFor="tm">Your TeamMeet handle</label><div style={{ display: "flex", alignItems: "center", gap: ".4rem" }}><span className="mono muted small">teammeet.io/</span><input id="tm" name="handle" type="text" placeholder="you" required /></div>
          <span className="hint">Pulls the profile items you have <i>published</i> there — building, problem, looking for, can help with — each attributed to your own microphone. Drafts you haven't published never leave TeamMeet.</span></div>
      )}
      {source === "americaco" && (
        <div className="field"><label htmlFor="ac">Your America.co handle</label><div style={{ display: "flex", alignItems: "center", gap: ".4rem" }}><span className="mono muted small">america.co/</span><input id="ac" name="handle" type="text" placeholder="you" required /></div>
          <span className="hint">Name, headline, bio, photo and the links on your page.</span></div>
      )}
      {source === "memory" && (
        <>
          <div className="field"><label htmlFor="prov">Which assistant</label>
            <select id="prov" name="provider" defaultValue=""><option value="">Detect from the file</option><option value="chatgpt">ChatGPT</option><option value="claude">Claude</option><option value="gemini">Gemini</option><option value="other">Other</option></select></div>
          <div className="field"><label htmlFor="mem">Paste the memory export</label><textarea id="mem" name="text" placeholder='ChatGPT: Settings → Personalization → Memory → Export (JSON). Claude: Settings → Memory → copy. Gemini: "Saved info". Or just paste lines of text.' style={{ minHeight: 160 }} required /></div>
          <span className="hint">Every line becomes a <code>memory.note</code> exactly as written. Nothing is summarised or inferred.</span>
        </>
      )}
      {state?.error && <div className="error">{state.error}</div>}
      <button className="btn sm" disabled={pending} type="submit">{pending ? "Looking…" : "Preview what's there"}</button>
    </form>
  );
}

export function RegisterClientForm() {
  const [state, action, pending] = useActionState(registerClient, null as ActionState);
  return (
    <form action={action} style={{ display: "grid", gap: ".7rem" }}>
      <div className="field"><label htmlFor="cn">App name</label><input id="cn" name="name" type="text" required /></div>
      <div className="field"><label htmlFor="cw">Website</label><input id="cw" name="website" type="url" placeholder="https://" /></div>
      <div className="field"><label htmlFor="cr">Redirect URIs <span className="muted">(one per line)</span></label><textarea id="cr" name="redirect_uris" placeholder={"https://yourapp.com/auth/protext/callback\nhttp://localhost:3000/callback"} required /></div>
      <label className="small" style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><input type="checkbox" name="confidential" /> Server-side app (issue a client secret). Leave off for browser/mobile apps — they use PKCE.</label>
      {state?.error && <div className="error">{state.error}</div>}
      {state?.ok && <pre style={{ whiteSpace: "pre-wrap" }}>{state.ok}</pre>}
      <button className="btn sm" disabled={pending} type="submit">{pending ? "…" : "Register app"}</button>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";

type Bundle = { handle: string; items: { kind: string; value: unknown; source: { provider: string } }[] };
type TokenResponse = { id_token: string; access_token: string; scope: string; context: Bundle };

declare global { interface Window { Protext?: { signIn: (o: object) => Promise<void>; handleCallback: (o: object) => Promise<TokenResponse | null>; fill: (b: Bundle, root?: ParentNode) => number } } }

const SCOPE = "openid profile email context:work context:link context:interest";

export function DemoClient({ clientId, issuer }: { clientId: string; issuer: string }) {
  const [res, setRes] = useState<TokenResponse | null>(null);
  const [filled, setFilled] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<"context" | "id_token">("context");

  useEffect(() => {
    let tries = 0;
    const t = setInterval(() => {
      if (!window.Protext) { if (++tries > 50) clearInterval(t); return; }
      clearInterval(t);
      window.Protext.handleCallback({ clientId }).then((r) => {
        if (!r) return;
        const n = window.Protext!.fill(r.context, document.getElementById("demo-form")!);
        setRes(r); setFilled(n);
      }).catch((e: Error) => setErr(e.message));
    }, 100);
    return () => clearInterval(t);
  }, [clientId]);

  const decode = (jwt: string) => { try { return JSON.stringify(JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))), null, 2); } catch { return jwt; } };

  return (
    <div className="grid2" style={{ marginTop: "1.5rem", alignItems: "start" }}>
      <form id="demo-form" className="card" style={{ display: "grid", gap: ".8rem" }} onSubmit={(e) => e.preventDefault()}>
        <div className="eyebrow">Join Lighthouse — a Sunday gathering</div>
        <button type="button" className="protext-btn" data-vital-event="signup_started" data-vital-path="/demo" onClick={() => { setErr(null); window.Protext?.signIn({ clientId, scope: SCOPE }); }}><i /> Sign in with Protext</button>
        {filled !== null && <div className="ok">Filled {filled} fields from your vault. Every one of them was ticked by you a moment ago.</div>}
        {err && <div className="error">{err}</div>}
        <div className="field"><label>Name</label><input type="text" data-protext="identity.name" placeholder="—" /></div>
        <div className="field"><label>Email</label><input type="email" data-protext="contact.email" placeholder="—" /></div>
        <div className="field"><label>Website</label><input type="url" data-protext="link.website" placeholder="—" /></div>
        <div className="field"><label>What are you building?</label><textarea data-protext="work.building" placeholder="—" /></div>
        <div className="field"><label>What are you looking for?</label><textarea data-protext="work.looking-for" placeholder="—" /></div>
        <div className="field"><label>What can you help with?</label><textarea data-protext="work.can-help-with" placeholder="—" /></div>
        <div className="field"><label>About you</label><textarea data-protext="identity.bio" placeholder="—" /></div>
        <button className="btn" type="submit" disabled>Apply (demo — goes nowhere)</button>
      </form>
      <div style={{ display: "grid", gap: "1rem" }}>
        <div className="card">
          <div className="eyebrow" style={{ marginBottom: ".5rem" }}>The whole integration</div>
          <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{`<script src="${issuer}/sdk.js"
  data-client-id="YOUR_CLIENT_ID"
  data-scope="${SCOPE}"></script>

<button data-protext-signin></button>

<input data-protext="identity.name">
<input data-protext="contact.email">
<textarea data-protext="work.building"></textarea>`}</pre>
        </div>
        {res && (
          <div className="card">
            <div className="tabs" style={{ marginBottom: ".6rem" }}>
              <button type="button" className={tab === "context" ? "on" : ""} data-vital-event="tool_used" data-vital-path="/demo/context" onClick={() => setTab("context")}>context (what you got)</button>
              <button type="button" className={tab === "id_token" ? "on" : ""} data-vital-event="tool_used" data-vital-path="/demo/id-token" onClick={() => setTab("id_token")}>id_token (decoded)</button>
            </div>
            <pre style={{ margin: 0, maxHeight: 480, overflow: "auto" }}>{tab === "context" ? JSON.stringify(res.context, null, 2) : decode(res.id_token)}</pre>
            <div className="hint" style={{ marginTop: ".5rem" }}>Scopes granted: <code>{res.scope}</code>. Revoke this app any time under <a href="/me/apps">Apps</a>.</div>
          </div>
        )}
      </div>
    </div>
  );
}

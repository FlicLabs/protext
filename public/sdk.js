/*! Protext SDK 0.1 — MIT — https://protext.org/developers
 *  Browser-side "Sign in with Protext" for public clients (PKCE, no secret).
 *
 *  <script src="https://protext.org/sdk.js" data-client-id="px_…" data-scope="openid profile email context:work"></script>
 *  <button data-protext-signin>Sign in with Protext</button>
 *  <input data-protext="identity.name">   ← fills itself after sign-in
 *
 *  or from code:  Protext.signIn({clientId, scope}); const r = await Protext.handleCallback({clientId}); Protext.fill(r.context);
 */
(function () {
  var me = document.currentScript;
  var ISSUER = ((me && me.getAttribute("data-issuer")) || (me && me.src ? new URL(me.src).origin : "https://protext.org")).replace(/\/+$/, "");
  var KEY = "protext:pkce";

  function b64url(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function rand(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return b64url(a); }
  function sha256(s) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); }
  function here() { var u = new URL(location.href); u.search = ""; u.hash = ""; return u.toString(); }
  function decodeJwtPayload(jwt) {
    if (typeof jwt !== "string") return null;
    var parts = jwt.split(".");
    if (parts.length !== 3) return null;
    try {
      var b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      return JSON.parse(atob(b64));
    } catch (_) { return null; }
  }
  function isSafeHttpUrl(s) {
    if (typeof s !== "string") return false;
    try { var u = new URL(s); return u.protocol === "https:" || u.protocol === "http:"; } catch (_) { return false; }
  }

  var Protext = {
    issuer: ISSUER,

    /** Redirects to the consent screen. Resolves nothing — the page navigates away. */
    signIn: function (o) {
      o = o || {};
      if (!o.clientId || typeof o.clientId !== "string") return Promise.reject(new Error("clientId is required"));
      var issuer = (o.issuer || ISSUER).replace(/\/+$/, "");
      var verifier = rand(48), state = rand(24), nonce = o.nonce || rand(16);
      var redirectUri = o.redirectUri || here();
      return sha256(verifier).then(function (h) {
        sessionStorage.setItem(KEY, JSON.stringify({
          verifier: verifier,
          state: state,
          nonce: nonce,
          redirectUri: redirectUri,
          clientId: o.clientId,
          issuer: issuer,
        }));
        var u = new URL(issuer + "/oidc/authorize");
        u.searchParams.set("client_id", o.clientId);
        u.searchParams.set("redirect_uri", redirectUri);
        u.searchParams.set("response_type", "code");
        u.searchParams.set("scope", o.scope || "openid profile email");
        u.searchParams.set("state", state);
        u.searchParams.set("nonce", nonce);
        u.searchParams.set("code_challenge", b64url(h));
        u.searchParams.set("code_challenge_method", "S256");
        if (o.prompt) u.searchParams.set("prompt", o.prompt);
        location.assign(u.toString());
      });
    },

    /** On the redirect page: exchanges ?code for tokens + context. Resolves null when there is no code in the URL. */
    handleCallback: function (o) {
      o = o || {};
      var q = new URLSearchParams(location.search);
      var saved = {}; try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (_) {}
      var expectedIssuer = (o.issuer || saved.issuer || ISSUER).replace(/\/+$/, "");
      var iss = q.get("iss");
      if (q.get("error")) {
        if (!saved.state || saved.state === q.get("state")) sessionStorage.removeItem(KEY);
        var err = new Error(q.get("error_description") || q.get("error"));
        err.code = q.get("error");
        Protext._clean();
        return Promise.reject(err);
      }
      var code = q.get("code"); if (!code) return Promise.resolve(null);
      if (iss && iss !== expectedIssuer) {
        sessionStorage.removeItem(KEY); Protext._clean();
        return Promise.reject(new Error("issuer mismatch — aborting sign-in"));
      }
      if (!saved.verifier || !saved.state || saved.state !== q.get("state")) {
        return Promise.reject(new Error("state mismatch — start the sign-in again"));
      }
      var clientId = o.clientId || saved.clientId;
      if (!clientId || (o.clientId && saved.clientId && o.clientId !== saved.clientId)) {
        sessionStorage.removeItem(KEY); Protext._clean();
        return Promise.reject(new Error("client_id mismatch — start the sign-in again"));
      }
      var body = new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: saved.redirectUri,
        client_id: clientId,
        code_verifier: saved.verifier,
      });
      return fetch(expectedIssuer + "/oidc/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: body,
      }).then(function (r) {
        return r.text().then(function (txt) {
          var j = null; try { j = JSON.parse(txt); } catch (_) {}
          return { ok: r.ok, status: r.status, json: j };
        });
      }).then(function (res) {
        sessionStorage.removeItem(KEY); Protext._clean();
        var j = res.json;
        if (!res.ok || !j) {
          var e = new Error((j && (j.error_description || j.error)) || ("Token exchange failed (HTTP " + res.status + ")"));
          e.code = (j && j.error) || "token_error";
          throw e;
        }
        if (j.error) { var e2 = new Error(j.error_description || j.error); e2.code = j.error; throw e2; }
        if (j.id_token) {
          var payload = decodeJwtPayload(j.id_token);
          if (!payload) throw new Error("malformed id_token");
          if (payload.iss !== expectedIssuer) throw new Error("id_token issuer mismatch");
          var audOk = Array.isArray(payload.aud) ? payload.aud.indexOf(clientId) !== -1 : payload.aud === clientId;
          if (!audOk) throw new Error("id_token audience mismatch");
          if (saved.nonce && payload.nonce !== saved.nonce) throw new Error("id_token nonce mismatch");
        }
        Protext.last = j;
        return j;
      });
    },

    /** Fetches the live bundle again with an access token (a grant keeps working until revoked). */
    context: function (accessToken, issuerOverride) {
      var issuer = (issuerOverride || ISSUER).replace(/\/+$/, "");
      return fetch(issuer + "/api/v0/context", { headers: { authorization: "Bearer " + accessToken } }).then(function (r) {
        return r.text().then(function (txt) {
          var j = null; try { j = JSON.parse(txt); } catch (_) {}
          if (!r.ok || !j) {
            var e = new Error((j && (j.error_description || j.error)) || ("Context request failed (HTTP " + r.status + ")"));
            e.code = (j && j.error) || "context_error";
            throw e;
          }
          return j;
        });
      });
    },

    /** First item of a kind, as a string. */
    get: function (bundle, kind) {
      var items = (bundle && bundle.items) || [];
      for (var i = 0; i < items.length; i++) if (items[i].kind === kind) return Protext._str(items[i].value);
      return "";
    },
    /** Every item of a kind, as strings. */
    all: function (bundle, kind) {
      return ((bundle && bundle.items) || []).filter(function (i) { return i.kind === kind; }).map(function (i) { return Protext._str(i.value); });
    },

    /** Fills every [data-protext="<kind>"] field under root. Multi-valued kinds are joined with newlines. Returns the number filled. */
    fill: function (bundle, root) {
      root = root || document; var n = 0;
      var els = root.querySelectorAll("[data-protext]");
      for (var i = 0; i < els.length; i++) {
        var el = els[i], kind = el.getAttribute("data-protext"), vals = Protext.all(bundle, kind);
        if (!vals.length) continue;
        var v = vals.length > 1 && (el.tagName === "TEXTAREA") ? vals.join("\n") : vals[0];
        if ("value" in el) { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }
        else if (el.tagName === "IMG") { if (!isSafeHttpUrl(v)) continue; el.src = v; }
        else el.textContent = v;
        el.setAttribute("data-protext-filled", "1"); n++;
      }
      return n;
    },

    _str: function (v) { if (v == null) return ""; if (typeof v === "string") return v; if (typeof v === "object" && v.url) return v.url; return JSON.stringify(v); },
    _clean: function () { try { history.replaceState(null, "", here()); } catch (_) {} },
  };

  window.Protext = Protext;

  // Declarative mode: the script tag carries the config.
  if (me && me.getAttribute("data-client-id")) {
    var cfg = { clientId: me.getAttribute("data-client-id"), scope: me.getAttribute("data-scope") || "openid profile email", redirectUri: me.getAttribute("data-redirect-uri") || undefined };
    function wire() {
      var btns = document.querySelectorAll("[data-protext-signin]");
      for (var i = 0; i < btns.length; i++) (function (b) {
        if (!b.hasChildNodes()) { b.className += " protext-btn"; b.innerHTML = "<i></i> Sign in with Protext"; }
        b.addEventListener("click", function (ev) { ev.preventDefault(); Protext.signIn(cfg); });
      })(btns[i]);
      Protext.handleCallback(cfg).then(function (r) {
        if (!r) return;
        Protext.fill(r.context);
        document.dispatchEvent(new CustomEvent("protext:signed-in", { detail: r }));
      }).catch(function (e) { document.dispatchEvent(new CustomEvent("protext:error", { detail: e })); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
  }
})();

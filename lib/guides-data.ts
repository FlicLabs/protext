export type GuideFaq = {
  question: string;
  answer: string;
};

export type GuideTable = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type GuideDoc = {
  slug: string;
  eyebrow: string;
  title: string;
  metaTitle: string;
  description: string;
  quickAnswerLead: string;
  quickAnswerDetail: string;
  specRefs: string[];
  table: GuideTable;
  codeTitle: string;
  codeCaption: string;
  code: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
  relatedSlugs: string[];
};

export const GUIDES_HUB_FAQS: GuideFaq[] = [
  {
    question: "What do the Protext developer guides cover?",
    answer:
      "The nine Protext guides document every part of the PROTEXT/0.1 specification and reference provider: OpenID Connect Core and OAuth 2.1 PKCE (S256), context bundles and category scopes, the zero-secret browser SDK (/sdk.js), RFC 7591 dynamic client registration, RS256 signed context_token verification via JWKS, item-level consent and provenance receipts, AI memory and profile importers, live grant reads and RFC 7009 revocation, and self-hosting a provider.",
  },
  {
    question: "Do I need a custom authentication library to integrate Protext?",
    answer:
      "No. PROTEXT/0.1 is a profile of OpenID Connect Core using the authorization code flow with PKCE (S256). Any standard OIDC library or relying party can point at https://protext.org/.well-known/openid-configuration to authenticate users and receive standard ID token claims, while Protext-aware apps also read the consented context bundle.",
  },
  {
    question: "Which specification version are these guides grounded in?",
    answer:
      "Every endpoint, scope, item kind, token lifetime, and wire format in these guides reflects PROTEXT/0.1 (Draft 0.1, MIT license) as published in SPEC.md and implemented by the open-source reference provider at https://protext.org.",
  },
  {
    question: "Can browser-only apps integrate Sign in with Protext without a backend?",
    answer:
      "Yes. Public clients register via RFC 7591 with token_endpoint_auth_method set to none (the default) and use /sdk.js with OAuth 2.1 PKCE (S256). The SDK handles code_verifier generation in sessionStorage, token exchange at /oidc/token, declarative form autofill via data-protext attributes, and dispatches the protext:signed-in event.",
  },
  {
    question: "How is user privacy protected when apps request context scopes?",
    answer:
      "Relying parties only request category scopes such as context:work or context:memory, never raw transcripts. On the consent screen the person ticks or unticks individual items, memory.* items default to unchecked on a new grant, and every item starts private inside the vault until explicitly granted or marked public.",
  },
  {
    question: "Are the Protext developer guides available in languages other than English?",
    answer:
      "Yes. Alongside the full English guide hub at /guides, Protext publishes localized developer hubs in Spanish, Portuguese, French, German, Japanese, Korean, Hindi, Indonesian, and Turkish under /lang.",
  },
];

export const GUIDES: GuideDoc[] = [
  {
    slug: "oidc-pkce-integration",
    eyebrow: "Guide 01 · OIDC & OAuth 2.1",
    title: "OpenID Connect & OAuth 2.1 PKCE Integration",
    metaTitle: "OIDC & OAuth 2.1 PKCE Integration Guide",
    description:
      "Integrate Sign in with Protext using OpenID Connect Core discovery, OAuth 2.1 authorization code flow with S256 PKCE, RFC 9207 iss checks, and RS256 ID tokens.",
    quickAnswerLead:
      "Protext implements the OpenID Connect Core authorization code flow with OAuth 2.1 PKCE (S256) and standard discovery at /.well-known/openid-configuration.",
    quickAnswerDetail:
      "Implicit, hybrid, and resource owner password grants are not supported. Public clients must send code_challenge with code_challenge_method=S256, authorization codes expire in 300 seconds and are single-use with replay revocation, and POST /oidc/token returns both id_token and the consented context bundle in one round-trip.",
    specRefs: ["SPEC.md §6", "SPEC.md §6.1", "SPEC.md §6.2", "SPEC.md §8", "SPEC.md §9"],
    table: {
      caption: "PROTEXT/0.1 OIDC & OAuth 2.1 endpoints and security parameters",
      headers: ["Parameter / Endpoint", "Value on protext.org", "Spec requirement"],
      rows: [
        ["Discovery", "GET /.well-known/openid-configuration", "Publishes OIDC metadata plus protext_context_endpoint and protext_metadata (§8)"],
        ["Authorization", "GET /oidc/authorize", "response_type=code, exact redirect_uri match (RFC 8252 loopback ports allowed), state, PKCE S256 (§6.1)"],
        ["Authorization redirect", "code, state, iss", "Includes RFC 9207 iss parameter for issuer mix-up defense (§6.1)"],
        ["Token exchange", "POST /oidc/token", "grant_type=authorization_code or refresh_token; Cache-Control: no-store (§6.2)"],
        ["Code lifetime & replay", "300 seconds (5 min), single-use", "Presenting a code twice revokes every token minted from its grant (§6.2, §9)"],
        ["Token lifetimes", "access_token: 3600s · id_token: 3600s · refresh_token: 90d", "Opaque access/refresh tokens stored as SHA-256 hashes; refresh tokens rotate (§6.3, §9)"],
      ],
    },
    codeTitle: "Minimal Node.js relying party using OIDC discovery, PKCE S256, and jose",
    codeCaption: "Adapted directly from examples/node-relying-party/server.mjs in the Protext repository.",
    code: `import { createHash, randomBytes } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

const ISSUER = "https://protext.org";
const disc = await (await fetch(\`\${ISSUER}/.well-known/openid-configuration\`)).json();
const jwks = createRemoteJWKSet(new URL(disc.jwks_uri));

// 1. Build the authorization URL with S256 PKCE
const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const authUrl = new URL(disc.authorization_endpoint);
authUrl.searchParams.set("client_id", process.env.PROTEXT_CLIENT_ID);
authUrl.searchParams.set("redirect_uri", "http://localhost:4000/cb");
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("scope", "openid profile email context:work offline_access");
authUrl.searchParams.set("state", randomBytes(12).toString("base64url"));
authUrl.searchParams.set("code_challenge", challenge);
authUrl.searchParams.set("code_challenge_method", "S256");

// 2. Exchange the code and verify the RS256 id_token
const tok = await (await fetch(disc.token_endpoint, {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: "http://localhost:4000/cb",
    client_id: process.env.PROTEXT_CLIENT_ID,
    client_secret: process.env.PROTEXT_CLIENT_SECRET,
    code_verifier: verifier,
  }),
})).json();

const { payload } = await jwtVerify(tok.id_token, jwks, {
  issuer: ISSUER,
  audience: process.env.PROTEXT_CLIENT_ID,
});
// tok.context holds the consented PROTEXT/0.1 bundle`,
    sections: [
      {
        heading: "How standard OIDC clients work with zero Protext-specific code",
        paragraphs: [
          "PROTEXT/0.1 maps well-known vault items onto standard OpenID Connect claims automatically. When a person consents to identity.name, identity.handle, identity.avatar, contact.email, contact.phone, link.website, identity.birthdate, or pref.timezone, the reference provider derives standard OIDC claims (name, preferred_username, picture, email, phone_number, website, birthdate, zoneinfo) inside both the RS256 id_token and GET /oidc/userinfo.",
          "In addition to standard claims, id_token and /oidc/userinfo include protext_handle and protext_url, and /oidc/token returns context and context_token inline so Protext-aware applications do not need an extra network round-trip after login.",
        ],
      },
      {
        heading: "PKCE, redirect URI rules, and replay detection",
        paragraphs: [
          "Public clients registered with token_endpoint_auth_method set to none must provide PKCE using code_challenge_method=S256; plain PKCE is rejected. Confidential clients authenticate with either HTTP Basic (client_secret_basic) or form body parameters (client_secret_post), and PKCE is recommended for confidential clients as well.",
          "Redirect URIs are matched strictly against registered URIs. For local development, loopback URLs on localhost or 127.0.0.1 permit any port while preserving hostname and pathname per RFC 8252 §7.3. If an authorization code is submitted a second time, /oidc/token deletes every access and refresh token minted from that grant and returns invalid_grant.",
        ],
        bullets: [
          "Always verify the returned state parameter and confirm iss matches https://protext.org (RFC 9207).",
          "Use prompt=consent when you explicitly want the user to revisit item checkboxes even if an existing grant already covers the requested scopes.",
          "Treat contact.email carefully: Protext 0.1 emits email_verified: false because the reference provider does not verify email ownership before releasing the claim (§9).",
        ],
      },
    ],
    faqs: [
      {
        question: "Which OAuth 2.1 and OIDC grant types does Protext support?",
        answer:
          "Protext supports authorization_code (with mandatory S256 PKCE for public clients) and refresh_token (when offline_access is requested). Implicit, hybrid, and password grants are explicitly unsupported under SPEC.md §6.",
      },
      {
        question: "What client authentication methods work at /oidc/token?",
        answer:
          "The token endpoint advertises and supports none (public PKCE clients), client_secret_basic (HTTP Basic Authorization header), and client_secret_post (client_id and client_secret in the form body).",
      },
      {
        question: "How long do Protext authorization codes and tokens last?",
        answer:
          "In the reference provider (lib/oidc.ts), authorization codes expire after 300 seconds (5 minutes), access tokens and RS256 ID tokens expire after 3600 seconds (1 hour), and refresh tokens expire after 90 days with rotation on every refresh.",
      },
      {
        question: "What happens if an authorization code is replayed?",
        answer:
          "Authorization codes are single-use. If a code is presented a second time at POST /oidc/token, the server immediately deletes all tokens associated with that grant and responds with an invalid_grant error.",
      },
      {
        question: "Does Protext return email_verified as true?",
        answer:
          "No. PROTEXT/0.1 sets email_verified: false whenever an email claim is present because the 0.1 reference provider does not verify email ownership. Relying parties should not use Protext emails for account recovery without their own verification.",
      },
      {
        question: "When does Protext skip the consent screen for returning users?",
        answer:
          "If an existing grant for the relying party already covers all requested scopes and prompt=consent is not passed, the provider may re-issue an authorization code directly without showing the consent screen. It must never widen a grant silently.",
      },
    ],
    relatedSlugs: ["dynamic-client-registration", "context-bundles-and-scopes", "signed-context-tokens-jwks"],
  },
  {
    slug: "context-bundles-and-scopes",
    eyebrow: "Guide 02 · Data Model & Scopes",
    title: "Context Bundles, Categories & Scopes Reference",
    metaTitle: "Context Bundles, Categories & Scopes Reference",
    description:
      "Complete PROTEXT/0.1 reference for the 7 context categories, 23 well-known item kinds, OIDC claim mappings, structured values, and bundle envelope fields.",
    quickAnswerLead:
      "A Protext context bundle is a JSON envelope (protext: \"0.1\") carrying typed items in 7 fixed categories—identity, contact, link, work, interest, memory, and pref—filtered to the intersection of requested scopes and items ticked by the user.",
    quickAnswerDetail:
      "Scopes unlock categories, never individual secrets automatically. Plain OIDC scopes profile (identity + link) and email (contact) map directly onto Protext categories, while custom kinds matching ^[a-z]+\\.[a-z][a-z0-9-]*$ are valid inside any fixed category and unknown kinds must be ignored by relying parties.",
    specRefs: ["SPEC.md §3", "SPEC.md §3.2", "SPEC.md §3.3", "SPEC.md §4", "SPEC.md §5"],
    table: {
      caption: "Fixed PROTEXT/0.1 categories, scopes, well-known kinds, and OIDC claim mappings",
      headers: ["Category & Scope", "Well-known kinds", "OIDC claim mapping", "Multi-valued kinds"],
      rows: [
        ["identity (context:identity, via profile)", "identity.name, identity.handle, identity.avatar, identity.headline, identity.bio, identity.location, identity.birthdate", "name, preferred_username, picture, birthdate", "None (single-valued)"],
        ["contact (context:contact, via email)", "contact.email, contact.phone", "email (email_verified: false), phone_number", "None (single-valued)"],
        ["link (context:link, via profile)", "link.website, link.social, link.booking", "website (from link.website)", "link.social"],
        ["work (context:work)", "work.building, work.problem, work.looking-for, work.can-help-with, work.role, work.company", "None (Protext bundle only)", "work.building, work.problem, work.looking-for, work.can-help-with"],
        ["interest (context:interest)", "interest.topic", "None", "interest.topic"],
        ["memory (context:memory)", "memory.note", "None (defaults unchecked on new grants)", "memory.note"],
        ["pref (context:pref)", "pref.language, pref.timezone, pref.tone", "zoneinfo (from pref.timezone)", "None (single-valued)"],
      ],
    },
    codeTitle: "PROTEXT/0.1 context bundle wire format",
    codeCaption: "Exact bundle envelope and item structure defined in SPEC.md §3.1 and §5.",
    code: `{
  "protext": "0.1",
  "sub": "u_9f3k...",
  "handle": "jack",
  "issued_at": "2026-09-02T09:45:12Z",
  "items": [
    {
      "id": "it_8f1c...",
      "kind": "work.looking-for",
      "value": "a CEO to take SyncedIn and run it",
      "source": {
        "provider": "teammeet.io",
        "url": "https://teammeet.io/jack",
        "imported_at": "2026-09-02T09:41:00Z",
        "evidence": "published profile item, attributed to the speaker's own microphone"
      },
      "updated_at": "2026-09-02T09:41:00Z"
    },
    {
      "id": "it_2a9d...",
      "kind": "link.social",
      "value": { "url": "https://america.co/jack", "label": "America.co" },
      "label": "America.co",
      "source": {
        "provider": "america.co",
        "url": "https://america.co/jack",
        "imported_at": "2026-09-02T09:42:00Z"
      },
      "updated_at": "2026-09-02T09:42:00Z"
    }
  ],
  "personhood": []
}`,
    sections: [
      {
        heading: "How scopes and grants intersect",
        paragraphs: [
          "PROTEXT/0.1 defines four standard OIDC scopes (openid, profile, email, offline_access), seven category scopes (context:identity, context:contact, context:link, context:work, context:interest, context:memory, context:pref), and the wildcard context:*. Relying parties should ask for the narrowest scopes required and avoid context:* unless they can explain the need clearly.",
          "A scope only limits what may be shared on the consent screen. The stored grant records the exact item IDs the person ticked. Whenever a bundle is assembled—at token issuance, /oidc/userinfo, or GET /api/v0/context—the provider returns only items that belong to both the granted item IDs and the granted categories.",
        ],
      },
      {
        heading: "Three identical delivery paths and structured values",
        paragraphs: [
          "Every bundle is delivered identically across three channels (§5): inline as context on the POST /oidc/token response, live via GET /api/v0/context with an access token, or signed as an RS256 JWS via context_token or GET /api/v0/context?format=jwt. Standard /oidc/userinfo also embeds the bundle under the protext claim.",
          "In 0.1, link.social and other link.* kinds may carry a structured value object of the form { url, label }, while all other well-known kinds carry strings. Providers must never place nested private transcripts, chat logs, or files inside value (§3.3).",
        ],
        bullets: [
          "Every bundle includes a reserved personhood array (empty in 0.1) so relying parties can parse the schema now without breaking changes later (§7).",
          "Conformant relying parties must ignore unknown item kinds gracefully rather than failing validation (§3.2, §10).",
        ],
      },
    ],
    faqs: [
      {
        question: "What does the standard OIDC profile scope unlock in Protext?",
        answer:
          "Under SPEC.md §4 and lib/context.ts, profile is an alias for context:identity plus context:link, and email is an alias for context:contact. That lets ordinary OIDC clients request standard scopes and receive mapped claims automatically.",
      },
      {
        question: "Can providers or importers define custom item kinds?",
        answer:
          "Yes. Categories are fixed in PROTEXT/0.1, but kinds inside a category are open as long as they match the lower-case grammar ^[a-z]+\\.[a-z][a-z0-9-]*$. Relying parties must ignore kinds they do not recognize.",
      },
      {
        question: "Which well-known kinds can appear multiple times in a bundle?",
        answer:
          "Seven well-known kinds are multi-valued in SPEC.md §3.2 and lib/context.ts: link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic, and memory.note.",
      },
      {
        question: "Why is personhood an empty array in PROTEXT/0.1 bundles?",
        answer:
          "SPEC.md §7 reserves the personhood array on every bundle for optional third-party proof-of-personhood credentials (such as World ID, Human Passport, EUDI wallets, or W3C Digital Credentials API). Version 0.1 defines the slot shape and issues nothing.",
      },
      {
        question: "How should my app read structured link.* values?",
        answer:
          "Check whether item.value is a string or an object with a url property (and optional label). The browser SDK helper Protext.get() and Protext.all() automatically unwrap object values with a url field into strings.",
      },
      {
        question: "Where do the four work.* kinds come from?",
        answer:
          "SPEC.md §3.2 notes that work.building, work.problem, work.looking-for, and work.can-help-with are borrowed from TeamMeet's profile model, where each represents a claim a person made on their own microphone.",
      },
    ],
    relatedSlugs: ["item-level-consent-and-provenance", "oidc-pkce-integration", "browser-sdk-form-autofill"],
  },
  {
    slug: "browser-sdk-form-autofill",
    eyebrow: "Guide 03 · Browser SDK",
    title: "Browser SDK (/sdk.js) & Declarative Form Autofill",
    metaTitle: "Browser SDK (/sdk.js) & Declarative Form Autofill",
    description:
      "Add Sign in with Protext to any web page using public/sdk.js: zero-secret PKCE S256 in the browser, data-protext form autofill, and protext:signed-in events.",
    quickAnswerLead:
      "The zero-dependency browser SDK at https://protext.org/sdk.js turns two HTML attributes—data-protext-signin and data-protext=\"<kind>\"—into a complete OAuth 2.1 PKCE sign-in and form-autofill flow with no client secret in the browser.",
    quickAnswerDetail:
      "On click, sdk.js generates a 48-byte random PKCE verifier and 16-byte state in sessionStorage, hashes the verifier with Web Crypto SHA-256, redirects to /oidc/authorize, exchanges the returned code at /oidc/token, cleans the URL query string, autofills matching form fields, and dispatches protext:signed-in.",
    specRefs: ["README.md", "public/sdk.js", "docs/RELYING-PARTIES.md", "SPEC.md §6.1"],
    table: {
      caption: "Declarative attributes and JavaScript API exposed by https://protext.org/sdk.js",
      headers: ["Attribute / Method", "Role", "Behavior in public/sdk.js"],
      rows: [
        ["data-client-id", "Script tag config", "Enables declarative mode using your registered public px_* client_id"],
        ["data-scope", "Script tag config", "Requested scopes (defaults to \"openid profile email\")"],
        ["data-redirect-uri", "Script tag config", "Optional override; defaults to current page URL without query/hash"],
        ["data-issuer", "Script tag config", "Optional custom Protext provider origin (defaults to script origin)"],
        ["data-protext-signin", "Button attribute", "Wires click -> Protext.signIn(cfg); injects default label if element is empty"],
        ["data-protext=\"<kind>\"", "Input/textarea/img/text", "Filled by Protext.fill(bundle): sets value + fires input/change, img.src, or textContent; joins multi-value kinds with \\n in <textarea>"],
        ["Protext.signIn(opts) / handleCallback(opts)", "Programmatic JS API", "Manual PKCE start and callback exchange (returns null when no ?code is present)"],
        ["Protext.get / all / fill / context", "Bundle helpers", "Read first or all stringified values of a kind, fill DOM nodes, or re-fetch /api/v0/context"],
      ],
    },
    codeTitle: "Declarative two-tag browser integration and programmatic callback pattern",
    codeCaption: "Matches app/developers/page.tsx, public/sdk.js, and docs/RELYING-PARTIES.md verbatim.",
    code: `<script src="https://protext.org/sdk.js"
  data-client-id="px_YOUR_CLIENT_ID"
  data-scope="openid profile email context:work"></script>

<button data-protext-signin></button>
<input name="name" data-protext="identity.name">
<input name="email" data-protext="contact.email">
<textarea name="building" data-protext="work.building"></textarea>

<script>
document.addEventListener("protext:signed-in", (e) => {
  // e.detail = { token_type, access_token, id_token, context, context_token, ... }
  console.log("Items shared:", e.detail.context.items);
});
document.addEventListener("protext:error", (e) => {
  console.error("Protext sign-in error:", e.detail);
});
</script>`,
    sections: [
      {
        heading: "How declarative autofill updates React, Vue, and vanilla forms",
        paragraphs: [
          "When Protext.fill(bundle, root) finds an element with data-protext=\"<kind>\", it extracts all matching items from bundle.items via Protext.all(bundle, kind). For <textarea> elements with multiple matching items (such as work.building or work.looking-for), values are joined with newlines; for single-line inputs, the first value is assigned.",
          "After assigning el.value, sdk.js dispatches bubbling input and change events and stamps data-protext-filled=\"1\" on each filled element so form listeners and visual highlights react immediately. For <img> elements it sets el.src, and for non-input elements it assigns el.textContent.",
        ],
      },
      {
        heading: "Dedicated callback route pattern (used by America.co and TeamMeet)",
        paragraphs: [
          "If your application uses a dedicated callback path like /protext/callback instead of returning to the form URL directly, load /sdk.js without data-client-id (or pass redirectUri explicitly) and call Protext.signIn({ clientId, scope, redirectUri }) on button click.",
          "On /protext/callback, call const result = await Protext.handleCallback({ clientId }), persist result.context in sessionStorage or post it to your server action, and redirect back to the onboarding screen. Protext.handleCallback automatically strips ?code and ?state from the browser address bar with history.replaceState.",
        ],
        bullets: [
          "sdk.js is served with Access-Control-Allow-Origin: * and Cache-Control: public, max-age=300.",
          "No client secret is ever placed in browser code; public clients rely on PKCE S256 and exact redirect URI matching.",
          "Multi-provider apps can pass data-issuer on the script tag to authenticate against any self-hosted PROTEXT/0.1 provider.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does public/sdk.js require a client secret?",
        answer:
          "No. The browser SDK is built for public OAuth 2.1 clients using PKCE (S256). Register your app with token_endpoint_auth_method set to none (the RFC 7591 default) so no secret is issued or exposed in client-side code.",
      },
      {
        question: "How does /sdk.js handle URL cleanup after the OAuth redirect?",
        answer:
          "After exchanging ?code at POST /oidc/token (or if an error parameter is returned), handleCallback calls history.replaceState to remove the query string and hash from the current URL and clears the temporary sessionStorage key protext:pkce.",
      },
      {
        question: "What happens if a user unticks a field that matches a data-protext input?",
        answer:
          "Protext.fill() skips any element whose requested kind has no items in the consented bundle, leaving that input untouched so the person can type manually or leave it blank.",
      },
      {
        question: "How are multi-valued kinds like work.building filled into a form?",
        answer:
          "If the target element is a <textarea> and multiple items match the kind, sdk.js joins them with newline characters. For single-line <input> elements, it inserts the first matching item.",
      },
      {
        question: "Can I use /sdk.js with a self-hosted Protext provider?",
        answer:
          "Yes. Set data-issuer=\"https://your-provider.example\" on the <script> tag, or serve sdk.js from your own provider origin; the SDK defaults its issuer to the script tag's origin when data-issuer is omitted.",
      },
      {
        question: "Where can I test the browser SDK live?",
        answer:
          "Visit https://protext.org/demo, which runs a registered demo public client (px_demo) using /sdk.js to demonstrate consent and automatic form filling.",
      },
    ],
    relatedSlugs: ["dynamic-client-registration", "oidc-pkce-integration", "context-bundles-and-scopes"],
  },
  {
    slug: "dynamic-client-registration",
    eyebrow: "Guide 04 · RFC 7591 Registration",
    title: "RFC 7591 Dynamic Client Registration",
    metaTitle: "RFC 7591 Dynamic Client Registration Guide",
    description:
      "Register public PKCE or confidential OIDC relying parties immediately at POST https://protext.org/oidc/register using RFC 7591 without creating a provider account first.",
    quickAnswerLead:
      "Any relying party can register dynamically at POST https://protext.org/oidc/register (RFC 7591) with JSON metadata and receive a px_* client_id in one HTTP 201 response—no developer account required.",
    quickAnswerDetail:
      "Public clients (token_endpoint_auth_method: \"none\", the default) receive only a client_id and use PKCE S256. Confidential clients (client_secret_post or client_secret_basic) also receive a 32-byte client_secret stored hashed at rest on the provider.",
    specRefs: ["SPEC.md §6.5", "SPEC.md §8", "app/oidc/register/route.ts", "docs/RELYING-PARTIES.md"],
    table: {
      caption: "POST /oidc/register request and validation rules (app/oidc/register/route.ts)",
      headers: ["Field", "Requirement", "Validation & behavior"],
      rows: [
        ["client_name", "Required", "String trimmed to 2–80 characters; displayed on the consent screen"],
        ["redirect_uris", "Required (1–10 items)", "Must be https:// or loopback http://localhost / http://127.0.0.1 with no # fragment"],
        ["token_endpoint_auth_method", "Optional (default: none)", "\"none\" creates a public PKCE client; any other value creates a confidential client with a 32-byte secret"],
        ["client_uri", "Optional", "Must start with https:// if provided"],
        ["logo_uri", "Optional", "Must start with https:// if provided"],
        ["Response (HTTP 201)", "JSON, Cache-Control: no-store", "Returns client_id (px_*), optional client_secret, redirect_uris, grant_types, response_types, and endpoint URLs"],
      ],
    },
    codeTitle: "Registering a public browser client and a confidential server client via curl",
    codeCaption: "Exact curl requests matching app/developers/page.tsx and examples/node-relying-party/server.mjs.",
    code: `# 1. Public client (browser / SPA / mobile, PKCE mandatory, no secret)
curl -X POST https://protext.org/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{
    "client_name": "My App",
    "redirect_uris": ["https://myapp.example/protext/callback"],
    "client_uri": "https://myapp.example"
  }'

# 2. Confidential server client (issues a client_secret)
curl -X POST https://protext.org/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{
    "client_name": "My Server RP",
    "redirect_uris": ["http://localhost:4000/cb"],
    "token_endpoint_auth_method": "client_secret_post"
  }'`,
    sections: [
      {
        heading: "Why Protext supports open RFC 7591 registration",
        paragraphs: [
          "Because Protext is a multi-provider protocol (§8), a relying party cannot pre-register manually at every independent Protext provider on the internet. When a person enters a handle hosted at another provider (<handle>@<provider>), the relying party fetches that provider's /.well-known/openid-configuration, posts to its registration_endpoint, and proceeds directly into the authorization code flow.",
          "To keep trust transparent, dynamically registered clients are flagged with dynamic: true in the database and explicitly labelled as self-registered on the consent screen (§6.5). Regardless of how a client registered, nothing is shared until the person ticks individual items.",
        ],
      },
      {
        heading: "Account-attached registration vs. dynamic registration",
        paragraphs: [
          "Developers who want to manage and delete apps from a signed-in dashboard can log in at /developers and register clients under their own Protext account. Dynamically registered apps work identically at /oidc/authorize and /oidc/token and return CORS headers (Access-Control-Allow-Origin: *) on /oidc/register.",
        ],
        bullets: [
          "Non-HTTPS redirect URIs are rejected with HTTP 400 invalid_redirect_uri unless the hostname is localhost or 127.0.0.1.",
          "Redirect URIs containing URL fragments (#) are rejected per OAuth 2.1 security rules.",
          "Real relying parties already registered on protext.org via RFC 7591 include the built-in demo client (px_demo), America.co (claim.america.co), and TeamMeet (teammeet.io) as documented in docs/RELYING-PARTIES.md.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do I need an API key or account to call POST /oidc/register?",
        answer:
          "No. POST https://protext.org/oidc/register is an open RFC 7591 endpoint. Supply a valid client_name and 1 to 10 redirect_uris to receive a px_* client_id immediately.",
      },
      {
        question: "How are self-registered apps shown to users during sign-in?",
        answer:
          "Per SPEC.md §6.5, the Protext consent screen informs the person whenever a relying party was dynamically self-registered, and the person still chooses item by item what to release.",
      },
      {
        question: "Can I register http://localhost redirect URIs for local testing?",
        answer:
          "Yes. Loopback URIs using localhost or 127.0.0.1 are accepted without HTTPS, and at authorization time any loopback port is permitted on the same hostname and pathname per RFC 8252 §7.3.",
      },
      {
        question: "When should I choose public (none) vs. confidential client registration?",
        answer:
          "Use token_endpoint_auth_method: \"none\" for browser apps, SPAs, and native apps that cannot keep secrets safe; PKCE S256 protects the code exchange. Use client_secret_post or client_secret_basic when your token exchange runs on a trusted server.",
      },
      {
        question: "Are client_id values considered secrets?",
        answer:
          "No. Client IDs (px_*) are public identifiers included in authorization URLs and browser SDK tags. Only client_secret (for confidential server clients) is secret and stored hashed with SHA-256 on the provider.",
      },
      {
        question: "How many redirect_uris can one client register?",
        answer:
          "The reference implementation in app/oidc/register/route.ts accepts between 1 and 10 redirect_uris per registration request.",
      },
    ],
    relatedSlugs: ["oidc-pkce-integration", "browser-sdk-form-autofill", "self-hosting-protext-provider"],
  },
  {
    slug: "signed-context-tokens-jwks",
    eyebrow: "Guide 05 · Cryptographic Verification",
    title: "Signed context_token & JWKS Verification",
    metaTitle: "Signed context_token & JWKS Verification Guide",
    description:
      "Verify RS256 signed id_token and context_token JWS payloads against /.well-known/jwks.json using standard JOSE libraries for verifiable third-party bundle handoff.",
    quickAnswerLead:
      "Every token response includes a signed RS256 JWS called context_token—and GET /api/v0/context?format=jwt returns a fresh signed copy on demand—verifiable directly against /.well-known/jwks.json.",
    quickAnswerDetail:
      "A signed context_token embeds { sub, protext: <bundle> } with standard iss, aud, iat, and exp claims (1-hour TTL) signed with RS256 and a stable kid matching the provider's RSA public key at /.well-known/jwks.json.",
    specRefs: ["SPEC.md §5", "SPEC.md §6.2", "SPEC.md §8", "lib/oidc.ts", "app/.well-known/jwks.json/route.ts"],
    table: {
      caption: "RS256 JWT / JWS verification parameters in PROTEXT/0.1",
      headers: ["Property", "id_token", "context_token"],
      rows: [
        ["Where returned", "POST /oidc/token", "POST /oidc/token or GET /api/v0/context?format=jwt (Content-Type: application/jwt)"],
        ["Protected header", "{ alg: \"RS256\", kid, typ: \"JWT\" }", "{ alg: \"RS256\", kid, typ: \"JWT\" }"],
        ["iss (Issuer)", "Provider issuer (https://protext.org)", "Provider issuer (https://protext.org)"],
        ["aud (Audience)", "Relying party client_id", "Relying party client_id"],
        ["Payload claims", "sub, derived OIDC claims, protext_handle, protext_url, optional nonce", "sub, protext (complete ContextBundle with items & personhood)"],
        ["Lifetime (exp - iat)", "3600 seconds (ID_TOKEN_TTL)", "3600 seconds (ACCESS_TTL)"],
        ["Verification key set", "GET /.well-known/jwks.json (Cache-Control: public, max-age=600)", "GET /.well-known/jwks.json (Cache-Control: public, max-age=600)"],
      ],
    },
    codeTitle: "Verifying context_token and fetching a signed live bundle with jose",
    codeCaption: "Uses standard RS256 JWKS verification matching lib/oidc.ts and examples/node-relying-party/server.mjs.",
    code: `import { createRemoteJWKSet, jwtVerify } from "jose";

const ISSUER = "https://protext.org";
const CLIENT_ID = process.env.PROTEXT_CLIENT_ID;
const jwks = createRemoteJWKSet(new URL(\`\${ISSUER}/.well-known/jwks.json\`));

// Verify context_token returned inline from POST /oidc/token
const { payload } = await jwtVerify(tokenResponse.context_token, jwks, {
  issuer: ISSUER,
  audience: CLIENT_ID,
  algorithms: ["RS256"],
});

const bundle = payload.protext; // { protext: "0.1", sub, handle, issued_at, items, personhood }

// Or request a freshly signed live bundle later using an active access token
const res = await fetch(\`\${ISSUER}/api/v0/context?format=jwt\`, {
  headers: { Authorization: \`Bearer \${accessToken}\` },
});
const freshJwt = await res.text();
const verifiedFresh = await jwtVerify(freshJwt, jwks, {
  issuer: ISSUER,
  audience: CLIENT_ID,
  algorithms: ["RS256"],
});`,
    sections: [
      {
        heading: "When to use context_token instead of plain JSON context",
        paragraphs: [
          "When your own backend calls POST /oidc/token or GET /api/v0/context directly over TLS, the inline JSON context object is already authenticated by the direct HTTPS response from the provider. However, when a browser client receives a bundle or when your service needs to pass a user's consented context bundle to a downstream microservice or partner, plain JSON cannot prove which provider issued it.",
          "context_token solves this with standard RS256 JWS signatures using the exact same JWKS endpoint (https://protext.org/.well-known/jwks.json) already used for id_token verification. Any verifier with the provider URL and expected client_id audience can confirm authenticity and expiration offline against the cached public key.",
        ],
      },
      {
        heading: "Key management and production hygiene",
        paragraphs: [
          "The reference provider loads its persistent private RSA key from the PROTEXT_JWK environment variable (generated with node scripts/keygen.mjs) and publishes only the public parameters (without d, p, q, dp, dq, qi) at /.well-known/jwks.json with use: \"sig\" and alg: \"RS256\".",
          "As verified in tests/prod-smoke.mjs, production deployments must always configure PROTEXT_JWK so kid values remain stable across serverless invocations and never start with ephemeral-.",
        ],
        bullets: [
          "Always enforce issuer, audience, and algorithms: [\"RS256\"] when verifying both id_token and context_token.",
          "Remember that a valid signature on context_token proves the provider issued the bundle at iat—not that external source.url pointers have been independently crawled (§9).",
          "Planned for PROTEXT/0.2: SD-JWT VC selective disclosure so individual items can be proven to third parties without the provider online (§9).",
        ],
      },
    ],
    faqs: [
      {
        question: "What signing algorithm does Protext use for id_token and context_token?",
        answer:
          "PROTEXT/0.1 signs both id_token and context_token with RS256 (RSA 2048-bit keys) and publishes the corresponding public JWK at /.well-known/jwks.json.",
      },
      {
        question: "What is inside the payload of a Protext context_token?",
        answer:
          "Per SPEC.md §5 and lib/oidc.ts, the JWT payload contains sub, protext (the full 0.1 ContextBundle object), plus standard JWT claims iss (provider URL), aud (relying party client_id), iat, and exp.",
      },
      {
        question: "How do I fetch a fresh signed bundle after initial login?",
        answer:
          "Send GET https://protext.org/api/v0/context?format=jwt with Authorization: Bearer <access_token>. The endpoint returns the freshly assembled RS256 JWS with Content-Type: application/jwt and Cache-Control: no-store.",
      },
      {
        question: "Does a signed context_token verify the external source.url of an item?",
        answer:
          "No. SPEC.md §9 explicitly notes that source.url is a pointer, not a proof. The RS256 signature proves the Protext provider issued the bundle; a verifier who needs external proof must inspect source.url itself.",
      },
      {
        question: "Why does /.well-known/jwks.json strip private key fields?",
        answer:
          "lib/oidc.ts removes private RSA components (d, p, q, dp, dq, qi) before exposing the JWK at /.well-known/jwks.json, publishing only the public verification key with use: sig and alg: RS256.",
      },
      {
        question: "What is planned for verifiable presentations in PROTEXT/0.2?",
        answer:
          "SPEC.md §9 lists SD-JWT VC selective-disclosure presentation of context bundles and W3C Digital Credentials API presentation from the provider page on the 0.2 roadmap.",
      },
    ],
    relatedSlugs: ["oidc-pkce-integration", "live-grants-refresh-and-revocation", "self-hosting-protext-provider"],
  },
  {
    slug: "item-level-consent-and-provenance",
    eyebrow: "Guide 06 · Consent & Provenance",
    title: "Item-Level Consent, Provenance Receipts & Privacy Model",
    metaTitle: "Item-Level Consent, Provenance Receipts & Privacy",
    description:
      "Understand how PROTEXT/0.1 enforces sentence-by-sentence consent checkboxes, provenance source receipts without private transcripts, item visibility, and access logs.",
    quickAnswerLead:
      "In PROTEXT/0.1, applications ask for categories while people decide sentence by sentence—every item starts private, memory.* defaults to unchecked, and provenance travels without private transcripts.",
    quickAnswerDetail:
      "Every released item includes a source object (provider, imported_at, optional public url, and optional one-line evidence) while private conversations, meetings, and chat logs are explicitly prohibited from entering item values or bundles.",
    specRefs: ["SPEC.md §1", "SPEC.md §3.1", "SPEC.md §3.3", "SPEC.md §3.4", "SPEC.md §6.1", "SPEC.md §6.3"],
    table: {
      caption: "PROTEXT/0.1 consent, visibility, and provenance guarantees",
      headers: ["Mechanism", "Rule in SPEC.md", "Implementation behavior"],
      rows: [
        ["Default visibility", "Every item starts private (§3.4)", "Only items marked public render on https://protext.org/<handle>; visibility is independent of grants"],
        ["Consent granularity", "Item-level checkboxes (§1, §6.1)", "Consent screen renders every matching item with its value and source.provider"],
        ["memory.* default", "Must default to unchecked (§6.1)", "On a new grant, memory.note items are never pre-checked"],
        ["New items added later", "Never auto-shared", "Grants store explicit itemIds; items added to the vault after consent stay private until ticked"],
        ["Provenance source", "provider + imported_at + optional url & evidence (§3.1)", "source.url must be public and must not reveal more than the item itself; no transcripts in value"],
        ["Access transparency", "Every bundle read is logged (§6.3)", "Token issuance, refresh, /oidc/userinfo, and /api/v0/context log client ID, action, and item count in access_log"],
      ],
    },
    codeTitle: "Provenance receipt schema on an individual Protext item",
    codeCaption: "Exact item shape and source constraints from SPEC.md §3.1.",
    code: `{
  "id": "it_8f1c...",
  "kind": "work.looking-for",
  "value": "a CEO to take SyncedIn and run it",
  "label": "optional human label",
  "source": {
    "provider": "teammeet.io",
    "url": "https://teammeet.io/jack",
    "imported_at": "2026-09-02T09:41:00Z",
    "evidence": "published profile item, attributed to the speaker's own microphone"
  },
  "updated_at": "2026-09-02T09:41:00Z"
}`,
    sections: [
      {
        heading: "Provenance travels; transcripts do not",
        paragraphs: [
          "A central principle of PROTEXT/0.1 (§1.3) is separating a portable claim from the private raw material that produced it. Each item records source.provider (either a real hostname like teammeet.io or america.co, or one of the five reserved names: manual, chatgpt, claude, gemini, ai-export), source.imported_at, an optional public source.url, and an optional one-line source.evidence explaining why the source vouches for the item.",
          "Providers and importers must never embed full meeting transcripts, raw chat logs, or files inside value or source.evidence, and source.url must never disclose private material beyond the item itself (§3.1, §3.3, §10).",
        ],
      },
      {
        heading: "Public profile pages vs. OIDC grants",
        paragraphs: [
          "Item visibility (private vs. public) and OIDC grants are completely orthogonal (§3.4). Marking an item public shows it on https://protext.org/<handle>, while keeping it private hides it from the public profile page. Even if an item is public, an OIDC relying party only receives it in a bundle if the person ticked that item inside the app's grant.",
          "Conversely, a person can keep contact.email, memory.note, or work.looking-for private on their public page while still granting specific items to a trusted application during sign-in—and edit or revoke that grant at any time under /me/apps.",
        ],
        bullets: [
          "Apps can ask for updated consent at any time by passing prompt=consent on /oidc/authorize.",
          "Users can inspect every read an app made against their vault in their access log (token, refresh, userinfo, context).",
          "In tests/e2e.mjs, adding a new work.building item after granting an app is explicitly verified NOT to appear in subsequent /api/v0/context calls until the person ticks it.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why do memory.* items default to unchecked on the consent screen?",
        answer:
          "SPEC.md §6.1 mandates that memory.* items default to unchecked whenever no prior grant exists so personal AI notes are only shared through an explicit opt-in tick.",
      },
      {
        question: "What values are allowed for source.provider?",
        answer:
          "Per SPEC.md §3.1, source.provider must be either a real origin hostname (such as teammeet.io or america.co) or one of the five reserved identifiers: manual, chatgpt, claude, gemini, or ai-export.",
      },
      {
        question: "If I add a new item to my vault later, do already-connected apps receive it automatically?",
        answer:
          "No. A grant stores the specific item IDs the person ticked. Editing an already-granted item updates what connected apps see on later reads, whereas newly added items remain unshared until explicitly ticked.",
      },
      {
        question: "Does making an item public automatically grant it to OIDC apps?",
        answer:
          "No. Under SPEC.md §3.4, visibility controls only whether an item appears on https://protext.org/<handle>. Relying parties receive items solely through the person's grant.",
      },
      {
        question: "Are chat transcripts or meeting recordings ever sent inside a Protext bundle?",
        answer:
          "No. SPEC.md §1.3 and §3.3 prohibit embedding underlying conversations, transcripts, chat logs, or files in a bundle. Only the extracted typed item and its provenance metadata travel.",
      },
      {
        question: "Can a person see when an app reads their context?",
        answer:
          "Yes. Every token issuance, refresh, /oidc/userinfo call, and /api/v0/context fetch records an entry in the person's access log with the relying party name, endpoint type, and item count.",
      },
    ],
    relatedSlugs: ["context-bundles-and-scopes", "ai-memory-and-profile-importers", "live-grants-refresh-and-revocation"],
  },
  {
    slug: "ai-memory-and-profile-importers",
    eyebrow: "Guide 07 · Vault Importers",
    title: "Importing AI Memory, TeamMeet & America.co Context",
    metaTitle: "Importing AI Memory, TeamMeet & America.co Context",
    description:
      "How Protext imports verifiable public profile items from TeamMeet and America.co and parses ChatGPT, Claude, and Gemini memory exports verbatim with honest provenance.",
    quickAnswerLead:
      "Protext's vault importers (lib/importers.ts) pull typed items with explicit provenance from TeamMeet, America.co, and pasted ChatGPT, Claude, or Gemini memory exports—never inferring hidden facts and always letting the user review drafts before saving.",
    quickAnswerDetail:
      "TeamMeet imports map public microphone-attributed claims to work.* and interest.topic; America.co imports read JSON or Open Graph metadata into identity.* and link.*; and the AI memory parser walks arbitrary JSON or bulleted text verbatim into memory.note items.",
    specRefs: ["README.md", "SPEC.md §3.1", "SPEC.md §10", "lib/importers.ts", "tests/memory.test.mjs"],
    table: {
      caption: "Built-in importers in the PROTEXT/0.1 reference provider (lib/importers.ts)",
      headers: ["Importer", "Source input / endpoint", "Mapped Protext kinds", "Provenance source"],
      rows: [
        ["TeamMeet", "GET https://teammeet.io/api/person/<handle>", "identity.name, identity.avatar, identity.bio, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic, link.booking, link.social", "provider: \"teammeet.io\", public url, evidence on work.* items"],
        ["America.co", "GET https://claim.america.co/api/p/<handle> (HTML og:* fallback)", "identity.name, identity.headline, identity.bio, identity.avatar, link.social, link.website", "provider: \"america.co\", url: \"https://america.co/<handle>\""],
        ["AI memory export", "Pasted JSON or plain text (ChatGPT / Claude / Gemini)", "memory.note (up to 500 items, 8–1200 chars each, deduplicated)", "provider: chatgpt | claude | gemini | ai-export, evidence: \"memory export pasted by the person\""],
        ["Manual entry", "Vault editor at /me", "Any valid <category>.<name> kind", "provider: \"manual\""],
      ],
    },
    codeTitle: "How parseMemoryExport() extracts verbatim memory.note drafts",
    codeCaption: "Behavior verified by tests/memory.test.mjs against lib/importers.ts.",
    code: `// Input: ChatGPT / Claude / Gemini JSON export OR bulleted plain text
{
  "source": "ChatGPT",
  "memories": [
    { "content": "User prefers concise answers." },
    { "content": "User is building Protext." }
  ]
}

// Output drafts produced by parseMemoryExport():
// provider = "chatgpt" (auto-detected from source text or explicit hint)
// Each string (length 8..1200) becomes an un-inferred verbatim draft:
{
  "kind": "memory.note",
  "value": "User prefers concise answers.",
  "source": {
    "provider": "chatgpt",
    "importedAt": "2026-09-02T09:41:00Z",
    "evidence": "memory export pasted by the person"
  }
}`,
    sections: [
      {
        heading: "Shape-agnostic, verbatim AI memory parsing",
        paragraphs: [
          "AI assistants export memories in changing JSON structures or copied bullet lists. Instead of running an LLM over private notes or hallucinating summaries, parseMemoryExport() walks JSON trees up to depth 8 looking for known text keys (memory, memories, content, text, value, note, summary, fact, description) and falls back to splitting plain-text lines while stripping leading bullets or numbers.",
          "Strings shorter than 8 characters or longer than 1,200 characters are ignored, duplicates are removed, output is capped at 500 drafts, and nothing is ever invented when an export is empty (explicitly asserted in tests/memory.test.mjs).",
        ],
      },
      {
        heading: "Public profile importers and importer conformance",
        paragraphs: [
          "Both the TeamMeet importer and America.co importer fetch only publicly published profile endpoints, turn them into draft checkboxes inside /me so the user picks which items to save into their vault, and attach the public profile URL as source.url.",
          "Under SPEC.md §10, any third-party Protext importer is conformant when source.provider names the real origin, source.evidence describes the genuine basis for the item, and no private transcripts or extraneous files ride along.",
        ],
        bullets: [
          "TeamMeet work.* items preserve the evidence line: \"published profile item, attributed to the speaker's own microphone\".",
          "America.co falls back cleanly to Open Graph meta tags (og:title and og:description) if the JSON API is unavailable.",
          "Every imported item defaults to private visibility in the vault until the person opts to publish or grant it.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does the Protext AI memory importer summarize or rewrite my notes with an LLM?",
        answer:
          "No. parseMemoryExport() in lib/importers.ts is purely deterministic and verbatim: it extracts existing strings from JSON or plain-text lines without inference or rewriting.",
      },
      {
        question: "Which AI assistants are auto-detected by the memory importer?",
        answer:
          "The importer checks the first 2,000 characters (or an explicit provider hint) for ChatGPT/OpenAI (chatgpt), Claude/Anthropic (claude), or Gemini/Google (gemini), and defaults to ai-export otherwise.",
      },
      {
        question: "Are imported TeamMeet or America.co items automatically public on my Protext page?",
        answer:
          "No. Imported drafts must be selected and saved in /me, and saved items start private by default unless the person marks specific items public.",
      },
      {
        question: "What fields does the TeamMeet importer pull?",
        answer:
          "From GET https://teammeet.io/api/person/<handle>, it creates drafts for identity.name, identity.avatar, identity.bio, the four work.* kinds (building, problem, looking-for, can-help-with), interest.topic, link.booking, and a TeamMeet link.social entry.",
      },
      {
        question: "What happens if I paste an empty JSON object into the memory importer?",
        answer:
          "It returns zero drafts. As tested in tests/memory.test.mjs, nothing is ever fabricated from an empty export.",
      },
      {
        question: "What makes a custom third-party importer conformant with PROTEXT/0.1?",
        answer:
          "Per SPEC.md §10, a conformant importer produces items whose source.provider names the real origin, whose source.evidence states the real basis, and that never bundle private underlying material.",
      },
    ],
    relatedSlugs: ["item-level-consent-and-provenance", "context-bundles-and-scopes", "live-grants-refresh-and-revocation"],
  },
  {
    slug: "live-grants-refresh-and-revocation",
    eyebrow: "Guide 08 · Grant Lifecycle & Portability",
    title: "Live Grants, Refresh Rotation, Revocation & Vault Export",
    metaTitle: "Live Grants, Refresh Rotation, Revocation & Export",
    description:
      "Read live context updates via GET /api/v0/context and /oidc/userinfo, rotate offline_access refresh tokens, revoke tokens with RFC 7009, and export full vaults via /api/v0/export.",
    quickAnswerLead:
      "A Protext grant is live: edit an approved item once in your vault and allowed apps fetch the current value via GET /api/v0/context or /oidc/userinfo—until you revoke the grant in one click or export your entire vault at /api/v0/export.",
    quickAnswerDetail:
      "Access tokens last 1 hour (3600s) and refresh tokens (issued with offline_access) last 90 days and rotate on every refresh. Revoking a grant in /me/apps kills every token minted from it immediately, and relying parties can self-revoke tokens via RFC 7009 POST /oidc/revoke.",
    specRefs: ["SPEC.md §1.1", "SPEC.md §1.4", "SPEC.md §6.3", "SPEC.md §6.4", "app/api/v0/context/route.ts", "app/api/v0/export/route.ts"],
    table: {
      caption: "Lifecycle endpoints for live reads, token refresh, revocation, and export",
      headers: ["Operation", "Endpoint & Method", "Auth & Response behavior"],
      rows: [
        ["Read live bundle", "GET /api/v0/context", "Authorization: Bearer <access_token>; returns current JSON bundle (or RS256 JWT with ?format=jwt), Cache-Control: no-store"],
        ["Read OIDC + bundle", "GET or POST /oidc/userinfo", "Authorization: Bearer <access_token>; returns sub, standard OIDC claims, protext_handle, protext_url, and protext bundle"],
        ["Rotate refresh token", "POST /oidc/token (grant_type=refresh_token)", "Deletes old refresh token, mints new 1h access + 90d refresh token, returns fresh id_token, context, and context_token"],
        ["RP token revocation", "POST /oidc/revoke (RFC 7009)", "Form body token=<raw_token>; deletes token hash and always returns HTTP 200"],
        ["User grant revocation", "/me/apps dashboard", "Deletes grant; lookupToken immediately rejects all tokens for that grant with HTTP 401"],
        ["Full vault export", "GET /api/v0/export", "Authenticated vault session; downloads <handle>.protext.json with all items and visibility flags"],
      ],
    },
    codeTitle: "Reading live context, rotating a refresh token, and revoking via RFC 7009",
    codeCaption: "Exact request shapes supported by app/api/v0/context, app/oidc/token, and app/oidc/revoke.",
    code: `# 1. Fetch the current live bundle under an active grant
curl -H "Authorization: Bearer $ACCESS_TOKEN" \\
  https://protext.org/api/v0/context

# 2. Rotate a refresh token (requires offline_access scope)
curl -X POST https://protext.org/oidc/token \\
  -H "content-type: application/x-www-form-urlencoded" \\
  -d "grant_type=refresh_token&refresh_token=$REFRESH_TOKEN&client_id=$CLIENT_ID"

# 3. Revoke a token from the relying party side (RFC 7009)
curl -X POST https://protext.org/oidc/revoke \\
  -H "content-type: application/x-www-form-urlencoded" \\
  -d "token=$ACCESS_TOKEN"`,
    sections: [
      {
        heading: "How live grants stay bounded and predictable",
        paragraphs: [
          "Every call to GET /api/v0/context, /oidc/userinfo, or grant_type=refresh_token queries the person's current vault items intersected with grant.itemIds and token.scopes. That gives people a \"update once, carry everywhere\" experience for items they already approved, while ensuring newly created items never leak silently.",
          "Both access tokens and refresh tokens are opaque 32-byte random values stored solely as SHA-256 hashes in Postgres. On every refresh request, the presented refresh token is deleted and replaced with a newly minted refresh token, returning an updated id_token, context, and context_token together.",
        ],
      },
      {
        heading: "Revocation and mandatory portability (§6.4)",
        paragraphs: [
          "SPEC.md §1.1 states plainly: \"A provider that cannot be left is not a Protext provider.\" On the reference provider, GET /api/v0/export downloads the entire vault—including every item's provenance and visibility setting—as a single <handle>.protext.json bundle with Cache-Control: no-store.",
          "When a person revokes an app under /me/apps, lookupToken() checks the grant row on every bearer or refresh lookup, so every outstanding access token and refresh token fails immediately with HTTP 401 invalid_token. Relying parties should also call POST /oidc/revoke (RFC 7009) when a user disconnects or deletes their account inside the RP.",
        ],
        bullets: [
          "GET /api/v0/context and /oidc/userinfo return CORS headers so browser apps with a valid access token can re-read live context via Protext.context(accessToken).",
          "Every live read is appended to the person's access log with the relying party ID and item count.",
          "RFC 7009 revocation always responds with HTTP 200 regardless of whether the token existed or was already revoked.",
        ],
      },
    ],
    faqs: [
      {
        question: "How does a relying party request a refresh token in Protext?",
        answer:
          "Include offline_access in the authorization scope parameter. Token exchange then returns a 90-day refresh_token that rotates on every grant_type=refresh_token call.",
      },
      {
        question: "What happens immediately after a user revokes an app in /me/apps?",
        answer:
          "Every access token and refresh token minted under that grant stops working immediately because lookupToken() verifies the grant row exists on every API call and returns 401 when revoked.",
      },
      {
        question: "What does GET /api/v0/export include?",
        answer:
          "For an authenticated vault owner, GET /api/v0/export downloads <handle>.protext.json containing the PROTEXT/0.1 envelope, sub, handle, issued_at, every vault item with its source provenance and visibility flag, and personhood.",
      },
      {
        question: "Why does POST /oidc/revoke return HTTP 200 even for unknown tokens?",
        answer:
          "That follows RFC 7009: revoking an already-revoked or unknown token produces the same HTTP 200 outcome so the endpoint does not leak token validity.",
      },
      {
        question: "Does refreshing a token also return updated context?",
        answer:
          "Yes. Under SPEC.md §6.3 and app/oidc/token/route.ts, a refresh_token grant returns a rotated refresh_token, a fresh access_token, an updated id_token, and fresh context and context_token bundles.",
      },
      {
        question: "Are access tokens JWTs or opaque tokens?",
        answer:
          "Access tokens and refresh tokens are opaque random tokens stored as SHA-256 hashes in the provider database (§9). Only id_token and context_token are RS256 JWTs.",
      },
    ],
    relatedSlugs: ["signed-context-tokens-jwks", "oidc-pkce-integration", "self-hosting-protext-provider"],
  },
  {
    slug: "self-hosting-protext-provider",
    eyebrow: "Guide 09 · Federation & Self-Hosting",
    title: "Self-Hosting a Protext Provider & Multi-Provider Discovery",
    metaTitle: "Self-Hosting a Protext Provider & Discovery Guide",
    description:
      "Deploy your own MIT-licensed PROTEXT/0.1 provider with Next.js 15, Postgres, Drizzle, and PROTEXT_JWK, and implement /.well-known/protext.json multi-provider discovery.",
    quickAnswerLead:
      "Anyone can run an independent Protext provider using the MIT-licensed reference implementation (Next.js 15, Postgres via Drizzle, and jose): configure DATABASE_URL, PROTEXT_JWK, and NEXT_PUBLIC_HOST, run migrations, and publish /.well-known/openid-configuration plus /.well-known/protext.json.",
    quickAnswerDetail:
      "A person's federated Protext address is <handle>@<provider> or https://<provider>/<handle>. Relying parties resolve the provider's discovery documents, dynamically register via RFC 7591 if needed, and run the standard PKCE flow without central gatekeeping.",
    specRefs: ["SPEC.md §7", "SPEC.md §8", "SPEC.md §9", "SPEC.md §10", "README.md", "app/.well-known/protext.json/route.ts"],
    table: {
      caption: "Self-hosted reference provider configuration and conformance checklist",
      headers: ["Component", "Setting / File", "Requirement"],
      rows: [
        ["Domain / Issuer", "NEXT_PUBLIC_HOST", "Sets ISSUER (https://<host> or http://localhost:<port>) across discovery, JWT iss, and profile URLs"],
        ["Signing key", "PROTEXT_JWK (via node scripts/keygen.mjs)", "Persistent 2048-bit RSA private JWK with stable kid for RS256 signing"],
        ["Database", "DATABASE_URL + npm run db:migrate", "Postgres schema managed by Drizzle (drizzle/0000_init.sql)"],
        ["OIDC discovery", "/.well-known/openid-configuration", "Standard OIDC discovery plus protext_context_endpoint and protext_metadata (§8)"],
        ["Protext metadata", "/.well-known/protext.json", "Publishes protext version, issuer, categories, kinds, personhood_issuers, and sdk URL (§8)"],
        ["Conformance test", "BASE=... node tests/e2e.mjs & prod-smoke.mjs", "Verifies §3–§6 and §8 end-to-end (claim, import, RFC 7591, PKCE, replay, refresh, revoke, export)"],
      ],
    },
    codeTitle: "Bootstrapping a self-hosted PROTEXT/0.1 reference provider",
    codeCaption: "Commands taken directly from README.md and package.json.",
    code: `# 1. Clone the MIT-licensed reference provider
git clone https://github.com/FlicLabs/protext.git
cd protext
npm install

# 2. Generate a persistent RS256 signing key (PROTEXT_JWK)
node scripts/keygen.mjs

# 3. Configure .env.local with DATABASE_URL, PROTEXT_JWK, NEXT_PUBLIC_HOST
# 4. Run Drizzle migrations + production build + start
npm run build
npm start

# 5. Verify conformance against your running provider
BASE=https://your-provider.example node tests/prod-smoke.mjs`,
    sections: [
      {
        heading: "Multi-provider discovery and /.well-known/protext.json",
        paragraphs: [
          "protext.org is the reference provider, not a central registry. Every conformant provider serves both /.well-known/openid-configuration and /.well-known/protext.json with Access-Control-Allow-Origin: *.",
          "When a relying party supports multiple providers, it asks the user for their Protext address (<handle>@<provider> or https://<provider>/<handle>), fetches https://<provider>/.well-known/protext.json and /.well-known/openid-configuration, registers dynamically via RFC 7591 if it does not yet hold a client_id there, and passes that issuer into its OIDC client or sdk.js data-issuer attribute.",
        ],
      },
      {
        heading: "Reserved personhood slot (§7) and PROTEXT/0.2 roadmap (§9)",
        paragraphs: [
          "Every bundle includes a personhood array reserved for optional third-party proof-of-personhood credentials (World ID, Human Passport, EU Digital Identity wallets, or mobile driver's licences via the W3C Digital Credentials API). A provider must never make sign-in conditional on holding a personhood credential; if an RP requires one, it asks on its own screen after sign-in.",
          "Version 0.1 uses password authentication with bcrypt (cost 11) and HTTP-only session cookies on the provider vault. SPEC.md §9 documents the planned 0.2 milestones: WebAuthn passkeys as the primary provider credential, SD-JWT VC selective disclosure for individual items, W3C Digital Credentials API presentation from the provider page, and an MCP server on the vault so a person's own AI agents can read context under the same item-level grants.",
        ],
        bullets: [
          "Conformance (§10): a Protext provider implements §3–§6 and §8 and passes the repository test suite.",
          "Every provider must expose a full vault export equivalent to /api/v0/export (§6.4).",
          "No proprietary token, blockchain, or new cryptographic primitive is required anywhere in the protocol (§1.5).",
        ],
      },
    ],
    faqs: [
      {
        question: "What license is the Protext specification and reference provider under?",
        answer:
          "Both SPEC.md and the reference provider implementation at github.com/FlicLabs/protext are open-source under the MIT license.",
      },
      {
        question: "What stack does the reference Protext provider run on?",
        answer:
          "It is built with Next.js 15, Postgres via Drizzle ORM, jose for RS256 JWT signing and JWKS, and bcryptjs for 0.1 vault passwords.",
      },
      {
        question: "What happens if PROTEXT_JWK is omitted in production?",
        answer:
          "lib/oidc.ts falls back to an ephemeral in-memory RSA key per process with an ephemeral-* kid, causing tokens to fail verification across instances. Always generate and set PROTEXT_JWK with node scripts/keygen.mjs in production.",
      },
      {
        question: "How do relying parties discover a self-hosted provider?",
        answer:
          "From a person's address (<handle>@<provider> or https://<provider>/<handle>), the RP fetches https://<provider>/.well-known/protext.json and /.well-known/openid-configuration, registers via RFC 7591 if needed, and starts the standard PKCE flow.",
      },
      {
        question: "Can a Protext provider require a proof-of-personhood credential to sign in?",
        answer:
          "No. SPEC.md §1.6 and §7 explicitly state that personhood is a slot, not a gate: a provider must never make sign-in conditional on a personhood credential.",
      },
      {
        question: "What features are on the PROTEXT/0.2 roadmap in SPEC.md?",
        answer:
          "SPEC.md §9 lists WebAuthn passkeys as the primary provider credential, SD-JWT VC selective-disclosure presentation of bundles, W3C Digital Credentials API presentation, and an MCP server on the vault governed by the same grants.",
      },
    ],
    relatedSlugs: ["oidc-pkce-integration", "dynamic-client-registration", "signed-context-tokens-jwks"],
  },
];

export function getGuide(slug: string): GuideDoc | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export const GUIDE_SLUGS = GUIDES.map((g) => g.slug);

import { APP_URL } from "./domain";

export const LOCALE_CODES = ["es", "pt", "fr", "de", "ja", "ko", "hi", "id", "tr"] as const;
export type LocaleCode = (typeof LOCALE_CODES)[number];

export const INTENT_SLUGS = ["oidc-sign-in", "context-scopes", "browser-sdk", "self-hosting"] as const;
export type IntentSlug = (typeof INTENT_SLUGS)[number];

export const INTENT_TO_EN_GUIDE: Record<IntentSlug, string> = {
  "oidc-sign-in": "/guides/oidc-pkce-integration",
  "context-scopes": "/guides/context-bundles-and-scopes",
  "browser-sdk": "/guides/browser-sdk-form-autofill",
  "self-hosting": "/guides/self-hosting-protext-provider",
};

export const INTENT_CODE_SNIPPETS: Record<IntentSlug, string> = {
  "oidc-sign-in": `// 1. OIDC discovery + PKCE (S256) authorization URL
const disc = await (await fetch("https://protext.org/.well-known/openid-configuration")).json();
const url = new URL(disc.authorization_endpoint);
url.searchParams.set("client_id", "px_YOUR_CLIENT_ID");
url.searchParams.set("redirect_uri", "https://myapp.example/cb");
url.searchParams.set("response_type", "code");
url.searchParams.set("scope", "openid profile email context:work offline_access");
url.searchParams.set("code_challenge", s256Challenge);
url.searchParams.set("code_challenge_method", "S256");

// 2. Token exchange returns id_token + context + RS256 context_token
// Verify id_token & context_token against https://protext.org/.well-known/jwks.json`,
  "context-scopes": `{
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
    }
  ],
  "personhood": []
}`,
  "browser-sdk": `# 1. RFC 7591 dynamic public client registration (no secret)
curl -X POST https://protext.org/oidc/register \\
  -H 'content-type: application/json' \\
  -d '{"client_name":"My App","redirect_uris":["https://myapp.example/"]}'

# 2. Browser two-tag integration with /sdk.js
<script src="https://protext.org/sdk.js"
  data-client-id="px_YOUR_CLIENT_ID"
  data-scope="openid profile email context:work"></script>
<button data-protext-signin></button>
<input name="name" data-protext="identity.name">
<textarea name="building" data-protext="work.building"></textarea>`,
  "self-hosting": `# Self-host the MIT PROTEXT/0.1 reference provider
git clone https://github.com/FlicLabs/protext.git
cd protext && npm install
node scripts/keygen.mjs   # generates persistent PROTEXT_JWK (RS256)
# Set DATABASE_URL, PROTEXT_JWK, NEXT_PUBLIC_HOST in .env.local
npm run build && npm start

# Export vault (owner session): GET /api/v0/export
# Revoke token (RFC 7009):      POST /oidc/revoke`,
};

export type LocaleFaq = {
  question: string;
  answer: string;
};

export type LocaleTable = {
  headers: [string, string, string];
  rows: [string, string, string][];
};

export type LocaleIntent = {
  slug: IntentSlug;
  eyebrow: string;
  title: string;
  metaTitle: string;
  description: string;
  summaryLead: string;
  summaryDetail: string;
  tableTitle: string;
  table: LocaleTable;
  codeTitle: string;
  codeNote: string;
  highlightsTitle: string;
  highlights: string[];
  faqs: LocaleFaq[];
};

export type LocaleUiLabels = {
  home: string;
  languages: string;
  guidesEn: string;
  specLink: string;
  developersLink: string;
  quickAnswer: string;
  faqTitle: string;
  topicsTitle: string;
  otherLanguages: string;
  peerTopics: string;
  englishDeepDive: string;
  readGuide: string;
};

export type LocalePack = {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  hubEyebrow: string;
  hubTitle: string;
  hubMetaTitle: string;
  /** Optional absolute <title> (no " · Protext" suffix) tuned for the brand query "protext". */
  hubSeoTitle?: string;
  hubDescription: string;
  hubLead: string;
  hubQuickAnswerLead: string;
  hubQuickAnswerDetail: string;
  /** Optional above-the-fold CTA label linking to the live /demo. */
  hubDemoCta?: string;
  hubTableTitle: string;
  hubTable: LocaleTable;
  hubFaqs: LocaleFaq[];
  ui: LocaleUiLabels;
  intents: Record<IntentSlug, LocaleIntent>;
};

export const EN_LANG_DIRECTORY_FAQS: LocaleFaq[] = [
  {
    question: "Which languages are available in the Protext developer directory?",
    answer:
      "Protext provides developer documentation in 10 languages: English (at /guides, /spec, /developers, and /lang) plus 9 native-language hubs for Spanish (es), Portuguese (pt), French (fr), German (de), Japanese (ja), Korean (ko), Hindi (hi), Indonesian (id), and Turkish (tr).",
  },
  {
    question: "What technical topics are covered inside each localized Protext hub?",
    answer:
      "Every language hub includes a protocol overview page plus four dedicated guides grounded in PROTEXT/0.1 (SPEC.md): OpenID Connect & OAuth 2.1 PKCE sign-in, context bundles and item-level scopes, the zero-secret browser SDK (/sdk.js) with RFC 7591 registration, and vault export, RFC 7009 revocation, and self-hosting under the MIT license.",
  },
  {
    question: "Are the endpoints, scopes, and JSON fields identical across all languages?",
    answer:
      "Yes. Protocol identifiers—such as /.well-known/openid-configuration, /.well-known/protext.json, context:work, identity.name, work.looking-for, memory.note, and RS256 context_token—are wire-format constants defined by PROTEXT/0.1 regardless of the developer's language.",
  },
  {
    question: "Where is the authoritative PROTEXT/0.1 specification published?",
    answer:
      "The normative English specification (SPEC.md) is rendered at https://protext.org/spec and maintained in the open-source MIT repository at https://github.com/FlicLabs/protext.",
  },
  {
    question: "Does Protext support localized user preferences inside a context bundle?",
    answer:
      "Yes. The pref category (scope context:pref) defines well-known kinds pref.language, pref.timezone (mapped to the standard OIDC zoneinfo claim), and pref.tone so applications can honor a person's language and communication preferences once consented.",
  },
  {
    question: "Can developers worldwide self-host a Protext provider in their own region or language?",
    answer:
      "Yes. Because PROTEXT/0.1 is MIT-licensed and uses standard discovery at /.well-known/openid-configuration and /.well-known/protext.json, anyone can deploy an independent provider on their own domain with Postgres, Drizzle, and an RS256 signing key.",
  },
];

export function buildHubAlternates(canonicalPath: string) {
  const languages: Record<string, string> = {
    en: `${APP_URL}/lang`,
    "x-default": `${APP_URL}/lang`,
  };
  for (const code of LOCALE_CODES) {
    languages[code] = `${APP_URL}/lang/${code}`;
  }
  return {
    canonical: `${APP_URL}${canonicalPath}`,
    languages,
  };
}

export function buildIntentAlternates(locale: LocaleCode, slug: IntentSlug) {
  const languages: Record<string, string> = {
    "x-default": `${APP_URL}/lang`,
  };
  for (const code of LOCALE_CODES) {
    languages[code] = `${APP_URL}/lang/${code}/${slug}`;
  }
  return {
    canonical: `${APP_URL}/lang/${locale}/${slug}`,
    languages,
  };
}

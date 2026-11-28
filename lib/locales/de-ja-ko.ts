import type { LocalePack } from "../lang-types";

export const DE_PACK: LocalePack = {
  code: "de",
  nativeName: "Deutsch",
  englishName: "German",
  hubEyebrow: "PROTEXT/0.1 · Entwickler-Hub auf Deutsch",
  hubTitle: "Protext auf Deutsch — Mit eigenem Kontext über OpenID Connect anmelden",
  hubMetaTitle: "Protext auf Deutsch — Offenes OIDC-Kontextprotokoll (PROTEXT/0.1)",
  hubDescription:
    "Technische Dokumentation zu PROTEXT/0.1 auf Deutsch: OpenID Connect Core mit OAuth 2.1 PKCE (S256), context:*-Scopes, Browser-SDK /sdk.js, RFC 7591 und MIT-Self-Hosting.",
  hubLead:
    "PROTEXT/0.1 ist ein offenes, MIT-lizenziertes Protokoll auf Basis von OpenID Connect Core und OAuth 2.1 PKCE, mit dem sich Menschen mit einem selbst kontrollierten, elementweise freigegebenen Kontext-Bundle anmelden.",
  hubQuickAnswerLead:
    "Jede standardkonforme OpenID-Connect-Bibliothek meldet Nutzer über https://protext.org/.well-known/openid-configuration an; Protext-fähige Apps erhalten zusätzlich das typisierte context-Bundle samt RS256-signiertem context_token.",
  hubQuickAnswerDetail:
    "Alle Einträge im Tresor sind standardmäßig privat, Nutzer wählen auf dem Einwilligungsbildschirm jeden Eintrag einzeln aus (memory.* ist standardmäßig abgewählt), können Freigaben sofort widerrufen und den Tresor jederzeit über GET /api/v0/export exportieren.",
  hubTableTitle: "Technischer Überblick über PROTEXT/0.1",
  hubTable: {
    headers: ["Komponente", "Endpunkt / Standard", "Festlegung in SPEC.md"],
    rows: [
      ["OIDC Discovery", "/.well-known/openid-configuration", "Standard-OIDC-Metadaten plus protext_context_endpoint und protext_metadata (§8)"],
      ["Protext-Metadaten", "/.well-known/protext.json", "Version 0.1, 7 Kategorien, bekannte Kinds, Importer und SDK-URL (§8)"],
      ["Anmeldefluss", "GET /oidc/authorize + POST /oidc/token", "Nur authorization_code mit verpflichtendem PKCE S256 für Public Clients (§6)"],
      ["Dynamische Registrierung", "POST /oidc/register (RFC 7591)", "Erzeugt px_* client_id ohne Konto; unterstützt none und client_secret_post (§6.5)"],
      ["Live-Abruf & Signatur", "GET /api/v0/context (?format=jwt)", "Aktuelles Bundle oder RS256-JWS, prüfbar über /.well-known/jwks.json (§5, §6.3)"],
      ["Widerruf & Export", "POST /oidc/revoke · GET /api/v0/export", "RFC-7009-Widerruf und vollständiger Tresor-Export als JSON (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "Was ist PROTEXT/0.1 und wie hängt es mit OpenID Connect zusammen?",
      answer:
        "PROTEXT/0.1 ist ein offenes Profil von OpenID Connect Core und OAuth 2.1 unter MIT-Lizenz. Normale OIDC-Clients erhalten id_token und Standard-Claims, während Protext-fähige Apps zusätzlich ein typisiertes context-Bundle mit Herkunftsnachweis bekommen.",
    },
    {
      question: "Wie funktioniert die elementweise Einwilligung?",
      answer:
        "Apps fordern Kategorie-Scopes wie context:identity, context:work oder context:memory an. Auf dem Einwilligungsbildschirm sieht die Person jeden einzelnen Eintrag samt source.provider und wählt per Checkbox aus; memory.* ist bei neuen Freigaben standardmäßig abgewählt.",
    },
    {
      question: "Werden private Chatverläufe oder Transkripte im Bundle übertragen?",
      answer:
        "Nein. SPEC.md §1.3 und §3.3 untersagen private Transkripte, Chats oder Dateien im Bundle. Übertragen werden nur der einzelne strukturierte Eintrag und seine Provenance-Metadaten.",
    },
    {
      question: "Kann ich Protext im Browser ohne eigenes Backend nutzen?",
      answer:
        "Ja. Über RFC 7591 registrierst du einen Public Client (token_endpoint_auth_method: none) und bindest https://protext.org/sdk.js ein — PKCE S256 und Formular-Autofill via data-protext laufen ohne Client-Secret.",
    },
    {
      question: "Erhalten verbundene Apps spätere Aktualisierungen?",
      answer:
        "Ja für bereits freigegebene Einträge: GET /api/v0/context und /oidc/userinfo liefern den aktuellen Wert und protokollieren jeden Abruf. Später neu angelegte Einträge bleiben privat, bis sie aktiv freigegeben werden.",
    },
    {
      question: "Lässt sich ein eigener Protext-Provider selbst hosten?",
      answer:
        "Ja. Der MIT-lizenzierte Referenz-Provider (Next.js 15, Postgres mit Drizzle und jose) ist föderierbar über /.well-known/protext.json und /.well-known/openid-configuration.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "Sprachen",
    guidesEn: "Entwickler-Guides (EN)",
    specLink: "SPEC.md lesen (PROTEXT/0.1)",
    developersLink: "Zu /developers",
    quickAnswer: "Kurzantwort · PROTEXT/0.1",
    faqTitle: "Häufig gestellte Fragen",
    topicsTitle: "Technische Guides auf Deutsch",
    otherLanguages: "Weitere Sprachen",
    peerTopics: "Weitere deutsche Guides",
    englishDeepDive: "Ausführlicher Guide (EN)",
    readGuide: "Guide öffnen →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "Deutsch · OIDC & OAuth 2.1 PKCE",
      title: "OpenID Connect & OAuth 2.1 PKCE Integration mit Protext",
      metaTitle: "OIDC & OAuth 2.1 PKCE Integration mit Protext (DE)",
      description:
        "Anleitung für authorization_code mit PKCE S256, RFC-9207-iss-Prüfung, Token-Austausch an /oidc/token und RS256-Verifizierung über /.well-known/jwks.json.",
      summaryLead:
        "Protext unterstützt ausschließlich den OpenID-Connect-Authorization-Code-Flow mit verpflichtendem PKCE S256 für Public Clients und liefert id_token, context und context_token direkt in der Antwort von POST /oidc/token.",
      summaryDetail:
        "Authorization Codes laufen nach 300 Sekunden ab und sind mit Replay-Erkennung nur einmal gültig; Access- und ID-Tokens gelten 3600 Sekunden, Refresh-Tokens 90 Tage mit Rotation.",
      tableTitle: "OIDC-Parameter und Sicherheitsregeln in PROTEXT/0.1",
      table: {
        headers: ["Schritt / Parameter", "Wert", "Vorgabe laut SPEC.md"],
        rows: [
          ["Autorisierung", "GET /oidc/authorize", "response_type=code, scope inkl. openid, state, code_challenge_method=S256 (§6.1)"],
          ["Callback-Parameter", "code, state, iss", "Enthält iss nach RFC 9207; freie Loopback-Ports auf localhost/127.0.0.1 (RFC 8252)"],
          ["Code-Austausch", "POST /oidc/token", "5 Min. gültig, Einmalverwendung; doppelter Einsatz widerruft alle Tokens des Grants (§6.2)"],
          ["RS256-Signatur", "GET /.well-known/jwks.json", "Prüft id_token und context_token gegen iss = Provider und aud = client_id (§5)"],
          ["E-Mail-Claim", "email_verified: false", "Referenz-Provider 0.1 verifiziert E-Mail-Adressen nicht vorab (§9)"],
        ],
      },
      codeTitle: "OIDC-Discovery und PKCE-S256-Autorisierungs-URL",
      codeNote: "Direkt kompatibel mit jose, openid-client und jeder Standard-OIDC-Bibliothek.",
      highlightsTitle: "Wichtige Sicherheitsdetails",
      highlights: [
        "Implicit-, Hybrid- und Password-Grants werden nicht unterstützt (§6).",
        "Prüfe immer state, iss sowie die RS256-Signatur von id_token und context_token über /.well-known/jwks.json.",
        "Fordere offline_access nur an, wenn rotierende 90-Tage-Refresh-Tokens benötigt werden (§6.3).",
        "Setze prompt=consent, um den Einwilligungsbildschirm trotz bestehendem Grant erneut anzuzeigen (§6.1).",
      ],
      faqs: [
        {
          question: "Welche grant_types akzeptiert POST /oidc/token?",
          answer:
            "Ausschließlich authorization_code und refresh_token mit Cache-Control: no-store (§6.2).",
        },
        {
          question: "Welche PKCE-Methode verlangt Protext?",
          answer:
            "Nur S256. Sie ist für Public Clients verpflichtend und für Confidential Clients empfohlen (§6.1, §9).",
        },
        {
          question: "Was passiert bei doppelter Einlösung eines Authorization Codes?",
          answer:
            "Der Server löscht sofort alle aus diesem Grant erzeugten Access- und Refresh-Tokens und antwortet mit invalid_grant (§6.2).",
        },
        {
          question: "Warum ist email_verified in PROTEXT/0.1 immer false?",
          answer:
            "Der 0.1-Referenz-Provider bestätigt den E-Mail-Besitz nicht, daher sollten Relying Parties E-Mails nicht ungeprüft zur Kontowiederherstellung nutzen (§9).",
        },
        {
          question: "Wann sollte man context_token statt des einfachen JSON-Felds context prüfen?",
          answer:
            "Wenn das Bundle über den Browser läuft oder an Dritte weitergereicht wird, die per /.well-known/jwks.json kryptografisch prüfen müssen, welcher Provider es ausgestellt hat (§5).",
        },
        {
          question: "Welche Client-Authentifizierungsmethoden kennt /oidc/token?",
          answer:
            "none (Public Clients mit PKCE), client_secret_basic und client_secret_post.",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "Deutsch · Kategorien, Kinds & Provenance",
      title: "Kontext-Bundles, context:*-Scopes und elementweise Einwilligung",
      metaTitle: "Kontext-Bundles & context:*-Scopes in Protext (DE)",
      description:
        "Referenz zu den 7 festen PROTEXT/0.1-Kategorien (identity, contact, link, work, interest, memory, pref), 23 bekannten Kinds, OIDC-Mappings und Provenance.",
      summaryLead:
        "Scopes schalten in PROTEXT/0.1 Kategorien für die Auswahl frei, während der Grant ausschließlich die konkret angehakten Item-IDs speichert.",
      summaryDetail:
        "Jeder Eintrag enthält source.provider, source.imported_at sowie optional eine öffentliche source.url und source.evidence — niemals private Transkripte oder Dateien.",
      tableTitle: "Die 7 festen Kategorien in PROTEXT/0.1",
      table: {
        headers: ["Kategorie / Scope", "Bekannte Kinds", "OIDC-Claim & Verhalten"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "Mappt auf name, preferred_username, picture, birthdate"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "Mappt auf email (email_verified: false) und phone_number"],
          ["link (context:link / profile)", "link.website, link.social (mehrfach), link.booking", "link.website → website; link.* erlaubt { url, label }"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "Vier Multi-Value-Kinds aus dem TeamMeet-Profilmodell"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone mappt auf zoneinfo"],
          ["memory (context:memory)", "memory.note (mehrfach)", "Bei neuen Freigaben standardmäßig abgewählt (§6.1)"],
        ],
      },
      codeTitle: "Wire-Format eines PROTEXT/0.1-Kontext-Bundles",
      codeNote: "Identisch ausgeliefert über POST /oidc/token (context), GET /api/v0/context und /oidc/userinfo (protext).",
      highlightsTitle: "Regeln des Datenmodells",
      highlights: [
        "Eigene Kinds im Format ^[a-z]+\\.[a-z][a-z0-9-]*$ sind zulässig; konforme Apps ignorieren unbekannte Kinds (§3.2, §10).",
        "Eingebaute Importer lesen TeamMeet, America.co sowie ChatGPT-, Claude- und Gemini-Memory-Exporte wortgetreu ohne Umschreiben.",
        "Öffentliche Sichtbarkeit auf protext.org/<handle> ist unabhängig von OIDC-Grants (§3.4).",
        "Das Array personhood ist in 0.1 leer reserviert für optionale Drittanbieter-Nachweise (§7).",
      ],
      faqs: [
        {
          question: "Welche Kategorien entsprechen den OIDC-Scopes profile und email?",
          answer:
            "Nach SPEC.md §4 ist profile ein Alias für context:identity plus context:link, und email ist ein Alias für context:contact.",
        },
        {
          question: "Warum sind memory.*-Einträge standardmäßig abgewählt?",
          answer:
            "SPEC.md §6.1 schreibt vor, dass KI-Erinnerungsnotizen bei neuen Grants nie vorangekreuzt sein dürfen.",
        },
        {
          question: "Welche Werte sind für source.provider zulässig?",
          answer:
            "Ein echter Hostname (z. B. teammeet.io, america.co) oder einer der fünf reservierten Namen: manual, chatgpt, claude, gemini, ai-export (§3.1).",
        },
        {
          question: "Welche bekannten Kinds erlauben mehrere Einträge?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic und memory.note (§3.2).",
        },
        {
          question: "Dürfen Transkripte oder Chatlogs in value gespeichert werden?",
          answer:
            "Nein. SPEC.md §3.3 verbietet eingebettete private Materialien wie Transkripte, Chat-Logs oder Dateien in value.",
        },
        {
          question: "Gibt ein öffentlicher Eintrag auf protext.org/<handle> ihn automatisch an Apps frei?",
          answer:
            "Nein. Sichtbarkeit steuert nur die öffentliche Profilseite; OIDC-Apps sehen nur Elemente aus dem expliziten Grant (§3.4).",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "Deutsch · Browser-SDK & RFC 7591",
      title: "Browser-SDK (/sdk.js), Formular-Autofill & RFC-7591-Registrierung",
      metaTitle: "Browser-SDK /sdk.js & RFC 7591 für Protext (DE)",
      description:
        "Integriere Sign in with Protext im Browser per /sdk.js mit PKCE S256 ohne Client-Secret, data-protext-Autofill und dynamischer Registrierung via POST /oidc/register.",
      summaryLead:
        "Mit POST /oidc/register (RFC 7591) und https://protext.org/sdk.js fügst du PKCE-S256-Login und automatisches Formularausfüllen ohne Geheimnis im Browser hinzu.",
      summaryDetail:
        "Das SDK erzeugt den PKCE-Verifier in sessionStorage, tauscht ?code an /oidc/token aus, bereinigt die Adresszeile per history.replaceState, füllt [data-protext]-Felder aus und feuert protext:signed-in.",
      tableTitle: "Deklarative Attribute und JavaScript-API von /sdk.js",
      table: {
        headers: ["Attribut / Endpunkt", "Zweck", "Verhalten in public/sdk.js"],
        rows: [
          ["POST /oidc/register", "RFC-7591-Registrierung", "Akzeptiert client_name und 1–10 redirect_uris (https oder localhost), liefert px_*"],
          ["data-client-id / data-scope", "<script>-Konfiguration", "Aktiviert deklarativen Modus; Standard-Scope ist \"openid profile email\""],
          ["data-protext-signin", "Login-Button", "Startet Protext.signIn(cfg) mit PKCE S256 und setzt Standardtext falls leer"],
          ["data-protext=\"<kind>\"", "Eingabefelder / img", "Setzt value + input/change-Events, img.src oder textContent; trennt Mehrfachwerte in textarea mit \\n"],
          ["Protext.handleCallback / context", "JS-Methoden", "Verarbeitet den Callback und ermöglicht Live-Abrufe von GET /api/v0/context"],
        ],
      },
      codeTitle: "RFC-7591-Registrierung und deklaratives /sdk.js-Snippet",
      codeNote: "Identisch mit /developers, /demo und public/sdk.js.",
      highlightsTitle: "Praxistipps für Web-Apps",
      highlights: [
        "Nutze token_endpoint_auth_method: \"none\" für reine Browser-Apps und SPAs.",
        "Für eine eigene Callback-Route wie /protext/callback rufe Protext.signIn() und Protext.handleCallback() programmatisch auf.",
        "Reagiere per document.addEventListener(\"protext:signed-in\", ...) auf das erhaltene Bundle.",
        "Mit data-issuer auf dem <script>-Tag lässt sich jeder selbst gehostete PROTEXT/0.1-Provider ansprechen.",
      ],
      faqs: [
        {
          question: "Benötigt /sdk.js ein client_secret im Browser?",
          answer:
            "Nein. Das Browser-SDK arbeitet mit Public Clients und OAuth 2.1 PKCE (S256) völlig ohne client_secret.",
        },
        {
          question: "Brauche ich ein Konto für POST /oidc/register?",
          answer:
            "Nein. RFC 7591 ist offen zugänglich; selbst registrierte Apps werden auf dem Einwilligungsbildschirm entsprechend gekennzeichnet (§6.5).",
        },
        {
          question: "Entfernt /sdk.js den OAuth-Code aus der Browser-URL?",
          answer:
            "Ja. handleCallback bereinigt Query-Parameter und Hash via history.replaceState und löscht den temporären sessionStorage-Eintrag protext:pkce.",
        },
        {
          question: "Was passiert, wenn der Nutzer ein verknüpftes Feld abwählt?",
          answer:
            "Protext.fill() überspringt Felder ohne passenden Eintrag im freigegebenen Bundle und lässt sie unverändert.",
        },
        {
          question: "Sind http://localhost-Redirect-URIs für lokale Tests erlaubt?",
          answer:
            "Ja. localhost und 127.0.0.1 sind ohne HTTPS (ohne #) zulässig und erlauben zur Laufzeit beliebige Loopback-Ports (RFC 8252).",
        },
        {
          question: "Wo kann man /sdk.js live testen?",
          answer:
            "Auf https://protext.org/demo läuft der öffentliche Demo-Client px_demo mit Consent und Formular-Autofill.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "Deutsch · Export, Widerruf & MIT-Self-Hosting",
      title: "Tresor-Export, RFC-7009-Widerruf & eigenen Protext-Provider hosten",
      metaTitle: "Export & Self-Hosting eines Protext-Providers (DE)",
      description:
        "Hoste deinen eigenen MIT-lizenzierten PROTEXT/0.1-Provider mit Next.js 15, Postgres, Drizzle und PROTEXT_JWK inkl. /api/v0/export und RFC 7009.",
      summaryLead:
        "SPEC.md §1.1 verlangt volle Portabilität: GET /api/v0/export exportiert den gesamten Tresor, und der MIT-Referenz-Provider lässt sich mit Next.js 15, Postgres und RS256 auf jeder Domain betreiben.",
      summaryDetail:
        "Setze DATABASE_URL, PROTEXT_JWK (erzeugt über node scripts/keygen.mjs) und NEXT_PUBLIC_HOST — dein Server veröffentlicht daraufhin /.well-known/openid-configuration und /.well-known/protext.json.",
      tableTitle: "Portabilität, Widerruf und Self-Hosting-Konfiguration",
      table: {
        headers: ["Bereich", "Endpunkt / Variable", "Anforderung laut SPEC.md / README.md"],
        rows: [
          ["Vollständiger Export", "GET /api/v0/export", "Lädt <handle>.protext.json mit allen Einträgen, Quellen und Sichtbarkeiten (§6.4)"],
          ["RP-Token-Widerruf", "POST /oidc/revoke (RFC 7009)", "Löscht den Token-Hash und antwortet immer mit HTTP 200"],
          ["Nutzer-Widerruf", "/me/apps", "Sperrt sofort alle Access- und Refresh-Tokens des jeweiligen Grants"],
          ["Signierschlüssel", "PROTEXT_JWK", "Persistenter 2048-Bit-RSA-JWK mit stabiler kid aus node scripts/keygen.mjs"],
          ["Multi-Provider-Discovery", "<handle>@<provider>", "Apps laden /.well-known/protext.json und registrieren sich per RFC 7591 (§8)"],
        ],
      },
      codeTitle: "Eigenen PROTEXT/0.1-Provider aufsetzen",
      codeNote: "Direkt aus README.md; Konformität prüfbar mit tests/prod-smoke.mjs und tests/e2e.mjs.",
      highlightsTitle: "Konformität und 0.2-Roadmap",
      highlights: [
        "Ein konformer Provider setzt §3–§6 und §8 um und besteht die Referenz-Testsuite (§10).",
        "Kein eigener Token, keine Blockchain und keine neue Kryptografie (§1.5).",
        "Der personhood-Slot (§7) darf niemals Voraussetzung für die Anmeldung sein.",
        "Für 0.2 geplant (§9): WebAuthn-Passkeys, SD-JWT VC, W3C Digital Credentials API und ein MCP-Server auf dem Tresor.",
      ],
      faqs: [
        {
          question: "Unter welcher Lizenz stehen Spezifikation und Referenz-Provider?",
          answer:
            "Sowohl SPEC.md als auch der Code unter github.com/FlicLabs/protext stehen unter der MIT-Lizenz.",
        },
        {
          question: "Welchen Stack nutzt der Referenz-Provider?",
          answer:
            "Next.js 15, Postgres über Drizzle ORM, jose für RS256-JWTs/JWKS und bcryptjs für Passwörter in Version 0.1.",
        },
        {
          question: "Was passiert, wenn PROTEXT_JWK in Produktion fehlt?",
          answer:
            "lib/oidc.ts erzeugt dann pro Prozess einen flüchtigen RSA-Schlüssel (ephemeral-*), wodurch Tokens über Instanzen hinweg nicht verifizierbar sind.",
        },
        {
          question: "Was enthält der Download von GET /api/v0/export?",
          answer:
            "Das vollständige PROTEXT/0.1-JSON (<handle>.protext.json) mit sub, handle, issued_at, personhood sowie allen Einträgen inkl. source und visibility.",
        },
        {
          question: "Wirkt ein Widerruf unter /me/apps sofort?",
          answer:
            "Ja. lookupToken prüft bei jedem Aufruf, ob der Grant noch existiert, und lehnt widerrufene Tokens sofort mit HTTP 401 ab.",
        },
        {
          question: "Wie finden Relying Parties einen selbst gehosteten Provider?",
          answer:
            "Über <handle>@<provider> oder https://<provider>/<handle> rufen sie /.well-known/protext.json und /.well-known/openid-configuration dieser Domain ab (§8).",
        },
      ],
    },
  },
};

export const JA_PACK: LocalePack = {
  code: "ja",
  nativeName: "日本語",
  englishName: "Japanese",
  hubEyebrow: "PROTEXT/0.1 · 日本語開発者ハブ",
  hubTitle: "Protext 日本語ガイド — OpenID Connect でコンテキストを持ち運ぶサインイン",
  hubMetaTitle: "Protext 日本語ガイド — オープン OIDC コンテキスト仕様 (PROTEXT/0.1)",
  hubDescription:
    "PROTEXT/0.1 の日本語技術ガイド：OpenID Connect Core と OAuth 2.1 PKCE (S256)、context:* スコープ、ブラウザ SDK (/sdk.js)、RFC 7591 動的登録、MIT セルフホスト。",
  hubLead:
    "PROTEXT/0.1 は OpenID Connect Core と OAuth 2.1 PKCE を拡張する MIT ライセンスのオープンプロトコルです。ユーザーが所有する型付きコンテキストを、項目ごとの同意と出典（provenance）付きでアプリに渡せます。",
  hubQuickAnswerLead:
    "標準の OpenID Connect ライブラリなら https://protext.org/.well-known/openid-configuration を指定するだけでそのまま認証でき、Protext 対応アプリは同意済み context バンドルと RS256 署名付き context_token も同時に受け取れます。",
  hubQuickAnswerDetail:
    "ボールト内の項目はすべて既定で非公開、同意画面で 1 項目ずつチェック可能（memory.* は既定で未選択）、いつでも 1 クリックで取り消せ、GET /api/v0/export で全データをエクスポートできます。",
  hubTableTitle: "PROTEXT/0.1 技術概要",
  hubTable: {
    headers: ["構成要素", "エンドポイント / 仕様", "SPEC.md の定義"],
    rows: [
      ["OIDC ディスカバリ", "/.well-known/openid-configuration", "標準 OIDC メタデータに加え protext_context_endpoint と protext_metadata を公開 (§8)"],
      ["Protext メタデータ", "/.well-known/protext.json", "バージョン 0.1、7 カテゴリ、既知 kind、インポーター、SDK URL (§8)"],
      ["認証フロー", "GET /oidc/authorize + POST /oidc/token", "authorization_code のみ対応。パブリッククライアントは PKCE S256 必須 (§6)"],
      ["動的クライアント登録", "POST /oidc/register (RFC 7591)", "アカウント不要で px_* の client_id を即時発行。none / client_secret_post 対応 (§6.5)"],
      ["ライブ取得と署名", "GET /api/v0/context (?format=jwt)", "最新バンドルまたは /.well-known/jwks.json で検証可能な RS256 JWS (§5, §6.3)"],
      ["失効とエクスポート", "POST /oidc/revoke · GET /api/v0/export", "RFC 7009 トークン失効とボールト全体の JSON エクスポート (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "PROTEXT/0.1 と標準の OpenID Connect の違いは何ですか？",
      answer:
        "PROTEXT/0.1 は OpenID Connect Core と OAuth 2.1 のプロファイルです。通常の OIDC クライアントは標準の id_token とクレームをそのまま利用でき、Protext 対応クライアントはさらに出典付きの型付き context バンドルを受け取ります。",
    },
    {
      question: "項目ごとの同意はどのように機能しますか？",
      answer:
        "アプリは context:identity や context:work などのカテゴリスコープを要求し、同意画面でユーザーは値と source.provider を確認しながらチェックボックスで項目単位に許可します。新規付与時の memory.* は既定で未チェックです。",
    },
    {
      question: "チャット履歴や会議の文字起こしはバンドルに含まれますか？",
      answer:
        "含まれません。SPEC.md §1.3・§3.3 により、元の会話・文字起こし・ファイルをバンドルに含めることは禁止されており、項目本体と公開可能な出典情報（source）だけが渡されます。",
    },
    {
      question: "バックエンドなしのブラウザアプリでも利用できますか？",
      answer:
        "はい。RFC 7591 でパブリッククライアント（token_endpoint_auth_method: none）を登録し、https://protext.org/sdk.js を使えば、シークレット不要で PKCE S256 認証と data-protext フォーム自動入力が可能です。",
    },
    {
      question: "ボールトを更新すると許可済みアプリにも反映されますか？",
      answer:
        "許可済み項目を編集すると GET /api/v0/context や /oidc/userinfo で最新値が返り、閲覧ログが記録されます。付与後に新しく追加した項目は明示的にチェックするまで自動共有されません。",
    },
    {
      question: "独自の Protext プロバイダをセルフホストできますか？",
      answer:
        "はい。Next.js 15・Postgres（Drizzle）・jose で構築されたリファレンス実装は MIT ライセンスで公開されており、/.well-known/protext.json によるマルチプロバイダ発見に対応します。",
    },
  ],
  ui: {
    home: "Protext",
    languages: "言語一覧",
    guidesEn: "英語技術ガイド",
    specLink: "SPEC.md (PROTEXT/0.1) を読む",
    developersLink: "/developers を開く",
    quickAnswer: "要点まとめ · PROTEXT/0.1",
    faqTitle: "よくある質問",
    topicsTitle: "日本語技術ガイド一覧",
    otherLanguages: "他の言語",
    peerTopics: "日本語の関連ガイド",
    englishDeepDive: "英語の詳細ガイド",
    readGuide: "ガイドを読む →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "日本語 · OIDC & OAuth 2.1 PKCE",
      title: "Protext の OpenID Connect・OAuth 2.1 PKCE 実装ガイド",
      metaTitle: "Protext OIDC & OAuth 2.1 PKCE 統合ガイド (JA)",
      description:
        "/.well-known/openid-configuration、PKCE S256、RFC 9207 iss 検証、/oidc/token でのバンドル同時取得、JWKS による RS256 検証を解説。",
      summaryLead:
        "Protext は OpenID Connect Core の authorization_code フローと PKCE S256 に特化しており、POST /oidc/token の 1 往復で id_token・context・RS256 署名済み context_token を取得できます。",
      summaryDetail:
        "認可コードの有効期限は 300 秒・1 回限り（リプレイ検知時は付与済みトークンを全失効）、アクセストークンと ID トークンは 3600 秒、リフレッシュトークンは 90 日で毎回ローテーションします。",
      tableTitle: "PROTEXT/0.1 の OIDC パラメータとセキュリティ仕様",
      table: {
        headers: ["項目 / エンドポイント", "設定値", "SPEC.md の要件"],
        rows: [
          ["認可エンドポイント", "GET /oidc/authorize", "response_type=code、openid を含む scope、state、PKCE S256 必須 (§6.1)"],
          ["リダイレクト応答", "code, state, iss", "RFC 9207 の iss を付与。localhost / 127.0.0.1 は任意ポート許可 (RFC 8252)"],
          ["トークン交換", "POST /oidc/token", "コード期限 5 分・使い切り。再利用時は該当グラントの全トークンを失効 (§6.2)"],
          ["RS256 署名検証", "GET /.well-known/jwks.json", "id_token および context_token の iss / aud (= client_id) を検証 (§5)"],
          ["email クレーム", "email_verified: false", "0.1 ではメール所有確認を行わないため常に false を返却 (§9)"],
        ],
      },
      codeTitle: "OIDC ディスカバリと PKCE S256 リクエスト例",
      codeNote: "jose や openid-client など標準 OIDC ライブラリとそのまま連携できます。",
      highlightsTitle: "実装時の重要ポイント",
      highlights: [
        "implicit・hybrid・password グラントは仕様上非対応です (§6)。",
        "コールバックでは state と RFC 9207 の iss を必ず照合してください。",
        "offline_access を要求すると 90 日有効のローテーション型 refresh_token が発行されます (§6.3)。",
        "既存グラントがあっても同意画面を再表示したい場合は prompt=consent を指定します (§6.1)。",
      ],
      faqs: [
        {
          question: "/oidc/token がサポートする grant_type は何ですか？",
          answer:
            "authorization_code と refresh_token のみです。レスポンスには Cache-Control: no-store が付与されます (§6.2)。",
        },
        {
          question: "PKCE のコードチャレンジ方式はどれを使いますか？",
          answer:
            "S256 のみ受け付けます。パブリッククライアントでは必須、コンフィデンシャルクライアントでも推奨されています (§6.1, §9)。",
        },
        {
          question: "認可コードを 2 回送信するとどうなりますか？",
          answer:
            "リプレイ攻撃対策として、そのグラントから発行されたアクセストークンとリフレッシュトークンがすべて即座に削除され、invalid_grant が返ります (§6.2)。",
        },
        {
          question: "なぜ email_verified が false なのですか？",
          answer:
            "PROTEXT/0.1 リファレンスプロバイダはメール検証を実施しないため、誤用を防ぐ目的で明示的に email_verified: false を返します (§9)。",
        },
        {
          question: "context_token はいつ使うべきですか？",
          answer:
            "ブラウザ経由で受け渡す場合や、別のサーバー・第三者が /.well-known/jwks.json を使って発行元プロバイダを暗号学的に検証したい場合に使用します (§5)。",
        },
        {
          question: "/oidc/token のクライアント認証方式は何に対応していますか？",
          answer:
            "none（PKCE パブリッククライアント）、client_secret_basic、client_secret_post の 3 方式です。",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "日本語 · カテゴリ・スコープ・出典",
      title: "コンテキストバンドル、context:* スコープと項目別同意",
      metaTitle: "Protext コンテキストバンドルと context:* スコープ (JA)",
      description:
        "PROTEXT/0.1 の 7 固定カテゴリ（identity・contact・link・work・interest・memory・pref）、23 種の既知 kind、OIDC マッピングと出典形式を整理。",
      summaryLead:
        "PROTEXT/0.1 では 7 つの固定カテゴリがスコープ単位となり、実際に共有されるのはリクエストされたスコープとユーザーがチェックした項目 ID の積集合だけです。",
      summaryDetail:
        "OIDC 標準の profile（identity + link）や email（contact）とも互換性があり、各項目には source.provider と imported_at が付きますがプライベートな原文は含まれません。",
      tableTitle: "PROTEXT/0.1 の 7 固定カテゴリ一覧",
      table: {
        headers: ["カテゴリ / スコープ", "既知の kind", "OIDC マッピング / 仕様"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "name・preferred_username・picture・birthdate に自動対応"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "email (email_verified: false)・phone_number に対応"],
          ["link (context:link / profile)", "link.website, link.social (複数可), link.booking", "link.website → website。link.* は { url, label } 形式可"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "4 つの複数値 kind は TeamMeet のプロフィールモデル由来"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone は OIDC の zoneinfo クレームに対応"],
          ["memory (context:memory)", "memory.note (複数可)", "新規グラントでは既定で未チェック (§6.1)"],
        ],
      },
      codeTitle: "PROTEXT/0.1 バンドルの JSON ワイヤ形式",
      codeNote: "POST /oidc/token (context)、GET /api/v0/context、/oidc/userinfo (protext) のすべてで同一形式です。",
      highlightsTitle: "データモデル設計のルール",
      highlights: [
        "^[a-z]+\\.[a-z][a-z0-9-]*$ に一致するカスタム kind は有効で、RP は未知の kind を安全に無視する必要があります (§3.2, §10)。",
        "TeamMeet・America.co・ChatGPT/Claude/Gemini メモリエクスポートのインポーターは原文のまま抽出し、推測生成しません。",
        "protext.org/<handle> の公開設定と OIDC グラントは完全に独立しています (§3.4)。",
        "personhood 配列は 0.1 では空で予約されており、将来の任意な本人性証明スロットです (§7)。",
      ],
      faqs: [
        {
          question: "OIDC の profile スコープは何に対応しますか？",
          answer:
            "SPEC.md §4 により profile は context:identity + context:link、email は context:contact のエイリアスです。",
        },
        {
          question: "なぜ memory.note は既定で未選択なのですか？",
          answer:
            "AI メモリが意図せず共有されるのを防ぐため、SPEC.md §6.1 は新規グラント時の memory.* を既定未チェックと定めています。",
        },
        {
          question: "source.provider に入れられる値は何ですか？",
          answer:
            "実際のホスト名（teammeet.io、america.co など）または予約語 manual・chatgpt・claude・gemini・ai-export のいずれかです (§3.1)。",
        },
        {
          question: "複数値を許容する既知の kind はどれですか？",
          answer:
            "link.social、work.building、work.problem、work.looking-for、work.can-help-with、interest.topic、memory.note の 7 種です (§3.2)。",
        },
        {
          question: "value に会話ログや添付ファイルを入れてよいですか？",
          answer:
            "いいえ。SPEC.md §3.3 は文字起こしやチャットログ、ファイルを value に格納することを禁止しています。",
        },
        {
          question: "公開プロフィールに載せた項目は OIDC アプリにも自動共有されますか？",
          answer:
            "いいえ。公開設定は protext.org/<handle> の表示のみを制御し、OIDC アプリは同意済みグラント経由でのみ項目を取得します (§3.4)。",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "日本語 · ブラウザ SDK & RFC 7591",
      title: "ブラウザ SDK (/sdk.js)・フォーム自動入力と RFC 7591 動的登録",
      metaTitle: "Protext ブラウザ SDK /sdk.js と RFC 7591 登録 (JA)",
      description:
        "https://protext.org/sdk.js によるシークレット不要の PKCE S256 サインイン、data-protext 自動入力、POST /oidc/register の利用方法を解説。",
      summaryLead:
        "POST /oidc/register（RFC 7591）でパブリッククライアントを作成し、/sdk.js と data-protext 属性を HTML に追加するだけで、PKCE S256 認証とフォーム自動入力が動作します。",
      summaryDetail:
        "SDK は sessionStorage に code_verifier を一時保存してトークン交換し、history.replaceState で URL から ?code を除去した上で protext:signed-in イベントを発火します。",
      tableTitle: "/sdk.js の属性・API と RFC 7591 仕様",
      table: {
        headers: ["属性 / API", "役割", "public/sdk.js の動作"],
        rows: [
          ["POST /oidc/register", "RFC 7591 動的登録", "client_name と 1〜10 件の redirect_uris（https または localhost）から px_* を発行"],
          ["data-client-id / data-scope", "<script> 属性", "宣言モードを有効化。data-scope の既定値は \"openid profile email\""],
          ["data-protext-signin", "サインインボタン", "クリックで Protext.signIn(cfg) を開始。空要素なら標準ラベルを挿入"],
          ["data-protext=\"<kind>\"", "フォーム自動入力", "value 設定＋input/change イベント発火、img.src や textContent 更新。textarea は改行結合"],
          ["Protext.handleCallback / context", "JS API", "専用コールバック画面でのコード交換および GET /api/v0/context の再取得"],
        ],
      },
      codeTitle: "RFC 7591 登録と /sdk.js の最小 HTML 例",
      codeNote: "/developers・/demo・public/sdk.js と同一の実装パターンです。",
      highlightsTitle: "フロントエンド導入のポイント",
      highlights: [
        "ブラウザ専用アプリは token_endpoint_auth_method を \"none\"（既定値）のまま登録します。",
        "専用ルート（例：/protext/callback）を使う場合は Protext.signIn() と Protext.handleCallback() を直接呼び出します。",
        "document 上の protext:signed-in および protext:error イベントで結果をハンドリングできます。",
        "data-issuer 属性を指定すればセルフホスト版 PROTEXT/0.1 プロバイダにもそのまま接続できます。",
      ],
      faqs: [
        {
          question: "/sdk.js を使う際に client_secret は必要ですか？",
          answer:
            "不要です。パブリッククライアント＋OAuth 2.1 PKCE (S256) のためブラウザに秘密鍵を置く必要はありません。",
        },
        {
          question: "POST /oidc/register の呼び出しにアカウント作成は要りますか？",
          answer:
            "不要です。RFC 7591 により誰でも登録でき、自己登録アプリであることは同意画面上で明示されます (§6.5)。",
        },
        {
          question: "認証後の ?code や ?state は URL に残りますか？",
          answer:
            "残りません。handleCallback 完了時に history.replaceState でクエリ文字列を除去し、sessionStorage の protext:pkce も削除します。",
        },
        {
          question: "ユーザーがフォーム項目に対応するコンテキストを外した場合はどうなりますか？",
          answer:
            "Protext.fill() はバンドルに含まれない kind の要素をスキップするため、元の入力欄は変更されません。",
        },
        {
          question: "ローカル開発用の http://localhost は登録できますか？",
          answer:
            "はい。localhost と 127.0.0.1 はフラグメント (#) なしであれば HTTPS なしでも登録でき、認可時は任意ポートが許可されます (RFC 8252)。",
        },
        {
          question: "実際の動作をブラウザで確認できるデモはありますか？",
          answer:
            "https://protext.org/demo で登録済みパブリッククライアント px_demo を使った自動入力フローを体験できます。",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "日本語 · エクスポート・失効・セルフホスト",
      title: "ボールトエクスポート、RFC 7009 失効と MIT セルフホスト",
      metaTitle: "Protext エクスポート・失効・セルフホストガイド (JA)",
      description:
        "Next.js 15・Postgres・Drizzle・PROTEXT_JWK で MIT ライセンスの PROTEXT/0.1 プロバイダを運用し、/api/v0/export と RFC 7009 失効に対応する方法。",
      summaryLead:
        "PROTEXT/0.1 ではデータポータビリティが必須要件です。GET /api/v0/export でボールト全体を書き出せ、MIT リファレンス実装を自社ドメインへセルフホストできます。",
      summaryDetail:
        "DATABASE_URL・PROTEXT_JWK（node scripts/keygen.mjs で生成）・NEXT_PUBLIC_HOST を設定して起動すると、/.well-known/openid-configuration と /.well-known/protext.json が公開されます。",
      tableTitle: "ポータビリティ・失効・セルフホスト設定",
      table: {
        headers: ["項目", "エンドポイント / 環境変数", "SPEC.md・README.md の要件"],
        rows: [
          ["全件エクスポート", "GET /api/v0/export", "全項目・出典・公開設定を含む <handle>.protext.json をダウンロード (§6.4)"],
          ["RP 側トークン失効", "POST /oidc/revoke (RFC 7009)", "トークンハッシュを削除し常に HTTP 200 を返却"],
          ["ユーザー側グラント失効", "/me/apps", "対象アプリの access_token / refresh_token を即時 401 無効化"],
          ["署名鍵", "PROTEXT_JWK", "node scripts/keygen.mjs で生成する永続 RS256 秘密 JWK"],
          ["マルチプロバイダ発見", "<handle>@<provider>", "/.well-known/protext.json 取得と RFC 7591 登録によるフェデレーション (§8)"],
        ],
      },
      codeTitle: "MIT リファレンスプロバイダの構築手順",
      codeNote: "README.md の手順に準拠し、tests/prod-smoke.mjs で稼働確認できます。",
      highlightsTitle: "準拠要件と 0.2 ロードマップ",
      highlights: [
        "準拠プロバイダは §3〜§6・§8 を実装し、リポジトリのテストスイートに合格する必要があります (§10)。",
        "独自トークンやブロックチェーン、独自暗号は一切不要です (§1.5)。",
        "personhood スロット (§7) は常に任意であり、プロバイダはサインイン条件にできません。",
        "0.2 計画 (§9)：WebAuthn パスキー、SD-JWT VC 選択的開示、W3C Digital Credentials API、ボールト向け MCP サーバー。",
      ],
      faqs: [
        {
          question: "仕様書とリファレンス実装のライセンスは何ですか？",
          answer:
            "SPEC.md および github.com/FlicLabs/protext のコードはすべて MIT ライセンスです。",
        },
        {
          question: "リファレンス実装の技術スタックは何ですか？",
          answer:
            "Next.js 15、Postgres（Drizzle ORM）、RS256/JWKS 用の jose、0.1 パスワード認証用の bcryptjs です。",
        },
        {
          question: "本番環境で PROTEXT_JWK を設定しないとどうなりますか？",
          answer:
            "プロセスごとにメモリ上の一時 RSA 鍵（kid が ephemeral-*）が生成され、複数インスタンス間で JWT 検証に失敗するため、本番では必ず固定鍵を設定してください。",
        },
        {
          question: "GET /api/v0/export で取得できる内容は何ですか？",
          answer:
            "sub・handle・issued_at・personhood と、すべてのボールト項目（出典 source と公開設定 visibility を含む）を格納した <handle>.protext.json です。",
        },
        {
          question: "/me/apps でアプリを解除するとトークンはすぐ止まりますか？",
          answer:
            "はい。lookupToken が毎回グラントの存在を確認するため、access_token も refresh_token も即座に 401 で拒否されます。",
        },
        {
          question: "セルフホストしたプロバイダをアプリはどう見つけますか？",
          answer:
            "<handle>@<provider> または https://<provider>/<handle> から対象ドメインの /.well-known/protext.json と /.well-known/openid-configuration を取得します (§8)。",
        },
      ],
    },
  },
};

export const KO_PACK: LocalePack = {
  code: "ko",
  nativeName: "한국어",
  englishName: "Korean",
  hubEyebrow: "PROTEXT/0.1 · 한국어 개발자 허브",
  hubTitle: "Protext 한국어 가이드 — OpenID Connect 기반 컨텍스트 로그인",
  hubMetaTitle: "Protext 한국어 가이드 — 오픈 OIDC 컨텍스트 프로토콜 (PROTEXT/0.1)",
  hubDescription:
    "PROTEXT/0.1 한국어 기술 문서: OpenID Connect Core 및 OAuth 2.1 PKCE(S256), context:* 스코프, 브라우저 SDK(/sdk.js), RFC 7591 동적 등록, MIT 셀프 호스팅.",
  hubLead:
    "PROTEXT/0.1은 OpenID Connect Core와 OAuth 2.1 PKCE를 확장한 MIT 라이선스 오픈 프로토콜로, 사용자가 소유한 컨텍스트를 항목별 동의와 출처(provenance)와 함께 앱에 전달합니다.",
  hubQuickAnswerLead:
    "표준 OpenID Connect 라이브러리라면 https://protext.org/.well-known/openid-configuration만 연결해 바로 로그인할 수 있으며, Protext 지원 앱은 동의된 context 번들과 RS256 서명 context_token까지 함께 받습니다.",
  hubQuickAnswerDetail:
    "볼트의 모든 항목은 기본적으로 비공개이며, 동의 화면에서 문장 단위로 선택(memory.*는 기본 미선택)하고, 언제든 원클릭 철회와 GET /api/v0/export 전체 내보내기가 가능합니다.",
  hubTableTitle: "PROTEXT/0.1 기술 요약",
  hubTable: {
    headers: ["구성 요소", "엔드포인트 / 표준", "SPEC.md 명세"],
    rows: [
      ["OIDC 디스커버리", "/.well-known/openid-configuration", "표준 OIDC 메타데이터 + protext_context_endpoint, protext_metadata (§8)"],
      ["Protext 메타데이터", "/.well-known/protext.json", "버전 0.1, 7개 카테고리, 표준 kind, 임포터, SDK URL (§8)"],
      ["인증 플로우", "GET /oidc/authorize + POST /oidc/token", "authorization_code 전용, 공개 클라이언트 PKCE S256 필수 (§6)"],
      ["동적 등록", "POST /oidc/register (RFC 7591)", "계정 없이 px_* client_id 발급, none / client_secret_post 지원 (§6.5)"],
      ["실시간 조회 및 서명", "GET /api/v0/context (?format=jwt)", "최신 번들 또는 /.well-known/jwks.json 검증용 RS256 JWS (§5, §6.3)"],
      ["철회 및 내보내기", "POST /oidc/revoke · GET /api/v0/export", "RFC 7009 토큰 철회 및 볼트 전체 JSON 내보내기 (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "PROTEXT/0.1과 일반 OpenID Connect의 차이는 무엇인가요?",
      answer:
        "PROTEXT/0.1은 OpenID Connect Core 및 OAuth 2.1 프로파일입니다. 일반 OIDC 클라이언트는 표준 id_token과 클레임을 그대로 받고, Protext 지원 앱은 출처가 포함된 타입별 context 번들을 추가로 받습니다.",
    },
    {
      question: "항목별 동의는 어떻게 동작하나요?",
      answer:
        "앱이 context:identity, context:work 같은 카테고리 스코프를 요청하면, 동의 화면에서 사용자가 각 항목의 값과 source.provider를 보고 체크박스로 선택합니다. 신규 권한 부여 시 memory.*는 기본 미선택입니다.",
    },
    {
      question: "원본 대화 기록이나 회의 녹취록도 번들에 들어가나요?",
      answer:
        "아니요. SPEC.md §1.3 및 §3.3에 따라 비공개 대화·녹취록·파일은 번들에 포함할 수 없으며, 추출된 항목과 공개 가능한 출처(source)만 전달됩니다.",
    },
    {
      question: "백엔드 없이 브라우저 앱에서도 Protext를 붙일 수 있나요?",
      answer:
        "네. RFC 7591로 공개 클라이언트(token_endpoint_auth_method: none)를 등록하고 https://protext.org/sdk.js를 불러오면 비밀키 없이 PKCE S256 로그인과 data-protext 폼 자동 채우기를 쓸 수 있습니다.",
    },
    {
      question: "볼트 내용을 수정하면 이미 허용한 앱에도 반영되나요?",
      answer:
        "네. 허용된 항목을 수정하면 GET /api/v0/context와 /oidc/userinfo에서 최신 값이 반환되고 접근 로그에 기록됩니다. 나중에 새로 추가한 항목은 직접 체크하기 전까지 자동 공유되지 않습니다.",
    },
    {
      question: "직접 Protext 프로바이더를 셀프 호스팅할 수 있나요?",
      answer:
        "네. Next.js 15, Postgres(Drizzle), jose 기반 참조 구현이 MIT 라이선스로 공개되어 있으며 /.well-known/protext.json을 통해 멀티 프로바이더 탐색을 지원합니다.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "언어",
    guidesEn: "영문 개발자 가이드",
    specLink: "SPEC.md (PROTEXT/0.1) 보기",
    developersLink: "/developers 열기",
    quickAnswer: "핵심 요약 · PROTEXT/0.1",
    faqTitle: "자주 묻는 질문",
    topicsTitle: "한국어 기술 가이드",
    otherLanguages: "다른 언어",
    peerTopics: "다른 한국어 가이드",
    englishDeepDive: "영문 상세 가이드",
    readGuide: "가이드 보기 →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "한국어 · OIDC & OAuth 2.1 PKCE",
      title: "Protext OpenID Connect 및 OAuth 2.1 PKCE 연동 가이드",
      metaTitle: "Protext OIDC & OAuth 2.1 PKCE 연동 가이드 (KO)",
      description:
        "/.well-known/openid-configuration, PKCE S256, RFC 9207 iss 검증, /oidc/token 응답 및 JWKS RS256 서명 검증 방법 안내.",
      summaryLead:
        "Protext는 공개 클라이언트에 PKCE S256이 필수인 OpenID Connect authorization_code 플로우만 지원하며, POST /oidc/token 한 번으로 id_token, context, RS256 서명 context_token을 반환합니다.",
      summaryDetail:
        "인가 코드는 300초 유효·1회용(재사용 시 해당 권한의 모든 토큰 즉시 철회)이며, 액세스·ID 토큰은 3600초, 리프레시 토큰은 90일 유효로 갱신 시마다 회전합니다.",
      tableTitle: "PROTEXT/0.1 OIDC 파라미터 및 보안 규칙",
      table: {
        headers: ["단계 / 파라미터", "값", "SPEC.md 요구사항"],
        rows: [
          ["인가 요청", "GET /oidc/authorize", "response_type=code, openid 포함 scope, state, PKCE S256 필수 (§6.1)"],
          ["리다이렉트 응답", "code, state, iss", "RFC 9207 iss 포함, localhost/127.0.0.1 루프백 임의 포트 허용 (RFC 8252)"],
          ["토큰 교환", "POST /oidc/token", "코드 5분·단일 사용, 재전송 시 부여된 모든 토큰 철회 (§6.2)"],
          ["RS256 검증", "GET /.well-known/jwks.json", "id_token 및 context_token의 iss·aud(= client_id) 검증 (§5)"],
          ["이메일 클레임", "email_verified: false", "0.1 프로바이더는 이메일 소유 확인을 하지 않으므로 false 고정 (§9)"],
        ],
      },
      codeTitle: "OIDC 디스커버리 및 PKCE S256 요청 예시",
      codeNote: "jose, openid-client 등 표준 OIDC 라이브러리와 바로 호환됩니다.",
      highlightsTitle: "구현 체크포인트",
      highlights: [
        "implicit, hybrid, password grant는 지원하지 않습니다 (§6).",
        "콜백에서 state와 RFC 9207 iss 파라미터를 반드시 검증하세요.",
        "장기 백그라운드 조회가 필요할 때만 offline_access 스코프를 요청하세요 (§6.3).",
        "기존 권한이 있더라도 항목 체크박스를 다시 보여 주려면 prompt=consent를 전달하세요 (§6.1).",
      ],
      faqs: [
        {
          question: "/oidc/token에서 지원하는 grant_type은 무엇인가요?",
          answer:
            "authorization_code와 refresh_token 두 가지만 지원하며 Cache-Control: no-store 헤더를 반환합니다 (§6.2).",
        },
        {
          question: "PKCE 방식 중 어떤 메서드를 써야 하나요?",
          answer:
            "S256만 허용됩니다. 공개 클라이언트는 필수이며 기밀 클라이언트에도 권장됩니다 (§6.1, §9).",
        },
        {
          question: "인가 코드를 두 번 보내면 어떻게 되나요?",
          answer:
            "재사용을 감지하면 해당 권한에서 발급된 모든 토큰을 즉시 삭제하고 invalid_grant 오류를 반환합니다 (§6.2).",
        },
        {
          question: "email_verified가 항상 false인 이유는 무엇인가요?",
          answer:
            "0.1 참조 프로바이더는 이메일 인증 절차를 거치지 않기 때문에 계정 복구 오용을 막고자 false를 명시합니다 (§9).",
        },
        {
          question: "context와 context_token의 차이는 무엇인가요?",
          answer:
            "context는 일반 JSON 번들이고, context_token은 제3자 검증을 위해 { sub, protext }를 RS256으로 서명한 JWS입니다 (§5).",
        },
        {
          question: "/oidc/token은 어떤 클라이언트 인증 방식을 지원하나요?",
          answer:
            "none(PKCE 공개 클라이언트), client_secret_basic, client_secret_post를 지원합니다.",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "한국어 · 카테고리, 스코프 및 출처",
      title: "컨텍스트 번들, context:* 스코프 및 항목별 동의 모델",
      metaTitle: "Protext 컨텍스트 번들과 context:* 스코프 (KO)",
      description:
        "PROTEXT/0.1의 7개 고정 카테고리(identity, contact, link, work, interest, memory, pref), 23개 표준 kind, OIDC 매핑 및 출처 스키마 정리.",
      summaryLead:
        "PROTEXT/0.1에서 스코프는 카테고리를 여는 단위이며, 실제 앱이 받는 데이터는 요청된 스코프와 사용자가 체크한 항목 ID의 교집합뿐입니다.",
      summaryDetail:
        "OIDC 호환 별칭 profile(identity + link)과 email(contact)을 지원하며, 모든 항목에는 source.provider와 imported_at이 포함되고 비공개 원문은 제외됩니다.",
      tableTitle: "PROTEXT/0.1 7개 고정 카테고리",
      table: {
        headers: ["카테고리 / 스코프", "표준 kind", "OIDC 매핑 및 규칙"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "name, preferred_username, picture, birthdate로 매핑"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "email (email_verified: false), phone_number로 매핑"],
          ["link (context:link / profile)", "link.website, link.social (다중), link.booking", "link.website → website, link.*는 { url, label } 지원"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "4개 다중 값 kind는 TeamMeet 프로필 모델 기반"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone은 OIDC zoneinfo 클레임으로 매핑"],
          ["memory (context:memory)", "memory.note (다중)", "신규 동의 화면에서 기본 미선택 (§6.1)"],
        ],
      },
      codeTitle: "PROTEXT/0.1 번들 JSON 형식",
      codeNote: "POST /oidc/token(context), GET /api/v0/context, /oidc/userinfo(protext) 모두 동일한 구조를 사용합니다.",
      highlightsTitle: "데이터 모델 핵심 규칙",
      highlights: [
        "^[a-z]+\\.[a-z][a-z0-9-]*$ 문법에 맞는 사용자 정의 kind를 허용하며, 앱은 모르는 kind를 무시해야 합니다 (§3.2, §10).",
        "내장 임포터는 TeamMeet, America.co 및 ChatGPT/Claude/Gemini 메모리 내보내기를 추론 없이 원문 그대로 파싱합니다.",
        "protext.org/<handle> 공개 여부와 OIDC 권한 부여는 완전히 분리되어 있습니다 (§3.4).",
        "personhood 배열은 0.1에서 빈 배열로 예약되어 있으며 추후 선택적 신원 증명에 사용됩니다 (§7).",
      ],
      faqs: [
        {
          question: "profile과 email 스코프는 어떤 카테고리를 여나요?",
          answer:
            "SPEC.md §4에 따라 profile은 context:identity + context:link, email은 context:contact의 별칭입니다.",
        },
        {
          question: "왜 memory.* 항목은 기본적으로 체크 해제되어 있나요?",
          answer:
            "AI 메모리 노트가 의도치 않게 공유되지 않도록 SPEC.md §6.1에서 신규 부여 시 미선택을 의무화하고 있습니다.",
        },
        {
          question: "source.provider에는 어떤 값이 들어갈 수 있나요?",
          answer:
            "실제 호스트명(예: teammeet.io, america.co) 또는 예약어 manual, chatgpt, claude, gemini, ai-export 중 하나입니다 (§3.1).",
        },
        {
          question: "다중 값을 지원하는 표준 kind는 무엇인가요?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic, memory.note 총 7종입니다 (§3.2).",
        },
        {
          question: "대화 로그나 파일을 value에 넣을 수 있나요?",
          answer:
            "아니요. SPEC.md §3.3은 비공개 녹취록, 채팅 로그, 파일을 value에 포함하는 것을 금지합니다.",
        },
        {
          question: "공개 프로필에 올린 항목은 OIDC 앱에도 자동 제공되나요?",
          answer:
            "아니요. 공개 여부는 protext.org/<handle> 페이지에만 적용되며, 앱은 사용자가 체크한 권한을 통해서만 항목을 받습니다 (§3.4).",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "한국어 · 브라우저 SDK & RFC 7591",
      title: "브라우저 SDK(/sdk.js), 폼 자동 채우기 및 RFC 7591 동적 등록",
      metaTitle: "Protext 브라우저 SDK /sdk.js 및 RFC 7591 등록 (KO)",
      description:
        "https://protext.org/sdk.js로 클라이언트 비밀키 없이 PKCE S256 로그인, data-protext 자동 채우기, POST /oidc/register 등록을 구현하세요.",
      summaryLead:
        "POST /oidc/register(RFC 7591)로 공개 클라이언트를 등록하고 HTML에 /sdk.js와 data-protext 속성을 추가하면 브라우저에서 비밀키 없이 PKCE S256 로그인과 폼 자동 채우기가 동작합니다.",
      summaryDetail:
        "SDK가 sessionStorage에 PKCE 검증기를 저장해 토큰을 교환한 뒤 history.replaceState로 URL 쿼리를 정리하고 protext:signed-in 이벤트를 발생시킵니다.",
      tableTitle: "/sdk.js 선언형 속성 및 JavaScript API",
      table: {
        headers: ["속성 / API", "역할", "public/sdk.js 동작"],
        rows: [
          ["POST /oidc/register", "RFC 7591 등록", "client_name과 1~10개 redirect_uris(https 또는 localhost)로 px_* 발급"],
          ["data-client-id / data-scope", "<script> 설정", "선언형 모드 활성화, data-scope 기본값은 \"openid profile email\""],
          ["data-protext-signin", "로그인 버튼", "클릭 시 PKCE S256 Protext.signIn(cfg) 실행, 빈 버튼이면 기본 라벨 삽입"],
          ["data-protext=\"<kind>\"", "자동 채우기 대상", "value 설정 + input/change 이벤트, img.src/textContent 갱신, textarea는 줄바꿈 결합"],
          ["Protext.handleCallback / context", "JS 메서드", "전용 콜백 라우트 처리 및 GET /api/v0/context 재조회 지원"],
        ],
      },
      codeTitle: "RFC 7591 등록 및 /sdk.js HTML 예시",
      codeNote: "/developers, /demo 및 public/sdk.js의 실제 사용 패턴과 동일합니다.",
      highlightsTitle: "프론트엔드 적용 팁",
      highlights: [
        "브라우저 앱·SPA는 token_endpoint_auth_method를 기본값 \"none\"으로 유지하세요.",
        "별도 콜백 경로(/protext/callback)를 쓴다면 Protext.signIn()과 Protext.handleCallback()을 직접 호출하세요.",
        "document의 protext:signed-in 및 protext:error 이벤트로 번들 수신과 오류를 처리할 수 있습니다.",
        "data-issuer 속성을 지정하면 셀프 호스팅 PROTEXT/0.1 프로바이더에도 연결됩니다.",
      ],
      faqs: [
        {
          question: "/sdk.js 사용 시 브라우저에 client_secret이 필요한가요?",
          answer:
            "아니요. OAuth 2.1 PKCE(S256) 공개 클라이언트 방식이므로 브라우저 코드에 비밀키가 전혀 필요하지 않습니다.",
        },
        {
          question: "POST /oidc/register를 호출하려면 계정이 필요한가요?",
          answer:
            "아니요. RFC 7591 개방 엔드포인트이며, 자체 등록된 앱은 동의 화면에 그 사실이 표시됩니다 (§6.5).",
        },
        {
          question: "로그인 후 주소창에 ?code가 남나요?",
          answer:
            "남지 않습니다. handleCallback 완료 시 history.replaceState로 쿼리를 제거하고 sessionStorage의 protext:pkce 키도 삭제합니다.",
        },
        {
          question: "사용자가 특정 항목을 체크 해제하면 연결된 입력칸은 어떻게 되나요?",
          answer:
            "Protext.fill()이 해당 kind가 없는 입력 요소를 건너뛰어 기존 값을 그대로 유지합니다.",
        },
        {
          question: "로컬 테스트용 http://localhost 리다이렉트 URI도 등록되나요?",
          answer:
            "네. 프래그먼트(#)가 없는 localhost 및 127.0.0.1은 HTTPS 없이 등록 가능하며, 인가 시 임의 포트가 허용됩니다 (RFC 8252).",
        },
        {
          question: "/sdk.js 데모를 직접 확인해 볼 수 있나요?",
          answer:
            "https://protext.org/demo에서 공개 데모 클라이언트 px_demo의 동의 및 자동 입력 흐름을 체험할 수 있습니다.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "한국어 · 내보내기, 철회 및 MIT 셀프 호스팅",
      title: "볼트 내보내기, RFC 7009 철회 및 Protext 프로바이더 셀프 호스팅",
      metaTitle: "Protext 내보내기 및 MIT 셀프 호스팅 가이드 (KO)",
      description:
        "Next.js 15, Postgres, Drizzle, PROTEXT_JWK로 MIT 라이선스 PROTEXT/0.1 프로바이더를 직접 운영하고 /api/v0/export 및 RFC 7009 철회를 구성하세요.",
      summaryLead:
        "PROTEXT/0.1은 떠날 수 있는 자유를 프로토콜에 명시합니다: GET /api/v0/export로 전체 볼트를 내보내고, MIT 참조 프로바이더를 직접 호스팅할 수 있습니다.",
      summaryDetail:
        "DATABASE_URL, PROTEXT_JWK(node scripts/keygen.mjs로 생성), NEXT_PUBLIC_HOST를 설정하면 자체 도메인에서 /.well-known/openid-configuration과 /.well-known/protext.json이 제공됩니다.",
      tableTitle: "이동성, 철회 및 셀프 호스팅 구성",
      table: {
        headers: ["영역", "엔드포인트 / 환경 변수", "SPEC.md · README.md 기준"],
        rows: [
          ["전체 내보내기", "GET /api/v0/export", "모든 항목·출처·공개 설정이 담긴 <handle>.protext.json 다운로드 (§6.4)"],
          ["RP 토큰 철회", "POST /oidc/revoke (RFC 7009)", "토큰 해시를 삭제하고 항상 HTTP 200 반환"],
          ["사용자 권한 철회", "/me/apps", "해당 앱의 access_token 및 refresh_token 즉시 401 무효화"],
          ["서명 키", "PROTEXT_JWK", "node scripts/keygen.mjs로 생성하는 영구 2048비트 RSA JWK"],
          ["멀티 프로바이더 탐색", "<handle>@<provider>", "/.well-known/protext.json 조회 및 RFC 7591 자동 등록 (§8)"],
        ],
      },
      codeTitle: "MIT 참조 프로바이더 실행 방법",
      codeNote: "README.md의 공식 절차이며 tests/prod-smoke.mjs로 검증할 수 있습니다.",
      highlightsTitle: "준수 기준 및 0.2 로드맵",
      highlights: [
        "준수 프로바이더는 §3~§6과 §8을 구현하고 저장소 테스트 스위트를 통과해야 합니다 (§10).",
        "자체 토큰, 블록체인, 새로운 암호 체계 없이 표준 OIDC/OAuth 2.1만 사용합니다 (§1.5).",
        "personhood 슬롯(§7)은 선택 사항이며 로그인 필수 조건으로 강제할 수 없습니다.",
        "0.2 로드맵(§9): WebAuthn 패스키, SD-JWT VC 선택적 공개, W3C Digital Credentials API, 볼트용 MCP 서버.",
      ],
      faqs: [
        {
          question: "Protext 명세와 참조 구현의 라이선스는 무엇인가요?",
          answer:
            "SPEC.md와 github.com/FlicLabs/protext의 참조 구현 모두 MIT 라이선스입니다.",
        },
        {
          question: "참조 프로바이더의 기술 스택은 무엇인가요?",
          answer:
            "Next.js 15, Drizzle ORM 기반 Postgres, RS256/JWKS용 jose, 0.1 비밀번호 해싱용 bcryptjs입니다.",
        },
        {
          question: "프로덕션에서 PROTEXT_JWK를 비워 두면 어떻게 되나요?",
          answer:
            "프로세스마다 임시 인메모리 RSA 키(kid가 ephemeral-*)가 생성되어 멀티 인스턴스 검증이 깨지므로 운영 환경에서는 반드시 고정 키를 설정해야 합니다.",
        },
        {
          question: "GET /api/v0/export 결과에는 무엇이 포함되나요?",
          answer:
            "sub, handle, issued_at, personhood와 함께 볼트의 모든 항목, 출처(source), 공개 여부(visibility)가 포함된 <handle>.protext.json 파일입니다.",
        },
        {
          question: "/me/apps에서 앱 권한을 해제하면 바로 적용되나요?",
          answer:
            "네. lookupToken이 매 요청마다 grant 존재 여부를 확인하므로 access_token과 refresh_token 모두 즉시 401로 차단됩니다.",
        },
        {
          question: "앱은 셀프 호스팅된 프로바이더를 어떻게 찾나요?",
          answer:
            "<handle>@<provider> 또는 https://<provider>/<handle> 주소에서 해당 도메인의 /.well-known/protext.json과 /.well-known/openid-configuration을 조회합니다 (§8).",
        },
      ],
    },
  },
};

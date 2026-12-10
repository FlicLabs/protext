import type { LocalePack } from "../lang-types";

export const HI_PACK: LocalePack = {
  code: "hi",
  nativeName: "हिन्दी",
  englishName: "Hindi",
  hubEyebrow: "PROTEXT/0.1 · हिन्दी डेवलपर हब",
  hubTitle: "Protext: अपने कॉन्टेक्स्ट के साथ साइन-इन करें — आपकी सहमति से",
  hubMetaTitle: "Protext हिन्दी में — ओपन OIDC कॉन्टेक्स्ट प्रोटोकॉल (PROTEXT/0.1)",
  hubSeoTitle: "Protext: अपने कॉन्टेक्स्ट के साथ साइन-इन का ओपन प्रोटोकॉल",
  hubDescription:
    "Protext एक ओपन MIT प्रोटोकॉल है जो OpenID Connect पर बना है: अपने कॉन्टेक्स्ट के साथ साइन-इन करें और हर आइटम पर खुद तय करें कि क्या साझा हो। स्पेक देखें।",
  hubLead:
    "Protext एक ओपन, MIT-लाइसेंस प्रोटोकॉल (PROTEXT/0.1) है जो OpenID Connect पर बना है। कोई भी OIDC ऐप आपको नाम और ईमेल से साइन-इन करा सकता है; Protext-सक्षम ऐप को केवल वही कॉन्टेक्स्ट आइटम मिलते हैं जिन्हें आप चुनते हैं, हर आइटम के स्रोत के साथ।",
  hubQuickAnswerLead:
    "कोई भी मानक OpenID Connect लाइब्रेरी https://protext.org/.well-known/openid-configuration से तुरंत साइन-इन कर सकती है, जबकि Protext-सक्षम ऐप्स को स्वीकृत context बंडल और RS256-हस्ताक्षरित context_token भी मिलता है।",
  hubQuickAnswerDetail:
    "वॉल्ट का हर आइटम डिफ़ॉल्ट रूप से निजी रहता है, उपयोगकर्ता सहमति स्क्रीन पर एक-एक आइटम चुनता है (memory.* डिफ़ॉल्ट रूप से अनचेक रहता है), एक क्लिक में एक्सेस रद्द कर सकता है और GET /api/v0/export से पूरा वॉल्ट एक्सपोर्ट कर सकता है।",
  hubDemoCta: "लाइव डेमो आज़माएँ",
  hubTableTitle: "PROTEXT/0.1 तकनीकी सारांश",
  hubTable: {
    headers: ["घटक", "एंडपॉइंट / मानक", "SPEC.md विवरण"],
    rows: [
      ["OIDC डिस्कवरी", "/.well-known/openid-configuration", "मानक OIDC मेटाडेटा तथा protext_context_endpoint और protext_metadata (§8)"],
      ["Protext मेटाडेटा", "/.well-known/protext.json", "संस्करण 0.1, 7 श्रेणियाँ, ज्ञात kinds, इम्पोर्टर और SDK URL (§8)"],
      ["ऑथराइज़ेशन फ़्लो", "GET /oidc/authorize + POST /oidc/token", "केवल authorization_code; पब्लिक क्लाइंट के लिए PKCE S256 अनिवार्य (§6)"],
      ["डायनामिक रजिस्ट्रेशन", "POST /oidc/register (RFC 7591)", "बिना खाता बनाए px_* client_id; none और client_secret_post समर्थित (§6.5)"],
      ["लाइव रीड और JWS", "GET /api/v0/context (?format=jwt)", "लाइव बंडल या /.well-known/jwks.json से सत्यापित होने वाला RS256 JWS (§5, §6.3)"],
      ["रिवोकेशन और एक्सपोर्ट", "POST /oidc/revoke · GET /api/v0/export", "RFC 7009 टोकन रिवोकेशन और संपूर्ण वॉल्ट JSON एक्सपोर्ट (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "PROTEXT/0.1 क्या है और यह OpenID Connect से कैसे जुड़ता है?",
      answer:
        "PROTEXT/0.1, OpenID Connect Core और OAuth 2.1 का एक ओपन, MIT-लाइसेंस प्रोफ़ाइल है। सामान्य OIDC क्लाइंट को मानक id_token व क्लेम मिलते हैं, जबकि Protext-सक्षम ऐप्स को स्रोत जानकारी सहित टाइप्ड context बंडल भी मिलता है।",
    },
    {
      question: "Protext में आइटम-स्तरीय सहमति कैसे काम करती है?",
      answer:
        "ऐप्स context:identity, context:work या context:memory जैसे श्रेणी स्कोप मांगते हैं। सहमति स्क्रीन पर व्यक्ति प्रत्येक आइटम का मान और source.provider देखकर चेकबॉक्स से चुनता है; नए ग्रांट में memory.* डिफ़ॉल्ट अनचेक रहता है।",
    },
    {
      question: "क्या बंडल में निजी चैट या मीटिंग ट्रांसक्रिप्ट भेजे जाते हैं?",
      answer:
        "नहीं। SPEC.md §1.3 और §3.3 के अनुसार निजी बातचीत, ट्रांसक्रिप्ट या फ़ाइलें कभी बंडल का हिस्सा नहीं बनतीं; केवल आइटम और उसका सार्वजनिक स्रोत (source) जाता है।",
    },
    {
      question: "क्या बिना बैकएंड वाले ब्राउज़र ऐप में Protext जोड़ सकते हैं?",
      answer:
        "हाँ। RFC 7591 से पब्लिक क्लाइंट (token_endpoint_auth_method: none) रजिस्टर करें और https://protext.org/sdk.js जोड़ें — बिना किसी सीक्रेट के PKCE S256 लॉगिन और data-protext फ़ॉर्म ऑटोफ़िल काम करता है।",
    },
    {
      question: "क्या वॉल्ट अपडेट करने पर अनुमत ऐप्स को नया मान मिलता है?",
      answer:
        "हाँ, पहले से स्वीकृत आइटम अपडेट करने पर GET /api/v0/context और /oidc/userinfo नया मान लौटाते हैं और एक्सेस लॉग दर्ज करते हैं। बाद में जोड़े गए नए आइटम तब तक निजी रहते हैं जब तक आप उन्हें टिक न करें।",
    },
    {
      question: "क्या हम अपना Protext प्रोवाइडर सेल्फ-होस्ट कर सकते हैं?",
      answer:
        "हाँ। Next.js 15, Postgres (Drizzle) और jose पर बना रेफ़रेंस प्रोवाइडर MIT लाइसेंस में उपलब्ध है और /.well-known/protext.json के जरिए मल्टी-प्रोवाइडर डिस्कवरी का समर्थन करता है।",
    },
  ],
  ui: {
    home: "Protext",
    languages: "भाषाएँ",
    guidesEn: "अंग्रेज़ी गाइड (EN)",
    specLink: "SPEC.md (PROTEXT/0.1) पढ़ें",
    developersLink: "/developers खोलें",
    quickAnswer: "त्वरित उत्तर · PROTEXT/0.1",
    faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
    topicsTitle: "हिन्दी तकनीकी गाइड",
    otherLanguages: "अन्य भाषाएँ",
    peerTopics: "हिन्दी के अन्य गाइड",
    englishDeepDive: "अंग्रेज़ी विस्तृत गाइड",
    readGuide: "गाइड पढ़ें →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "हिन्दी · OIDC और OAuth 2.1 PKCE",
      title: "Protext के साथ OpenID Connect और OAuth 2.1 PKCE इंटीग्रेशन",
      metaTitle: "Protext OIDC और OAuth 2.1 PKCE गाइड (HI)",
      description:
        "/.well-known/openid-configuration, PKCE S256, RFC 9207 iss जांच, /oidc/token एक्सचेंज और JWKS RS256 सत्यापन की पूरी प्रक्रिया।",
      summaryLead:
        "Protext केवल OpenID Connect Core का authorization_code फ़्लो (पब्लिक क्लाइंट के लिए अनिवार्य PKCE S256) समर्थित करता है और POST /oidc/token में एक साथ id_token, context व context_token देता है।",
      summaryDetail:
        "ऑथराइज़ेशन कोड 300 सेकंड के लिए एकल-उपयोग होता है (दोबारा उपयोग पर ग्रांट के सभी टोकन रद्द), एक्सेस व ID टोकन 3600 सेकंड और रिफ्रेश टोकन 90 दिन तक रोटेशन के साथ वैध रहते हैं।",
      tableTitle: "PROTEXT/0.1 के मुख्य OIDC सुरक्षा नियम",
      table: {
        headers: ["चरण / पैरामीटर", "मान", "SPEC.md नियम"],
        rows: [
          ["ऑथराइज़ेशन", "GET /oidc/authorize", "response_type=code, openid स्कोप, state, PKCE S256 अनिवार्य (§6.1)"],
          ["रीडायरेक्ट पैरामीटर", "code, state, iss", "RFC 9207 iss शामिल; localhost/127.0.0.1 पर कोई भी लूपबैक पोर्ट मान्य (RFC 8252)"],
          ["टोकन एक्सचेंज", "POST /oidc/token", "कोड 5 मिनट के लिए एकल-उपयोग; रिप्ले पर सभी टोकन रिवोक (§6.2)"],
          ["RS256 सत्यापन", "GET /.well-known/jwks.json", "id_token और context_token के iss व aud (= client_id) सत्यापित करें (§5)"],
          ["ईमेल क्लेम", "email_verified: false", "0.1 रेफ़रेंस प्रोवाइडर ईमेल सत्यापित नहीं करता, इसलिए false देता है (§9)"],
        ],
      },
      codeTitle: "OIDC डिस्कवरी और PKCE S256 ऑथराइज़ेशन उदाहरण",
      codeNote: "jose, openid-client या किसी भी मानक OIDC क्लाइंट के साथ सीधे कार्य करता है।",
      highlightsTitle: "महत्वपूर्ण सुरक्षा बिंदु",
      highlights: [
        "implicit, hybrid और password grant समर्थित नहीं हैं (§6)।",
        "कॉलबैक पर हमेशा state और RFC 9207 iss मान की पुष्टि करें।",
        "केवल तब offline_access मांगें जब 90-दिन के रोटेटिंग refresh_token की आवश्यकता हो (§6.3)।",
        "यदि मौजूदा ग्रांट के बावजूद चेकबॉक्स फिर दिखाना हो, तो prompt=consent भेजें (§6.1)।",
      ],
      faqs: [
        {
          question: "/oidc/token कौन-से grant_type स्वीकार करता है?",
          answer:
            "केवल authorization_code और refresh_token, साथ ही Cache-Control: no-store हेडर (§6.2)।",
        },
        {
          question: "कौन-सी PKCE पद्धति मान्य है?",
          answer:
            "केवल S256। यह पब्लिक क्लाइंट के लिए अनिवार्य और कॉन्फिडेंशियल क्लाइंट के लिए अनुशंसित है (§6.1, §9)।",
        },
        {
          question: "यदि एक ही ऑथराइज़ेशन कोड दो बार भेजा जाए तो क्या होगा?",
          answer:
            "सर्वर उस ग्रांट से जारी सभी एक्सेस व रिफ्रेश टोकन तुरंत हटा देता है और invalid_grant लौटाता है (§6.2)।",
        },
        {
          question: "PROTEXT/0.1 में email_verified हमेशा false क्यों होता है?",
          answer:
            "क्योंकि 0.1 प्रोवाइडर ईमेल स्वामित्व सत्यापित नहीं करता; इसलिए अकाउंट रिकवरी से पहले ऐप को स्वयं सत्यापन करना चाहिए (§9)।",
        },
        {
          question: "context और context_token में क्या अंतर है?",
          answer:
            "context सीधा JSON बंडल है, जबकि context_token उसी बंडल का RS256 हस्ताक्षरित JWS है जिसे कोई भी तीसरा पक्ष /.well-known/jwks.json से सत्यापित कर सकता है (§5)।",
        },
        {
          question: "/oidc/token पर कौन-सी क्लाइंट ऑथ विधियाँ समर्थित हैं?",
          answer:
            "none (PKCE पब्लिक क्लाइंट), client_secret_basic और client_secret_post।",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "हिन्दी · श्रेणियाँ, स्कोप और स्रोत प्रमाण",
      title: "कॉन्टेक्स्ट बंडल, context:* स्कोप और आइटम-स्तरीय सहमति",
      metaTitle: "Protext कॉन्टेक्स्ट बंडल और context:* स्कोप (HI)",
      description:
        "PROTEXT/0.1 की 7 निश्चित श्रेणियाँ (identity, contact, link, work, interest, memory, pref), 23 ज्ञात kinds, OIDC मैपिंग और provenance मॉडल।",
      summaryLead:
        "PROTEXT/0.1 में स्कोप केवल श्रेणी अनलॉक करते हैं, जबकि ग्रांट केवल उन सटीक आइटम ID को सहेजता है जिन्हें व्यक्ति ने चुना है।",
      summaryDetail:
        "OIDC संगतता के लिए profile (identity + link) और email (contact) उपनाम उपलब्ध हैं; हर आइटम के साथ source.provider और imported_at आता है, निजी ट्रांसक्रिप्ट नहीं।",
      tableTitle: "PROTEXT/0.1 की 7 निश्चित श्रेणियाँ",
      table: {
        headers: ["श्रेणी / स्कोप", "ज्ञात kinds", "OIDC मैपिंग व नियम"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "name, preferred_username, picture, birthdate से मैप"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "email (email_verified: false) और phone_number से मैप"],
          ["link (context:link / profile)", "link.website, link.social (बहु-मान), link.booking", "link.website → website; link.* में { url, label } मान्य"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "चार बहु-मान kinds TeamMeet प्रोफ़ाइल मॉडल से प्रेरित"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone, OIDC के zoneinfo क्लेम से मैप होता है"],
          ["memory (context:memory)", "memory.note (बहु-मान)", "नए ग्रांट पर डिफ़ॉल्ट अनचेक (§6.1)"],
        ],
      },
      codeTitle: "PROTEXT/0.1 बंडल JSON संरचना",
      codeNote: "POST /oidc/token (context), GET /api/v0/context और /oidc/userinfo (protext) में समान संरचना।",
      highlightsTitle: "डेटा मॉडल के मुख्य नियम",
      highlights: [
        "^[a-z]+\\.[a-z][a-z0-9-]*$ प्रारूप के कस्टम kinds मान्य हैं; ऐप्स को अज्ञात kinds अनदेखा करने चाहिए (§3.2, §10)।",
        "बिल्ट-इन इम्पोर्टर TeamMeet, America.co और ChatGPT/Claude/Gemini मेमोरी एक्सपोर्ट को ज्यों का त्यों पार्स करते हैं।",
        "protext.org/<handle> की सार्वजनिक दृश्यता OIDC ग्रांट से पूरी तरह अलग है (§3.4)।",
        "0.1 में personhood सरणी वैकल्पिक तृतीय-पक्ष प्रमाणों के लिए खाली आरक्षित है (§7)।",
      ],
      faqs: [
        {
          question: "मानक OIDC स्कोप profile और email किन श्रेणियों को खोलते हैं?",
          answer:
            "SPEC.md §4 के अनुसार profile, context:identity + context:link का उपनाम है और email, context:contact का।",
        },
        {
          question: "memory.* आइटम डिफ़ॉल्ट अनचेक क्यों रहते हैं?",
          answer:
            "SPEC.md §6.1 यह सुनिश्चित करता है कि एआई मेमोरी नोट्स बिना स्पष्ट उपयोगकर्ता चुनाव के साझा न हों।",
        },
        {
          question: "source.provider में कौन-से मान वैध हैं?",
          answer:
            "कोई वास्तविक होस्टनाम (जैसे teammeet.io, america.co) या पाँच आरक्षित नाम: manual, chatgpt, claude, gemini, ai-export (§3.1)।",
        },
        {
          question: "कौन-से ज्ञात kinds एक से अधिक मान रख सकते हैं?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic और memory.note (§3.2)।",
        },
        {
          question: "क्या value में चैट लॉग या फ़ाइलें रखी जा सकती हैं?",
          answer:
            "नहीं। SPEC.md §3.3 निजी ट्रांसक्रिप्ट, चैट लॉग या फ़ाइलों को value में डालने से मना करता है।",
        },
        {
          question: "क्या प्रोफ़ाइल पर सार्वजनिक किया गया आइटम ऐप्स को अपने आप मिल जाता है?",
          answer:
            "नहीं। दृश्यता केवल protext.org/<handle> पेज के लिए है; ऐप्स को केवल स्वीकृत ग्रांट के आइटम मिलते हैं (§3.4)।",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "हिन्दी · ब्राउज़र SDK और RFC 7591",
      title: "ब्राउज़र SDK (/sdk.js), फ़ॉर्म ऑटोफ़िल और RFC 7591 रजिस्ट्रेशन",
      metaTitle: "Protext ब्राउज़र SDK /sdk.js और RFC 7591 गाइड (HI)",
      description:
        "https://protext.org/sdk.js से बिना क्लाइंट सीक्रेट के PKCE S256 लॉगिन, data-protext फ़ॉर्म ऑटोफ़िल और POST /oidc/register उपयोग करें।",
      summaryLead:
        "POST /oidc/register (RFC 7591) से पब्लिक क्लाइंट बनाएं और HTML में /sdk.js तथा data-protext एट्रिब्यूट जोड़ें — बिना किसी ब्राउज़र सीक्रेट के PKCE S256 और ऑटोफ़िल चालू हो जाता है।",
      summaryDetail:
        "SDK sessionStorage में PKCE verifier बनाता है, /oidc/token पर कोड बदलता है, history.replaceState से URL साफ करता है और protext:signed-in इवेंट भेजता है।",
      tableTitle: "/sdk.js एट्रिब्यूट और JavaScript API",
      table: {
        headers: ["एट्रिब्यूट / API", "भूमिका", "public/sdk.js का व्यवहार"],
        rows: [
          ["POST /oidc/register", "RFC 7591 रजिस्ट्रेशन", "client_name व 1–10 redirect_uris (https या localhost) पर px_* जारी करता है"],
          ["data-client-id / data-scope", "<script> सेटिंग", "डिक्लेरेटिव मोड चालू करता है; डिफ़ॉल्ट स्कोप \"openid profile email\""],
          ["data-protext-signin", "साइन-इन बटन", "क्लिक पर PKCE S256 Protext.signIn(cfg) चलाता है और खाली होने पर लेबल जोड़ता है"],
          ["data-protext=\"<kind>\"", "फ़ॉर्म फ़ील्ड / img", "value + input/change इवेंट, img.src या textContent भरता है; textarea में \\n से जोड़ता है"],
          ["Protext.handleCallback / context", "JS API", "अलग कॉलबैक रूट और GET /api/v0/context लाइव रीड संभालता है"],
        ],
      },
      codeTitle: "RFC 7591 रजिस्ट्रेशन और /sdk.js HTML उदाहरण",
      codeNote: "/developers, /demo और public/sdk.js के वास्तविक पैटर्न के अनुरूप।",
      highlightsTitle: "फ्रंटएंड इंटीग्रेशन सुझाव",
      highlights: [
        "ब्राउज़र ऐप्स और SPA के लिए token_endpoint_auth_method को \"none\" ही रखें।",
        "अलग कॉलबैक पथ (/protext/callback) हेतु Protext.signIn() और Protext.handleCallback() का उपयोग करें।",
        "document पर protext:signed-in और protext:error इवेंट सुनें।",
        "सेल्फ-होस्टेड प्रोवाइडर के लिए <script> पर data-issuer सेट करें।",
      ],
      faqs: [
        {
          question: "क्या /sdk.js के लिए ब्राउज़र में client_secret चाहिए?",
          answer:
            "नहीं। यह OAuth 2.1 PKCE (S256) पब्लिक क्लाइंट के लिए बना है और इसमें कोई सीक्रेट नहीं लगता।",
        },
        {
          question: "क्या POST /oidc/register के लिए खाता बनाना आवश्यक है?",
          answer:
            "नहीं। RFC 7591 खुला है और सेल्फ-रजिस्टर्ड ऐप्स को सहमति स्क्रीन पर स्पष्ट रूप से चिह्नित किया जाता है (§6.5)।",
        },
        {
          question: "क्या लॉगिन के बाद URL में ?code बचा रहता है?",
          answer:
            "नहीं। handleCallback, history.replaceState से क्वेरी स्ट्रिंग हटाता है और sessionStorage से protext:pkce मिटा देता है।",
        },
        {
          question: "यदि उपयोगकर्ता किसी फ़ील्ड का आइटम अनचेक कर दे तो क्या होगा?",
          answer:
            "Protext.fill() उन इनपुट को छोड़ देता है जिनके kind बंडल में नहीं हैं, ताकि उपयोगकर्ता स्वयं भर सके।",
        },
        {
          question: "क्या लोकल डेवलपमेंट के लिए http://localhost मान्य है?",
          answer:
            "हाँ। बिना # वाले localhost और 127.0.0.1 URL स्वीकार किए जाते हैं और ऑथराइज़ेशन पर कोई भी पोर्ट मान्य है (RFC 8252)।",
        },
        {
          question: "/sdk.js का लाइव डेमो कहाँ देखें?",
          answer:
            "https://protext.org/demo पर px_demo क्लाइंट के साथ सहमति और फ़ॉर्म ऑटोफ़िल देख सकते हैं।",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "हिन्दी · एक्सपोर्ट, रिवोकेशन और MIT सेल्फ-होस्टिंग",
      title: "वॉल्ट एक्सपोर्ट, RFC 7009 रिवोकेशन और MIT प्रोवाइडर सेल्फ-होस्टिंग",
      metaTitle: "Protext एक्सपोर्ट और MIT सेल्फ-होस्टिंग गाइड (HI)",
      description:
        "Next.js 15, Postgres, Drizzle और PROTEXT_JWK के साथ अपना MIT PROTEXT/0.1 प्रोवाइडर चलाएं और /api/v0/export व RFC 7009 रिवोकेशन उपयोग करें।",
      summaryLead:
        "PROTEXT/0.1 में डेटा पोर्टेबिलिटी अनिवार्य है: GET /api/v0/export पूरा वॉल्ट डाउनलोड करता है और MIT रेफ़रेंस प्रोवाइडर Next.js 15, Postgres और RS256 के साथ अपने डोमेन पर चलाया जा सकता है।",
      summaryDetail:
        "DATABASE_URL, PROTEXT_JWK (node scripts/keygen.mjs से बनाएं) और NEXT_PUBLIC_HOST सेट करें — आपका डोमेन /.well-known/openid-configuration और /.well-known/protext.json प्रकाशित करेगा।",
      tableTitle: "पोर्टेबिलिटी, रिवोकेशन और सेल्फ-होस्टिंग सेटअप",
      table: {
        headers: ["क्षेत्र", "एंडपॉइंट / वेरिएबल", "SPEC.md · README.md आवश्यकता"],
        rows: [
          ["संपूर्ण एक्सपोर्ट", "GET /api/v0/export", "सभी आइटम, स्रोत और दृश्यता सहित <handle>.protext.json डाउनलोड (§6.4)"],
          ["RP टोकन रिवोकेशन", "POST /oidc/revoke (RFC 7009)", "टोकन हैश हटाता है और हमेशा HTTP 200 लौटाता है"],
          ["यूज़र ग्रांट रिवोकेशन", "/me/apps", "जुड़े सभी access_token और refresh_token तुरंत 401 पर बंद"],
          ["साइनिंग कुंजी", "PROTEXT_JWK", "node scripts/keygen.mjs से बनी स्थायी 2048-बिट RSA JWK"],
          ["मल्टी-प्रोवाइडर डिस्कवरी", "<handle>@<provider>", "/.well-known/protext.json और RFC 7591 के माध्यम से फ़ेडरेशन (§8)"],
        ],
      },
      codeTitle: "अपना PROTEXT/0.1 प्रोवाइडर शुरू करने के कमांड",
      codeNote: "README.md के आधिकारिक निर्देश और tests/prod-smoke.mjs सत्यापन।",
      highlightsTitle: "अनुपालन और 0.2 रोडमैप",
      highlights: [
        "अनुपालक प्रोवाइडर §3–§6 और §8 लागू करता है तथा रिपॉजिटरी के टेस्ट पास करता है (§10)।",
        "कोई स्वामित्व टोकन, ब्लॉकचेन या नई क्रिप्टोग्राफ़ी आवश्यक नहीं है (§1.5)।",
        "personhood स्लॉट (§7) हमेशा वैकल्पिक है; साइन-इन के लिए इसे अनिवार्य नहीं बनाया जा सकता।",
        "0.2 योजना (§9): WebAuthn पासकी, SD-JWT VC, W3C Digital Credentials API और वॉल्ट MCP सर्वर।",
      ],
      faqs: [
        {
          question: "Protext विनिर्देश और कोड किस लाइसेंस के अंतर्गत हैं?",
          answer:
            "SPEC.md और github.com/FlicLabs/protext का रेफ़रेंस प्रोवाइडर दोनों MIT लाइसेंस के अंतर्गत ओपन-सोर्स हैं।",
        },
        {
          question: "रेफ़रेंस प्रोवाइडर किस टेक स्टैक पर चलता है?",
          answer:
            "Next.js 15, Drizzle ORM के साथ Postgres, RS256/JWKS के लिए jose और 0.1 पासवर्ड के लिए bcryptjs।",
        },
        {
          question: "प्रोडक्शन में PROTEXT_JWK न देने पर क्या होता है?",
          answer:
            "हर प्रोसेस में अस्थायी इन-मेमोरी RSA कुंजी (ephemeral-*) बन जाती है जिससे अलग इंस्टेंस पर टोकन सत्यापन विफल हो जाता है; प्रोडक्शन में स्थायी कुंजी अनिवार्य है।",
        },
        {
          question: "GET /api/v0/export की फ़ाइल में क्या होता है?",
          answer:
            "<handle>.protext.json में sub, handle, issued_at, personhood तथा वॉल्ट के सभी आइटम अपने source और visibility के साथ शामिल होते हैं।",
        },
        {
          question: "क्या /me/apps से रिवोक करने पर रिफ्रेश टोकन भी तुरंत बंद हो जाते हैं?",
          answer:
            "हाँ। lookupToken हर अनुरोध पर ग्रांट जांचता है और रिवोक होते ही access_token व refresh_token दोनों को 401 पर अस्वीकार कर देता है।",
        },
        {
          question: "ऐप्स सेल्फ-होस्टेड प्रोवाइडर को कैसे खोजते हैं?",
          answer:
            "<handle>@<provider> या https://<provider>/<handle> से उस डोमेन का /.well-known/protext.json और /.well-known/openid-configuration पढ़कर (§8)।",
        },
      ],
    },
  },
};

export const ID_PACK: LocalePack = {
  code: "id",
  nativeName: "Bahasa Indonesia",
  englishName: "Indonesian",
  hubEyebrow: "PROTEXT/0.1 · Pusat Pengembang Bahasa Indonesia",
  hubTitle: "Protext dalam Bahasa Indonesia — Masuk dengan Konteks lewat OpenID Connect",
  hubMetaTitle: "Protext Bahasa Indonesia — Protokol Konteks OIDC (PROTEXT/0.1)",
  hubDescription:
    "Panduan teknis PROTEXT/0.1 dalam Bahasa Indonesia: OpenID Connect Core dengan OAuth 2.1 PKCE (S256), scope context:*, SDK browser /sdk.js, RFC 7591, dan self-hosting MIT.",
  hubLead:
    "PROTEXT/0.1 adalah protokol terbuka berlisensi MIT di atas OpenID Connect Core dan OAuth 2.1 PKCE yang memungkinkan pengguna masuk ke aplikasi sambil membawa bundel konteks milik sendiri dengan persetujuan per item.",
  hubQuickAnswerLead:
    "Semua pustaka OpenID Connect standar dapat langsung terhubung ke https://protext.org/.well-known/openid-configuration, sementara aplikasi sadar-Protext juga menerima bundel context bertipe dan context_token bertanda tangan RS256.",
  hubQuickAnswerDetail:
    "Setiap item di brankas bersifat privat secara bawaan, pengguna mencentang item satu per satu di layar persetujuan (memory.* tidak dicentang secara bawaan), mencabut akses dalam satu klik, dan mengekspor seluruh brankas lewat GET /api/v0/export.",
  hubTableTitle: "Ringkasan Teknis PROTEXT/0.1",
  hubTable: {
    headers: ["Komponen", "Endpoint / Standar", "Aturan SPEC.md"],
    rows: [
      ["Discovery OIDC", "/.well-known/openid-configuration", "Metadata OIDC standar ditambah protext_context_endpoint dan protext_metadata (§8)"],
      ["Metadata Protext", "/.well-known/protext.json", "Versi 0.1, 7 kategori, kind standar, importer, dan URL SDK (§8)"],
      ["Alur autentikasi", "GET /oidc/authorize + POST /oidc/token", "Hanya authorization_code dengan PKCE S256 wajib untuk klien publik (§6)"],
      ["Registrasi dinamis", "POST /oidc/register (RFC 7591)", "Menerbitkan client_id px_* tanpa akun; mendukung none dan client_secret_post (§6.5)"],
      ["Pembacaan langsung & JWS", "GET /api/v0/context (?format=jwt)", "Bundel terbaru atau JWS RS256 yang diverifikasi lewat /.well-known/jwks.json (§5, §6.3)"],
      ["Pencabutan & ekspor", "POST /oidc/revoke · GET /api/v0/export", "Pencabutan RFC 7009 dan ekspor brankas penuh dalam format JSON (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "Apa itu PROTEXT/0.1 dan hubungannya dengan OpenID Connect?",
      answer:
        "PROTEXT/0.1 adalah profil terbuka OpenID Connect Core dan OAuth 2.1 berlisensi MIT. Klien OIDC biasa menerima id_token dan klaim standar, sedangkan aplikasi Protext juga menerima bundel context bertipe lengkap dengan sumber asal.",
    },
    {
      question: "Bagaimana persetujuan per item bekerja di Protext?",
      answer:
        "Aplikasi meminta scope kategori seperti context:identity, context:work, atau context:memory. Di layar persetujuan, pengguna melihat nilai dan source.provider tiap item lalu mencentang yang diizinkan; memory.* tidak dicentang secara bawaan.",
    },
    {
      question: "Apakah transkrip rapat atau riwayat obrolan ikut dikirim dalam bundel?",
      answer:
        "Tidak. SPEC.md §1.3 dan §3.3 melarang materi privat seperti transkrip, log obrolan, atau berkas masuk ke dalam bundel; hanya item terstruktur dan metadata source yang dikirim.",
    },
    {
      question: "Bisakah aplikasi browser tanpa backend memakai Protext?",
      answer:
        "Bisa. Daftarkan klien publik lewat RFC 7591 (token_endpoint_auth_method: none) lalu muat https://protext.org/sdk.js untuk menjalankan PKCE S256 dan pengisian formulir data-protext tanpa secret.",
    },
    {
      question: "Apakah pembaruan brankas otomatis terlihat oleh aplikasi yang diizinkan?",
      answer:
        "Ya untuk item yang sudah disetujui: GET /api/v0/context dan /oidc/userinfo mengambil nilai terkini dan mencatat log akses. Item baru yang dibuat belakangan tetap privat sampai dicentang.",
    },
    {
      question: "Apakah saya bisa melakukan self-hosting penyedia Protext sendiri?",
      answer:
        "Bisa. Penyedia referensi (Next.js 15, Postgres dengan Drizzle, dan jose) berlisensi MIT dan mendukung federasi lewat /.well-known/protext.json.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "Bahasa",
    guidesEn: "Panduan Teknis (EN)",
    specLink: "Baca SPEC.md (PROTEXT/0.1)",
    developersLink: "Buka /developers",
    quickAnswer: "Ringkasan Cepat · PROTEXT/0.1",
    faqTitle: "Pertanyaan Umum",
    topicsTitle: "Panduan Teknis Bahasa Indonesia",
    otherLanguages: "Bahasa Lainnya",
    peerTopics: "Panduan Bahasa Indonesia Lainnya",
    englishDeepDive: "Panduan Lengkap (EN)",
    readGuide: "Baca panduan →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "Bahasa Indonesia · OIDC & OAuth 2.1 PKCE",
      title: "Integrasi OpenID Connect & OAuth 2.1 PKCE dengan Protext",
      metaTitle: "Integrasi OIDC & OAuth 2.1 PKCE di Protext (ID)",
      description:
        "Panduan authorization_code dengan PKCE S256, pemeriksaan RFC 9207 iss, pertukaran /oidc/token, dan verifikasi RS256 lewat /.well-known/jwks.json.",
      summaryLead:
        "Protext hanya mendukung alur authorization_code OpenID Connect Core dengan PKCE S256 wajib bagi klien publik dan mengembalikan id_token, context, serta context_token dalam satu panggilan POST /oidc/token.",
      summaryDetail:
        "Kode otorisasi berlaku 300 detik dan sekali pakai (pengulangan langsung mencabut seluruh token grant), token akses/ID berlaku 3600 detik, dan refresh token berlaku 90 hari dengan rotasi.",
      tableTitle: "Parameter OIDC dan Keamanan PROTEXT/0.1",
      table: {
        headers: ["Tahap / Parameter", "Nilai", "Ketentuan SPEC.md"],
        rows: [
          ["Otorisasi", "GET /oidc/authorize", "response_type=code, scope mencakup openid, state, PKCE S256 wajib (§6.1)"],
          ["Parameter redirect", "code, state, iss", "Menyertakan iss (RFC 9207); port loopback bebas untuk localhost/127.0.0.1 (RFC 8252)"],
          ["Penukaran kode", "POST /oidc/token", "Kode berlaku 5 menit, sekali pakai; replay mencabut semua token grant (§6.2)"],
          ["Verifikasi RS256", "GET /.well-known/jwks.json", "Verifikasi id_token dan context_token terhadap iss dan aud = client_id (§5)"],
          ["Klaim email", "email_verified: false", "Penyedia referensi 0.1 tidak memverifikasi kepemilikan email (§9)"],
        ],
      },
      codeTitle: "Discovery OIDC dan pembuatan URL PKCE S256",
      codeNote: "Kompatibel dengan jose, openid-client, dan semua pustaka OIDC standar.",
      highlightsTitle: "Praktik Keamanan Penting",
      highlights: [
        "Alur implicit, hybrid, dan password grant tidak didukung (§6).",
        "Selalu verifikasi state, iss (RFC 9207), dan tanda tangan RS256 lewat /.well-known/jwks.json.",
        "Tambahkan offline_access hanya jika aplikasi memerlukan refresh_token rotasi 90 hari (§6.3).",
        "Kirim prompt=consent untuk menampilkan ulang kotak centang item meski grant sudah ada (§6.1).",
      ],
      faqs: [
        {
          question: "Grant type apa saja yang diterima POST /oidc/token?",
          answer:
            "Hanya authorization_code dan refresh_token dengan header Cache-Control: no-store (§6.2).",
        },
        {
          question: "Metode PKCE mana yang diterima Protext?",
          answer:
            "Hanya S256. Wajib untuk klien publik dan direkomendasikan untuk semua relying party (§6.1, §9).",
        },
        {
          question: "Apa yang terjadi jika kode otorisasi dikirim dua kali?",
          answer:
            "Server segera menghapus seluruh access token dan refresh token dari grant tersebut lalu mengembalikan invalid_grant (§6.2).",
        },
        {
          question: "Mengapa email_verified bernilai false di PROTEXT/0.1?",
          answer:
            "Penyedia 0.1 tidak memverifikasi alamat email sebelum dilepas sehingga aplikasi tidak boleh mengandalkannya untuk pemulihan akun tanpa verifikasi sendiri (§9).",
        },
        {
          question: "Kapan harus memakai context_token dibanding field context biasa?",
          answer:
            "Gunakan context_token (JWS RS256) saat bundel melewati browser atau diteruskan ke pihak ketiga yang perlu memverifikasi asal penyedia lewat /.well-known/jwks.json (§5).",
        },
        {
          question: "Metode autentikasi klien apa yang didukung di /oidc/token?",
          answer:
            "none (klien publik PKCE), client_secret_basic, dan client_secret_post.",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "Bahasa Indonesia · Kategori, Scope & Provenance",
      title: "Bundel Konteks, Scope context:* dan Persetujuan Per Item",
      metaTitle: "Bundel Konteks & Scope context:* Protext (ID)",
      description:
        "Referensi 7 kategori tetap PROTEXT/0.1 (identity, contact, link, work, interest, memory, pref), 23 kind standar, pemetaan OIDC, dan bukti asal.",
      summaryLead:
        "Di PROTEXT/0.1, scope hanya menentukan kategori yang boleh ditampilkan, sedangkan grant menyimpan ID item spesifik yang dicentang pengguna.",
      summaryDetail:
        "Alias standar OIDC profile (identity + link) dan email (contact) tetap bekerja; setiap item membawa source.provider serta imported_at tanpa menyertakan transkrip privat.",
      tableTitle: "7 Kategori Tetap PROTEXT/0.1",
      table: {
        headers: ["Kategori / Scope", "Kind Standar", "Pemetaan OIDC & Aturan"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "Dipetakan ke name, preferred_username, picture, birthdate"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "Dipetakan ke email (email_verified: false) dan phone_number"],
          ["link (context:link / profile)", "link.website, link.social (jamak), link.booking", "link.website → website; link.* mendukung { url, label }"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "Empat kind jamak berasal dari model profil TeamMeet"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone dipetakan ke klaim OIDC zoneinfo"],
          ["memory (context:memory)", "memory.note (jamak)", "Tidak dicentang secara bawaan pada grant baru (§6.1)"],
        ],
      },
      codeTitle: "Format JSON Bundel PROTEXT/0.1",
      codeNote: "Identik di POST /oidc/token (context), GET /api/v0/context, dan /oidc/userinfo (protext).",
      highlightsTitle: "Aturan Model Data",
      highlights: [
        "Kind kustom yang cocok dengan ^[a-z]+\\.[a-z][a-z0-9-]*$ diperbolehkan; aplikasi harus mengabaikan kind tak dikenal (§3.2, §10).",
        "Importer bawaan membaca TeamMeet, America.co, serta ekspor memori ChatGPT, Claude, dan Gemini secara verbatim.",
        "Visibilitas publik di protext.org/<handle> terpisah sepenuhnya dari grant OIDC (§3.4).",
        "Array personhood kosong pada 0.1 sebagai slot cadangan kredensial opsional pihak ketiga (§7).",
      ],
      faqs: [
        {
          question: "Kategori apa yang dibuka oleh scope OIDC profile dan email?",
          answer:
            "Sesuai SPEC.md §4, profile adalah alias untuk context:identity + context:link, dan email adalah alias untuk context:contact.",
        },
        {
          question: "Mengapa item memory.* tidak dicentang secara bawaan?",
          answer:
            "SPEC.md §6.1 mewajibkan memory.* tidak dicentang pada grant baru agar catatan memori AI hanya dibagikan atas pilihan sadar pengguna.",
        },
        {
          question: "Nilai apa yang sah untuk source.provider?",
          answer:
            "Hostname asal nyata (seperti teammeet.io atau america.co) atau salah satu dari lima nama cadangan: manual, chatgpt, claude, gemini, ai-export (§3.1).",
        },
        {
          question: "Kind standar mana yang mendukung banyak nilai?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic, dan memory.note (§3.2).",
        },
        {
          question: "Bolehkah log obrolan atau berkas dimasukkan ke value?",
          answer:
            "Tidak. SPEC.md §3.3 melarang materi privat seperti transkrip, riwayat obrolan, atau berkas di dalam value.",
        },
        {
          question: "Apakah item publik di protext.org/<handle> otomatis dibagikan ke aplikasi OIDC?",
          answer:
            "Tidak. Visibilitas hanya mengatur tampilan halaman publik; aplikasi OIDC hanya menerima item yang dicentang dalam grant (§3.4).",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "Bahasa Indonesia · SDK Browser & RFC 7591",
      title: "SDK Browser (/sdk.js), Pengisian Formulir Otomatis & RFC 7591",
      metaTitle: "SDK Browser /sdk.js & Registrasi RFC 7591 Protext (ID)",
      description:
        "Pasang Sign in with Protext di browser dengan /sdk.js, PKCE S256 tanpa client_secret, atribut data-protext, dan registrasi dinamis POST /oidc/register.",
      summaryLead:
        "Daftarkan klien publik lewat POST /oidc/register (RFC 7591) dan tambahkan /sdk.js beserta atribut data-protext untuk login PKCE S256 serta pengisian formulir otomatis tanpa secret.",
      summaryDetail:
        "SDK menyimpan verifier PKCE sementara di sessionStorage, menukar ?code di /oidc/token, membersihkan URL lewat history.replaceState, mengisi elemen [data-protext], lalu memicu protext:signed-in.",
      tableTitle: "Atribut Deklaratif dan API JavaScript /sdk.js",
      table: {
        headers: ["Atribut / API", "Fungsi", "Perilaku pada public/sdk.js"],
        rows: [
          ["POST /oidc/register", "Registrasi RFC 7591", "Menerima client_name dan 1–10 redirect_uris (https atau localhost), mengembalikan px_*"],
          ["data-client-id / data-scope", "Tag <script>", "Mengaktifkan mode deklaratif; scope bawaan \"openid profile email\""],
          ["data-protext-signin", "Tombol masuk", "Menjalankan Protext.signIn(cfg) PKCE S256 dan mengisi label bawaan jika kosong"],
          ["data-protext=\"<kind>\"", "Input / textarea / img", "Mengisi value + event input/change, img.src, atau textContent; gabung dengan \\n di textarea"],
          ["Protext.handleCallback / context", "API JS", "Menangani rute callback khusus serta membaca ulang GET /api/v0/context"],
        ],
      },
      codeTitle: "Registrasi RFC 7591 dan integrasi HTML /sdk.js",
      codeNote: "Sama dengan pola resmi di /developers, /demo, dan public/sdk.js.",
      highlightsTitle: "Tips Integrasi Front-End",
      highlights: [
        "Biarkan token_endpoint_auth_method pada \"none\" untuk aplikasi browser dan SPA.",
        "Untuk halaman callback terpisah (/protext/callback), panggil Protext.signIn() dan Protext.handleCallback() secara langsung.",
        "Dengarkan event protext:signed-in dan protext:error pada document.",
        "Atur data-issuer pada tag <script> jika ingin menghubungkan penyedia PROTEXT/0.1 self-hosted.",
      ],
      faqs: [
        {
          question: "Apakah /sdk.js memerlukan client_secret di browser?",
          answer:
            "Tidak. SDK ini dibuat untuk klien publik OAuth 2.1 dengan PKCE S256 tanpa secret di sisi klien.",
        },
        {
          question: "Apakah perlu akun untuk memanggil POST /oidc/register?",
          answer:
            "Tidak. Endpoint RFC 7591 terbuka untuk umum dan aplikasi yang mendaftar mandiri diberi label jelas di layar persetujuan (§6.5).",
        },
        {
          question: "Bagaimana /sdk.js membersihkan ?code dari bilah alamat?",
          answer:
            "handleCallback menghapus query dan hash lewat history.replaceState serta menghapus kunci protext:pkce di sessionStorage.",
        },
        {
          question: "Apa yang terjadi jika pengguna tidak mencentang item untuk suatu input?",
          answer:
            "Protext.fill() melewati elemen yang kind-nya tidak ada di bundel sehingga kolom tersebut tetap utuh.",
        },
        {
          question: "Apakah http://localhost diterima untuk pengujian lokal?",
          answer:
            "Ya. localhost dan 127.0.0.1 tanpa fragmen # diizinkan tanpa HTTPS, dan port loopback bebas saat otorisasi (RFC 8252).",
        },
        {
          question: "Di mana saya bisa mencoba /sdk.js secara langsung?",
          answer:
            "Kunjungi https://protext.org/demo untuk melihat klien publik px_demo menjalankan persetujuan dan pengisian formulir.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "Bahasa Indonesia · Ekspor, Pencabutan & Self-Hosting MIT",
      title: "Ekspor Brankas, Pencabutan RFC 7009 & Self-Hosting Penyedia Protext",
      metaTitle: "Ekspor & Self-Hosting Penyedia Protext (ID)",
      description:
        "Jalankan penyedia PROTEXT/0.1 berlisensi MIT dengan Next.js 15, Postgres, Drizzle, dan PROTEXT_JWK lengkap dengan /api/v0/export dan RFC 7009.",
      summaryLead:
        "Portabilitas adalah syarat wajib PROTEXT/0.1: GET /api/v0/export mengunduh seluruh brankas dan implementasi referensi MIT dapat di-host sendiri dengan Next.js 15, Postgres, dan kunci RS256.",
      summaryDetail:
        "Atur DATABASE_URL, PROTEXT_JWK (dari node scripts/keygen.mjs), dan NEXT_PUBLIC_HOST agar domain Anda menerbitkan /.well-known/openid-configuration serta /.well-known/protext.json.",
      tableTitle: "Portabilitas, Pencabutan, dan Konfigurasi Self-Hosting",
      table: {
        headers: ["Area", "Endpoint / Variabel", "Ketentuan SPEC.md & README.md"],
        rows: [
          ["Ekspor penuh", "GET /api/v0/export", "Mengunduh <handle>.protext.json berisi seluruh item, source, dan visibilitas (§6.4)"],
          ["Pencabutan RP", "POST /oidc/revoke (RFC 7009)", "Menghapus hash token dan selalu mengembalikan HTTP 200"],
          ["Pencabutan pengguna", "/me/apps", "Seketika menonaktifkan seluruh access_token dan refresh_token grant terkait"],
          ["Kunci tanda tangan", "PROTEXT_JWK", "JWK privat RSA 2048-bit persisten hasil node scripts/keygen.mjs"],
          ["Federasi multi-penyedia", "<handle>@<provider>", "Aplikasi membaca /.well-known/protext.json lalu mendaftar lewat RFC 7591 (§8)"],
        ],
      },
      codeTitle: "Menjalankan Penyedia Referensi PROTEXT/0.1 Sendiri",
      codeNote: "Langkah resmi dari README.md dan dapat diuji dengan tests/prod-smoke.mjs.",
      highlightsTitle: "Kepatuhan dan Peta Jalan 0.2",
      highlights: [
        "Penyedia patuh mengimplementasikan §3–§6 dan §8 serta lolos rangkaian uji repositori (§10).",
        "Tanpa token khusus, tanpa blockchain, dan tanpa kriptografi baru (§1.5).",
        "Slot personhood (§7) selalu opsional dan tidak boleh dijadikan syarat masuk.",
        "Rencana 0.2 (§9): passkey WebAuthn, SD-JWT VC, W3C Digital Credentials API, dan server MCP pada brankas.",
      ],
      faqs: [
        {
          question: "Apa lisensi spesifikasi dan kode penyedia referensi Protext?",
          answer:
            "Keduanya—SPEC.md dan kode di github.com/FlicLabs/protext—dirilis secara terbuka di bawah lisensi MIT.",
        },
        {
          question: "Stack teknologi apa yang digunakan penyedia referensi?",
          answer:
            "Next.js 15, Postgres melalui Drizzle ORM, jose untuk RS256/JWKS, serta bcryptjs untuk kata sandi di versi 0.1.",
        },
        {
          question: "Apa dampaknya jika PROTEXT_JWK tidak diatur di produksi?",
          answer:
            "lib/oidc.ts akan membuat kunci RSA sementara di memori per proses (kid ephemeral-*) sehingga verifikasi gagal antar-instance; selalu atur PROTEXT_JWK di produksi.",
        },
        {
          question: "Apa isi berkas dari GET /api/v0/export?",
          answer:
            "Bundel JSON PROTEXT/0.1 (<handle>.protext.json) berisi sub, handle, issued_at, personhood, serta semua item lengkap dengan source dan visibility.",
        },
        {
          question: "Apakah pencabutan di /me/apps langsung menghentikan token?",
          answer:
            "Ya. lookupToken memeriksa keberadaan grant di setiap permintaan sehingga access_token dan refresh_token langsung ditolak dengan HTTP 401.",
        },
        {
          question: "Bagaimana aplikasi menemukan penyedia yang di-host sendiri?",
          answer:
            "Dari alamat <handle>@<provider> atau https://<provider>/<handle>, aplikasi mengambil /.well-known/protext.json dan /.well-known/openid-configuration di domain tersebut (§8).",
        },
      ],
    },
  },
};

export const TR_PACK: LocalePack = {
  code: "tr",
  nativeName: "Türkçe",
  englishName: "Turkish",
  hubEyebrow: "PROTEXT/0.1 · Türkçe Geliştirici Merkezi",
  hubTitle: "Türkçe Protext — OpenID Connect ile Taşınabilir Bağlamlı Oturum Açma",
  hubMetaTitle: "Protext Türkçe — Açık OIDC Bağlam Protokolü (PROTEXT/0.1)",
  hubDescription:
    "PROTEXT/0.1 Türkçe teknik rehberleri: OpenID Connect Core ve OAuth 2.1 PKCE (S256), context:* kapsamları, /sdk.js tarayıcı SDK'sı, RFC 7591 kaydı ve MIT kendi sunucunda barındırma.",
  hubLead:
    "PROTEXT/0.1, OpenID Connect Core ve OAuth 2.1 PKCE üzerine kurulu MIT lisanslı açık bir protokoldür; kullanıcıların kendi bağlam paketlerini öğe bazlı onay ve kaynak bilgisiyle uygulamalara taşımasını sağlar.",
  hubQuickAnswerLead:
    "Standart herhangi bir OpenID Connect kütüphanesi https://protext.org/.well-known/openid-configuration üzerinden hemen oturum açabilir; Protext uyumlu uygulamalar ise buna ek olarak onaylı context paketini ve RS256 imzalı context_token değerini alır.",
  hubQuickAnswerDetail:
    "Kasadaki her öğe varsayılan olarak gizlidir, kullanıcı onay ekranında öğe öğe seçim yapar (memory.* varsayılan olarak seçili değildir), izni tek tıkla iptal edebilir ve GET /api/v0/export ile tüm kasayı dışa aktarabilir.",
  hubTableTitle: "PROTEXT/0.1 Teknik Özeti",
  hubTable: {
    headers: ["Bileşen", "Uç Nokta / Standart", "SPEC.md Tanımı"],
    rows: [
      ["OIDC Keşfi", "/.well-known/openid-configuration", "Standart OIDC üst verileri artı protext_context_endpoint ve protext_metadata (§8)"],
      ["Protext Üst Verisi", "/.well-known/protext.json", "Sürüm 0.1, 7 kategori, tanımlı türler, içe aktarıcılar ve SDK adresi (§8)"],
      ["Kimlik Doğrulama Akışı", "GET /oidc/authorize + POST /oidc/token", "Yalnızca authorization_code; genel istemciler için PKCE S256 zorunlu (§6)"],
      ["Dinamik İstemci Kaydı", "POST /oidc/register (RFC 7591)", "Hesap açmadan px_* client_id üretir; none ve client_secret_post destekler (§6.5)"],
      ["Canlı Okuma ve İmza", "GET /api/v0/context (?format=jwt)", "Güncel paket veya /.well-known/jwks.json ile doğrulanabilir RS256 JWS (§5, §6.3)"],
      ["İptal ve Dışa Aktarma", "POST /oidc/revoke · GET /api/v0/export", "RFC 7009 belirteç iptali ve tüm kasanın JSON olarak dışa aktarımı (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "PROTEXT/0.1 nedir ve OpenID Connect ile ilişkisi nasıldır?",
      answer:
        "PROTEXT/0.1, MIT lisanslı bir OpenID Connect Core ve OAuth 2.1 profilidir. Standart OIDC istemcileri id_token ve temel talepleri alırken, Protext uyumlu uygulamalar kaynak bilgili tiplenmiş context paketini de alır.",
    },
    {
      question: "Öğe bazlı onay Protext'te nasıl işler?",
      answer:
        "Uygulamalar context:identity, context:work veya context:memory gibi kategori kapsamları ister. Onay ekranında kişi her öğenin değerini ve source.provider bilgisini görerek tek tek işaretler; yeni izinlerde memory.* varsayılan olarak işaretsizdir.",
    },
    {
      question: "Özel sohbet kayıtları veya toplantı dökümleri pakete dahil edilir mi?",
      answer:
        "Hayır. SPEC.md §1.3 ve §3.3 gereği özel görüşmeler, sohbet kayıtları veya dosyalar asla pakete eklenmez; yalnızca öğenin kendisi ve kaynak üst verisi (source) iletilir.",
    },
    {
      question: "Sunucusuz bir tarayıcı uygulamasında Protext kullanabilir miyim?",
      answer:
        "Evet. RFC 7591 ile genel istemci (token_endpoint_auth_method: none) kaydedip https://protext.org/sdk.js ekleyerek istemci gizli anahtarı olmadan PKCE S256 oturum açma ve data-protext form doldurma kullanabilirsiniz.",
    },
    {
      question: "Kasamı güncellediğimde izin verdiğim uygulamalar güncel veriyi alır mı?",
      answer:
        "Evet, daha önce onaylanan öğeler için GET /api/v0/context ve /oidc/userinfo güncel değeri döndürür ve erişimi günlüğe kaydeder. Sonradan eklenen yeni öğeler siz işaretlemeden paylaşılmaz.",
    },
    {
      question: "Kendi Protext sağlayıcımı barındırabilir miyim?",
      answer:
        "Evet. Next.js 15, Postgres (Drizzle) ve jose ile yazılan referans sağlayıcı MIT lisanslıdır ve /.well-known/protext.json üzerinden çoklu sağlayıcı keşfini destekler.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "Diller",
    guidesEn: "İngilizce Rehberler (EN)",
    specLink: "SPEC.md (PROTEXT/0.1) Oku",
    developersLink: "/developers Sayfası",
    quickAnswer: "Hızlı Özet · PROTEXT/0.1",
    faqTitle: "Sıkça Sorulan Sorular",
    topicsTitle: "Türkçe Teknik Rehberler",
    otherLanguages: "Diğer Diller",
    peerTopics: "Diğer Türkçe Rehberler",
    englishDeepDive: "Ayrıntılı İngilizce Rehber",
    readGuide: "Rehberi aç →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "Türkçe · OIDC ve OAuth 2.1 PKCE",
      title: "Protext ile OpenID Connect ve OAuth 2.1 PKCE Entegrasyonu",
      metaTitle: "Protext OIDC ve OAuth 2.1 PKCE Rehberi (TR)",
      description:
        "/.well-known/openid-configuration keşfi, PKCE S256, RFC 9207 iss doğrulaması, /oidc/token değişimi ve JWKS RS256 doğrulaması.",
      summaryLead:
        "Protext yalnızca genel istemcilerde PKCE S256 zorunlu olan OpenID Connect authorization_code akışını destekler ve tek bir POST /oidc/token çağrısında id_token, context ve RS256 imzalı context_token döndürür.",
      summaryDetail:
        "Yetkilendirme kodları 300 saniye geçerli ve tek kullanımlıktır (tekrar gönderimde tüm izin belirteçleri iptal edilir); erişim ve kimlik belirteçleri 3600 saniye, yenileme belirteçleri 90 gün geçerlidir ve her yenilemede döner.",
      tableTitle: "PROTEXT/0.1 OIDC Parametreleri ve Güvenlik Kuralları",
      table: {
        headers: ["Adım / Parametre", "Değer", "SPEC.md Kuralı"],
        rows: [
          ["Yetkilendirme", "GET /oidc/authorize", "response_type=code, openid içeren scope, state, PKCE S256 zorunlu (§6.1)"],
          ["Yönlendirme yanıtı", "code, state, iss", "RFC 9207 iss parametresi içerir; localhost/127.0.0.1 loopback portları serbest (RFC 8252)"],
          ["Kod değişimi", "POST /oidc/token", "5 dk geçerli tek kullanımlık kod; tekrar kullanımda ilgili tüm belirteçler iptal (§6.2)"],
          ["RS256 doğrulama", "GET /.well-known/jwks.json", "id_token ve context_token için iss ve aud (= client_id) doğrulanır (§5)"],
          ["E-posta talebi", "email_verified: false", "0.1 referans sağlayıcı e-posta doğrulaması yapmadığından false döner (§9)"],
        ],
      },
      codeTitle: "OIDC keşfi ve PKCE S256 yetkilendirme isteği",
      codeNote: "jose, openid-client veya herhangi bir standart OIDC kütüphanesiyle doğrudan uyumludur.",
      highlightsTitle: "Önemli Güvenlik Noktaları",
      highlights: [
        "implicit, hybrid ve password akışları desteklenmez (§6).",
        "Geri dönüşte state, RFC 9207 iss ve /.well-known/jwks.json RS256 imzasını daima doğrulayın.",
        "Yalnızca 90 günlük döngüsel refresh_token gerektiğinde offline_access kapsamı isteyin (§6.3).",
        "Mevcut izne rağmen onay kutularını yeniden göstermek için prompt=consent gönderin (§6.1).",
      ],
      faqs: [
        {
          question: "/oidc/token hangi grant_type değerlerini kabul eder?",
          answer:
            "Yalnızca authorization_code ve refresh_token kabul edilir; yanıt Cache-Control: no-store ile döner (§6.2).",
        },
        {
          question: "Protext hangi PKCE yöntemini destekler?",
          answer:
            "Yalnızca S256. Genel istemciler için zorunlu, gizli istemciler için önerilidir (§6.1, §9).",
        },
        {
          question: "Bir yetkilendirme kodu iki kez kullanılırsa ne olur?",
          answer:
            "Sunucu o izinden üretilen tüm erişim ve yenileme belirteçlerini anında siler ve invalid_grant hatası döner (§6.2).",
        },
        {
          question: "PROTEXT/0.1'de email_verified neden hep false döner?",
          answer:
            "0.1 referans sağlayıcı e-posta sahipliğini doğrulamadığı için hesap kurtarma amacıyla doğrudan kullanılmaması adına false bildirir (§9).",
        },
        {
          question: "context yerine context_token ne zaman kullanılmalıdır?",
          answer:
            "Paket tarayıcıdan geçiyorsa veya üçüncü bir sistem paketin hangi sağlayıcıdan çıktığını /.well-known/jwks.json ile kriptografik olarak doğrulamak istiyorsa context_token kullanılır (§5).",
        },
        {
          question: "/oidc/token hangi istemci doğrulama yöntemlerini destekler?",
          answer:
            "none (PKCE genel istemciler), client_secret_basic ve client_secret_post.",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "Türkçe · Kategoriler, Kapsamlar ve Kaynak Bilgisi",
      title: "Bağlam Paketleri, context:* Kapsamları ve Öğe Bazlı Onay",
      metaTitle: "Protext Bağlam Paketleri ve context:* Kapsamları (TR)",
      description:
        "PROTEXT/0.1'deki 7 sabit kategori (identity, contact, link, work, interest, memory, pref), 23 tanımlı tür, OIDC eşlemeleri ve kaynak makbuzları.",
      summaryLead:
        "PROTEXT/0.1'de kapsamlar onay ekranında hangi kategorilerin açılabileceğini belirler; kaydedilen izin ise yalnızca kullanıcının işaretlediği öğe kimliklerini saklar.",
      summaryDetail:
        "Standart OIDC takma adları profile (identity + link) ve email (contact) uyumluluk sağlar; her öğe source.provider ve imported_at taşırken özel dökümler dışarıda bırakılır.",
      tableTitle: "PROTEXT/0.1'in 7 Sabit Kategorisi",
      table: {
        headers: ["Kategori / Kapsam", "Tanımlı Türler", "OIDC Eşlemesi ve Kurallar"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "name, preferred_username, picture ve birthdate ile eşleşir"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "email (email_verified: false) ve phone_number ile eşleşir"],
          ["link (context:link / profile)", "link.website, link.social (çoklu), link.booking", "link.website → website; link.* için { url, label } desteklenir"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "Dört çoklu tür TeamMeet profil modelinden uyarlanmıştır"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone, OIDC zoneinfo talebine eşlenir"],
          ["memory (context:memory)", "memory.note (çoklu)", "Yeni izinlerde varsayılan olarak işaretsizdir (§6.1)"],
        ],
      },
      codeTitle: "PROTEXT/0.1 Paketinin JSON Biçimi",
      codeNote: "POST /oidc/token (context), GET /api/v0/context ve /oidc/userinfo (protext) için birebir aynıdır.",
      highlightsTitle: "Veri Modeli Kuralları",
      highlights: [
        "^[a-z]+\\.[a-z][a-z0-9-]*$ kalıbına uyan özel türler geçerlidir; uygulamalar tanımadığı türleri yok saymalıdır (§3.2, §10).",
        "Yerleşik içe aktarıcılar TeamMeet, America.co ve ChatGPT/Claude/Gemini bellek dışa aktarımlarını yorum katmadan okur.",
        "protext.org/<handle> üzerindeki herkese açık görünürlük OIDC izinlerinden tamamen bağımsızdır (§3.4).",
        "personhood dizisi 0.1 sürümünde boş bırakılmıştır ve isteğe bağlı üçüncü taraf doğrulamaları için ayrılmıştır (§7).",
      ],
      faqs: [
        {
          question: "Standart OIDC profile ve email kapsamları hangi kategorileri açar?",
          answer:
            "SPEC.md §4'e göre profile, context:identity + context:link için; email ise context:contact için takma addır.",
        },
        {
          question: "memory.* öğeleri neden varsayılan olarak seçili değildir?",
          answer:
            "SPEC.md §6.1, yapay zeka bellek notlarının yalnızca açık onay verilerek paylaşılmasını sağlamak amacıyla yeni izinlerde seçili olmamasını şart koşar.",
        },
        {
          question: "source.provider alanında hangi değerler geçerlidir?",
          answer:
            "Gerçek bir alan adı (ör. teammeet.io, america.co) veya beş ayrılmış addan biri: manual, chatgpt, claude, gemini, ai-export (§3.1).",
        },
        {
          question: "Hangi tanımlı türler birden fazla değer alabilir?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic ve memory.note (§3.2).",
        },
        {
          question: "value içine sohbet kaydı veya dosya eklenebilir mi?",
          answer:
            "Hayır. SPEC.md §3.3 özel dökümlerin, sohbet günlüklerinin veya dosyaların value içine konmasını yasaklar.",
        },
        {
          question: "Herkese açık yaptığım bir öğe OIDC uygulamalarına otomatik gider mi?",
          answer:
            "Hayır. Görünürlük yalnızca protext.org/<handle> sayfasını etkiler; uygulamalar sadece onaylanan izindeki öğeleri görür (§3.4).",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "Türkçe · Tarayıcı SDK'sı ve RFC 7591",
      title: "Tarayıcı SDK'sı (/sdk.js), Otomatik Form Doldurma ve RFC 7591",
      metaTitle: "Protext Tarayıcı SDK /sdk.js ve RFC 7591 Kaydı (TR)",
      description:
        "https://protext.org/sdk.js ile istemci gizli anahtarı olmadan PKCE S256 oturum açma, data-protext form doldurma ve POST /oidc/register kaydı.",
      summaryLead:
        "POST /oidc/register (RFC 7591) ile genel istemci oluşturup HTML sayfanıza /sdk.js ve data-protext niteliklerini eklediğinizde gizli anahtar olmadan PKCE S256 ve otomatik form doldurma çalışır.",
      summaryDetail:
        "SDK, sessionStorage içinde PKCE doğrulayıcı üretir, /oidc/token üzerinde ?code değişimini yapar, history.replaceState ile URL'yi temizler ve protext:signed-in olayını tetikler.",
      tableTitle: "/sdk.js Nitelikleri ve JavaScript API'si",
      table: {
        headers: ["Nitelik / API", "Görev", "public/sdk.js Davranışı"],
        rows: [
          ["POST /oidc/register", "RFC 7591 kaydı", "client_name ve 1–10 redirect_uris (https veya localhost) ile px_* döndürür"],
          ["data-client-id / data-scope", "<script> ayarı", "Bildirimsel modu açar; varsayılan kapsam \"openid profile email\""],
          ["data-protext-signin", "Giriş düğmesi", "Tıklandığında PKCE S256 Protext.signIn(cfg) başlatır, boşsa varsayılan etiketi ekler"],
          ["data-protext=\"<kind>\"", "Form / img alanı", "value + input/change olayı, img.src veya textContent doldurur; textarea'da \\n ile birleştirir"],
          ["Protext.handleCallback / context", "JS metotları", "Özel geri dönüş sayfası ve canlı GET /api/v0/context okumasını yönetir"],
        ],
      },
      codeTitle: "RFC 7591 kaydı ve bildirimsel /sdk.js kullanımı",
      codeNote: "/developers, /demo ve public/sdk.js içindeki resmi kullanım örneğiyle aynıdır.",
      highlightsTitle: "Ön Yüz Uygulama İpuçları",
      highlights: [
        "Tarayıcı uygulamaları ve SPA'lar için token_endpoint_auth_method değerini \"none\" olarak bırakın.",
        "Ayrı bir geri dönüş yolu (/protext/callback) için Protext.signIn() ve Protext.handleCallback() kullanın.",
        "document üzerinde protext:signed-in ve protext:error olaylarını dinleyin.",
        "Kendi barındırdığınız bir PROTEXT/0.1 sağlayıcısı için <script> üzerinde data-issuer tanımlayın.",
      ],
      faqs: [
        {
          question: "/sdk.js tarayıcıda client_secret gerektirir mi?",
          answer:
            "Hayır. OAuth 2.1 PKCE (S256) genel istemci akışı kullandığı için tarayıcıda hiçbir gizli anahtar gerekmez.",
        },
        {
          question: "POST /oidc/register çağırmak için hesap açmak gerekir mi?",
          answer:
            "Hayır. RFC 7591 açıktır ve kendi kendini kaydeden uygulamalar onay ekranında açıkça belirtilir (§6.5).",
        },
        {
          question: "/sdk.js giriş sonrasında adres çubuğundaki ?code parametresini temizler mi?",
          answer:
            "Evet. handleCallback tamamlandığında history.replaceState ile sorgu dizesini kaldırır ve sessionStorage'daki protext:pkce kaydını siler.",
        },
        {
          question: "Kullanıcı bir form alanına karşılık gelen öğenin işaretini kaldırırsa ne olur?",
          answer:
            "Protext.fill() pakette bulunmayan türdeki alanları atlar ve mevcut giriş alanına dokunmaz.",
        },
        {
          question: "Yerel geliştirme için http://localhost yönlendirme adresi kaydedilebilir mi?",
          answer:
            "Evet. # parçası olmayan localhost ve 127.0.0.1 adresleri HTTPS olmadan kaydedilebilir ve yetkilendirmede tüm loopback portları kabul edilir (RFC 8252).",
        },
        {
          question: "/sdk.js çalışırken nereden denenebilir?",
          answer:
            "https://protext.org/demo sayfasında kayıtlı genel demo istemcisi px_demo ile onay ve otomatik form doldurma akışı denenebilir.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "Türkçe · Dışa Aktarma, İptal ve MIT Barındırma",
      title: "Kasa Dışa Aktarma, RFC 7009 İptali ve Kendi Protext Sağlayıcını Barındırma",
      metaTitle: "Protext Dışa Aktarma ve MIT Kendi Sunucunda Barındırma (TR)",
      description:
        "Next.js 15, Postgres, Drizzle ve PROTEXT_JWK ile MIT lisanslı PROTEXT/0.1 sağlayıcısı kurun; /api/v0/export ve RFC 7009 iptalini kullanın.",
      summaryLead:
        "PROTEXT/0.1'de taşınabilirlik temel kuraldır: GET /api/v0/export tüm kasayı indirir ve MIT lisanslı referans sağlayıcı Next.js 15, Postgres ve RS256 ile kendi alan adınızda çalıştırılabilir.",
      summaryDetail:
        "DATABASE_URL, PROTEXT_JWK (node scripts/keygen.mjs ile üretilir) ve NEXT_PUBLIC_HOST ayarlandığında alan adınız /.well-known/openid-configuration ve /.well-known/protext.json yayınlar.",
      tableTitle: "Taşınabilirlik, İptal ve Kendi Sunucunda Barındırma",
      table: {
        headers: ["Alan", "Uç Nokta / Değişken", "SPEC.md ve README.md Gereksinimi"],
        rows: [
          ["Tam dışa aktarma", "GET /api/v0/export", "Tüm öğeler, kaynaklar ve görünürlükle <handle>.protext.json indirir (§6.4)"],
          ["RP belirteç iptali", "POST /oidc/revoke (RFC 7009)", "Belirteç özetini siler ve her zaman HTTP 200 döner"],
          ["Kullanıcı izin iptali", "/me/apps", "İlgili tüm access_token ve refresh_token değerlerini anında 401 ile keser"],
          ["İmzalama anahtarı", "PROTEXT_JWK", "node scripts/keygen.mjs ile üretilen kalıcı 2048-bit RSA JWK"],
          ["Çoklu sağlayıcı keşfi", "<handle>@<provider>", "Uygulamalar /.well-known/protext.json okur ve RFC 7591 ile kaydolur (§8)"],
        ],
      },
      codeTitle: "MIT Referans PROTEXT/0.1 Sağlayıcısı Kurulumu",
      codeNote: "README.md komutlarıdır; tests/prod-smoke.mjs ile canlı doğrulama yapılabilir.",
      highlightsTitle: "Uyumluluk ve 0.2 Yol Haritası",
      highlights: [
        "Uyumlu bir sağlayıcı §3–§6 ile §8'i uygular ve depo test paketinden geçer (§10).",
        "Özel bir token, blokzincir veya yeni kriptografi gerektirmez (§1.5).",
        "personhood alanı (§7) her zaman isteğe bağlıdır; oturum açma şartı yapılamaz.",
        "0.2 yol haritası (§9): WebAuthn geçiş anahtarları (passkeys), SD-JWT VC, W3C Digital Credentials API ve kasa üzerinde MCP sunucusu.",
      ],
      faqs: [
        {
          question: "Protext şartnamesi ve referans kodu hangi lisans altındadır?",
          answer:
            "Hem SPEC.md hem de github.com/FlicLabs/protext üzerindeki referans sağlayıcı MIT lisansı ile açık kaynaklıdır.",
        },
        {
          question: "Referans sağlayıcı hangi teknoloji yığınını kullanır?",
          answer:
            "Next.js 15, Drizzle ORM ile Postgres, RS256/JWKS için jose ve 0.1 parolaları için bcryptjs.",
        },
        {
          question: "Üretimde PROTEXT_JWK tanımlanmazsa ne olur?",
          answer:
            "lib/oidc.ts her süreçte bellek içi geçici RSA anahtarı (ephemeral-*) üretir ve çoklu örneklerde doğrulama başarısız olur; üretimde kalıcı anahtar zorunludur.",
        },
        {
          question: "GET /api/v0/export dosyası neleri içerir?",
          answer:
            "<handle>.protext.json içinde sub, handle, issued_at, personhood ile birlikte tüm öğeler, kaynak üst verileri (source) ve görünürlük ayarları bulunur.",
        },
        {
          question: "/me/apps üzerinden izin iptal edildiğinde belirteçler anında durur mu?",
          answer:
            "Evet. lookupToken her çağrıda iznin varlığını kontrol eder; iptal edildiği anda access_token ve refresh_token HTTP 401 ile reddedilir.",
        },
        {
          question: "Uygulamalar kendi barındırdığım sağlayıcıyı nasıl bulur?",
          answer:
            "<handle>@<provider> veya https://<provider>/<handle> adresinden o alan adındaki /.well-known/protext.json ve /.well-known/openid-configuration belgelerini alır (§8).",
        },
      ],
    },
  },
};

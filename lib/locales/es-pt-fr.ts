import type { LocalePack } from "../lang-types";

export const ES_PACK: LocalePack = {
  code: "es",
  nativeName: "Español",
  englishName: "Spanish",
  hubEyebrow: "PROTEXT/0.1 · Centro para desarrolladores en español",
  hubTitle: "Protext: inicia sesión con el contexto que tú controlas",
  hubMetaTitle: "Protext en Español — Protocolo OIDC de Contexto (PROTEXT/0.1)",
  hubSeoTitle: "Protext: inicia sesión con tu contexto vía OpenID Connect",
  hubDescription:
    "Protext es un protocolo abierto (MIT) sobre OpenID Connect: inicia sesión llevando tu contexto y decide qué compartir, elemento por elemento. Lee la spec.",
  hubLead:
    "Protext es un protocolo abierto (PROTEXT/0.1, licencia MIT) basado en OpenID Connect. Cualquier app OIDC te autentica con nombre y email; una app compatible con Protext recibe además solo los elementos de contexto que tú marques, cada uno con su origen.",
  hubQuickAnswerLead:
    "Cualquier librería estándar de OpenID Connect puede autenticar usuarios en https://protext.org/.well-known/openid-configuration, y las aplicaciones compatibles con Protext reciben además el paquete context tipado y firmado con RS256.",
  hubQuickAnswerDetail:
    "El usuario mantiene sus datos privados por defecto en su bóveda, marca o desmarca cada elemento en la pantalla de consentimiento (con memory.* desmarcado por defecto), puede revocar accesos en un clic y exportar toda su bóveda en /api/v0/export.",
  hubDemoCta: "Probar la demo en vivo",
  hubTableTitle: "Resumen técnico de PROTEXT/0.1",
  hubTable: {
    headers: ["Componente", "Endpoint / Valor", "Detalle según SPEC.md"],
    rows: [
      ["Descubrimiento OIDC", "/.well-known/openid-configuration", "Metadatos OIDC estándar más protext_context_endpoint y protext_metadata (§8)"],
      ["Metadatos Protext", "/.well-known/protext.json", "Versión 0.1, categorías, tipos conocidos, fuentes de importación y URL del SDK (§8)"],
      ["Flujo de autorización", "GET /oidc/authorize + POST /oidc/token", "Solo authorization_code con PKCE S256 obligatorio para clientes públicos (§6)"],
      ["Registro dinámico", "POST /oidc/register (RFC 7591)", "Emite client_id px_* sin crear cuenta; soporta none y client_secret_post (§6.5)"],
      ["Lectura y firma", "GET /api/v0/context (?format=jwt)", "Paquete en vivo o JWS RS256 verificable con /.well-known/jwks.json (§5, §6.3)"],
      ["Revocación y exportación", "POST /oidc/revoke · GET /api/v0/export", "Revocación RFC 7009 y exportación completa de la bóveda como JSON (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "¿Qué es PROTEXT/0.1 y cómo se relaciona con OpenID Connect?",
      answer:
        "PROTEXT/0.1 es un perfil abierto de OpenID Connect Core y OAuth 2.1 con licencia MIT. Un cliente OIDC normal recibe id_token y claims estándar (name, email, picture, website), mientras que una app compatible con Protext recibe también un paquete context con elementos tipados y su origen.",
    },
    {
      question: "¿Cómo funciona el consentimiento elemento por elemento en Protext?",
      answer:
        "Las aplicaciones solicitan ámbitos de categoría como context:identity, context:work o context:memory. En la pantalla de consentimiento la persona ve cada elemento con su valor y source.provider y decide casilla por casilla; memory.* aparece desmarcado por defecto.",
    },
    {
      question: "¿Qué garantías de procedencia incluye cada elemento del paquete?",
      answer:
        "Cada elemento lleva un objeto source con source.provider, source.imported_at y, de forma opcional, una source.url pública y una línea source.evidence. Nunca se incluyen transcripciones privadas, chats ni archivos completos dentro del paquete.",
    },
    {
      question: "¿Puedo integrar Sign in with Protext solo desde el navegador sin backend?",
      answer:
        "Sí. Registrando un cliente público mediante RFC 7591 (token_endpoint_auth_method: none) y cargando https://protext.org/sdk.js, el navegador ejecuta PKCE S256 sin secretos y rellena formularios con atributos data-protext.",
    },
    {
      question: "¿Pueden las apps leer cambios posteriores en mi contexto?",
      answer:
        "Sí, mientras el permiso siga activo. Si editas un elemento ya aprobado, la app obtiene el valor actual en GET /api/v0/context o /oidc/userinfo y cada lectura queda registrada; los elementos nuevos creados después no se comparten automáticamente.",
    },
    {
      question: "¿Se puede autoalojar un proveedor Protext independiente?",
      answer:
        "Sí. El proveedor de referencia (Next.js 15, Postgres con Drizzle y jose) tiene licencia MIT. Basta configurar DATABASE_URL, PROTEXT_JWK y NEXT_PUBLIC_HOST para publicar un proveedor federado en tu propio dominio.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "Idiomas",
    guidesEn: "Guías técnicas (EN)",
    specLink: "Leer SPEC.md (PROTEXT/0.1)",
    developersLink: "Ir a /developers",
    quickAnswer: "Respuesta rápida · PROTEXT/0.1",
    faqTitle: "Preguntas frecuentes",
    topicsTitle: "Guías técnicas en español",
    otherLanguages: "Otros idiomas",
    peerTopics: "Otras guías en español",
    englishDeepDive: "Guía completa en inglés",
    readGuide: "Abrir guía →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "Español · OIDC y OAuth 2.1 PKCE",
      title: "Inicio de sesión OpenID Connect y OAuth 2.1 PKCE con Protext",
      metaTitle: "Inicio de sesión OIDC y OAuth 2.1 PKCE en Protext (ES)",
      description:
        "Configura OpenID Connect Core con PKCE S256, verificación RFC 9207 iss, intercambio de código en /oidc/token y validación RS256 con JWKS en Protext.",
      summaryLead:
        "Protext usa exclusivamente el flujo authorization_code de OpenID Connect Core con PKCE S256 obligatorio para clientes públicos y descubrimiento estándar en /.well-known/openid-configuration.",
      summaryDetail:
        "En una sola llamada a POST /oidc/token obtienes access_token (3600 s), id_token RS256, el objeto context y context_token firmado; reutilizar un código de autorización revoca automáticamente todos los tokens del permiso.",
      tableTitle: "Parámetros clave del flujo OIDC en PROTEXT/0.1",
      table: {
        headers: ["Paso / Parámetro", "Valor", "Regla en SPEC.md"],
        rows: [
          ["Autorización", "GET /oidc/authorize", "response_type=code, scope con openid, state, code_challenge_method=S256 (§6.1)"],
          ["Redirección", "code, state, iss", "Incluye parámetro iss conforme a RFC 9207; puertos loopback permitidos según RFC 8252 (§6.1)"],
          ["Canje de código", "POST /oidc/token", "Código válido 5 min (300 s), de un solo uso; reintento revoca tokens del permiso (§6.2)"],
          ["Claims en id_token", "RS256 + protext_handle", "Mapea name, preferred_username, picture, email (email_verified: false), website, zoneinfo (§3.2)"],
          ["Verificación JWKS", "GET /.well-known/jwks.json", "Clave pública RSA RS256 para validar id_token y context_token (§5, §8)"],
        ],
      },
      codeTitle: "Descubrimiento OIDC y autorización PKCE S256",
      codeNote: "Flujo estándar verificable contra https://protext.org/.well-known/openid-configuration y /.well-known/jwks.json.",
      highlightsTitle: "Puntos esenciales de implementación",
      highlights: [
        "No se admiten flujos implicit, hybrid ni password grant (§6).",
        "Valida siempre iss, aud (tu client_id) y la firma RS256 en id_token y context_token usando /.well-known/jwks.json.",
        "Añade offline_access en scope si necesitas refresh_token de 90 días con rotación automática en cada renovación (§6.3).",
        "Usa prompt=consent cuando necesites mostrar de nuevo las casillas de elementos a un usuario ya autorizado (§6.1).",
      ],
      faqs: [
        {
          question: "¿Qué tipos de grant acepta POST /oidc/token en Protext?",
          answer:
            "Acepta únicamente authorization_code y refresh_token. Los flujos implícito, híbrido y de contraseña están excluidos por SPEC.md §6.",
        },
        {
          question: "¿Es obligatorio PKCE S256 para clientes públicos?",
          answer:
            "Sí. En PROTEXT/0.1 PKCE con code_challenge_method=S256 es obligatorio para todos los clientes públicos y recomendado también para clientes confidenciales.",
        },
        {
          question: "¿Por qué email_verified llega como false en PROTEXT/0.1?",
          answer:
            "El proveedor de referencia 0.1 no verifica la propiedad del correo antes de liberarlo, por lo que marca email_verified: false de forma explícita (§9).",
        },
        {
          question: "¿Qué ocurre si un código de autorización se envía dos veces?",
          answer:
            "El servidor detecta el reenvío, elimina inmediatamente todos los tokens emitidos bajo ese permiso y devuelve invalid_grant (§6.2).",
        },
        {
          question: "¿Cuándo conviene verificar context_token en lugar de leer context?",
          answer:
            "Usa context_token (JWS RS256 verificable con /.well-known/jwks.json) cuando el paquete pasa por el navegador o se reenvía a un tercero que debe verificar la firma del proveedor (§5).",
        },
        {
          question: "¿Qué autenticación de cliente soporta /oidc/token?",
          answer:
            "Soporta none para clientes públicos PKCE, client_secret_basic y client_secret_post para clientes confidenciales de servidor.",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "Español · Categorías, tipos y consentimiento",
      title: "Paquetes de contexto, ámbitos context:* y consentimiento por elemento",
      metaTitle: "Ámbitos context:* y paquetes de contexto en Protext (ES)",
      description:
        "Referencia en español de las 7 categorías fijas de PROTEXT/0.1 (identity, contact, link, work, interest, memory, pref), tipos conocidos y recibos de procedencia.",
      summaryLead:
        "PROTEXT/0.1 fija 7 categorías como unidad de ámbito (context:identity, context:contact, context:link, context:work, context:interest, context:memory y context:pref), mientras que la persona decide elemento por elemento.",
      summaryDetail:
        "Los alias OIDC profile (identity + link) y email (contact) permiten compatibilidad inmediata. Cada elemento entregado contiene su source.provider e imported_at sin exponer transcripciones ni conversaciones privadas.",
      tableTitle: "Categorías, ámbitos y mapeo OIDC en PROTEXT/0.1",
      table: {
        headers: ["Ámbito", "Tipos conocidos principales", "Mapeo OIDC / Comportamiento"],
        rows: [
          ["context:identity (profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "Mapea name, preferred_username, picture y birthdate"],
          ["context:contact (email)", "contact.email, contact.phone", "Mapea email (email_verified: false) y phone_number"],
          ["context:link (profile)", "link.website, link.social (múltiple), link.booking", "link.website mapea a website; link.* admite { url, label }"],
          ["context:work", "work.building, problem, looking-for, can-help-with, role, company", "Los 4 tipos multi-valor provienen del modelo de perfil de TeamMeet"],
          ["context:interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone mapea al claim OIDC zoneinfo"],
          ["context:memory", "memory.note (múltiple)", "Desmarcado por defecto en cualquier permiso nuevo (§6.1)"],
        ],
      },
      codeTitle: "Formato del paquete PROTEXT/0.1 con procedencia",
      codeNote: "Estructura exacta definida en SPEC.md §3.1 y §5; el array personhood está reservado en 0.1.",
      highlightsTitle: "Reglas de diseño de ámbitos y visibilidad",
      highlights: [
        "Solicita los ámbitos más estrechos posibles; evita context:* salvo que puedas justificarlo claramente en tu pantalla (§4).",
        "Los clientes conformes deben ignorar tipos desconocidos que cumplan ^[a-z]+\\.[a-z][a-z0-9-]*$ (§3.2, §10).",
        "La visibilidad pública en https://protext.org/<handle> es independiente de los permisos OIDC (§3.4).",
        "Los importadores integrados soportan TeamMeet, America.co y exportaciones de memoria de ChatGPT, Claude o Gemini sin inventar datos.",
      ],
      faqs: [
        {
          question: "¿Qué desbloquean los ámbitos OIDC estándar profile y email?",
          answer:
            "En SPEC.md §4, profile equivale a context:identity más context:link, y email equivale a context:contact.",
        },
        {
          question: "¿Por qué memory.note aparece desmarcado por defecto?",
          answer:
            "SPEC.md §6.1 exige que todos los elementos memory.* empiecen desmarcados cuando no existe un permiso previo para que la memoria de IA solo salga con confirmación explícita.",
        },
        {
          question: "¿Qué valores puede llevar source.provider?",
          answer:
            "Un nombre de host real (como teammeet.io o america.co) o uno de los cinco nombres reservados: manual, chatgpt, claude, gemini o ai-export (§3.1).",
        },
        {
          question: "¿Cómo se representan los enlaces sociales en el JSON?",
          answer:
            "Los tipos link.social y otros link.* pueden usar un objeto estructurado { \"url\": \"https://...\", \"label\": \"...\" } en lugar de una cadena simple (§3.3).",
        },
        {
          question: "¿Para qué sirve el campo personhood vacío en 0.1?",
          answer:
            "Reserva un espacio estándar (§7) para credenciales opcionales de prueba de humanidad emitidas por terceros (World ID, Human Passport, carteras EUDI), sin exigirlas nunca para iniciar sesión.",
        },
        {
          question: "¿Si un elemento es privado en mi página pública, puedo compartirlo con una app?",
          answer:
            "Sí. La visibilidad pública solo controla qué se muestra en protext.org/<handle>; las aplicaciones reciben exactamente los elementos marcados en su permiso.",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "Español · SDK de navegador y RFC 7591",
      title: "SDK de navegador (/sdk.js), autorrelleno y registro dinámico RFC 7591",
      metaTitle: "SDK /sdk.js y registro RFC 7591 en Protext (ES)",
      description:
        "Integra Sign in with Protext en HTML con /sdk.js sin secretos de cliente, atributos data-protext para rellenar formularios y registro inmediato vía POST /oidc/register.",
      summaryLead:
        "Con POST /oidc/register (RFC 7591) y https://protext.org/sdk.js puedes añadir inicio de sesión PKCE S256 y autorrelleno de formularios en minutos sin exponer ningún secreto en el navegador.",
      summaryDetail:
        "El SDK genera code_verifier en sessionStorage, procesa el callback, limpia ?code y ?state de la URL, rellena cada campo [data-protext=\"<kind>\"] y dispara el evento protext:signed-in.",
      tableTitle: "Atributos declarativos y métodos de /sdk.js",
      table: {
        headers: ["Elemento / API", "Uso", "Comportamiento real en public/sdk.js"],
        rows: [
          ["POST /oidc/register", "Registro RFC 7591", "Recibe client_name y 1–10 redirect_uris (https o localhost) y devuelve client_id px_*"],
          ["data-client-id / data-scope", "Etiqueta <script>", "Activa el modo declarativo; data-scope por defecto es \"openid profile email\""],
          ["data-protext-signin", "Botón HTML", "Inicia Protext.signIn(cfg) con PKCE S256 y agrega etiqueta por defecto si está vacío"],
          ["data-protext=\"<kind>\"", "Inputs, textareas, img", "Rellena value + eventos input/change, img.src o textContent; une múltiples valores con \\n en textarea"],
          ["Protext.handleCallback / context", "API JavaScript", "Canjea ?code por tokens + context y permite volver a leer GET /api/v0/context"],
        ],
      },
      codeTitle: "Registro RFC 7591 y uso declarativo de /sdk.js",
      codeNote: "Idéntico al patrón documentado en /developers, public/sdk.js y docs/RELYING-PARTIES.md.",
      highlightsTitle: "Buenas prácticas para aplicaciones web y SPA",
      highlights: [
        "Para apps solo de navegador deja token_endpoint_auth_method en \"none\" (valor por defecto en RFC 7591).",
        "Usa data-redirect-uri o una ruta dedicada como /protext/callback si prefieres separar el callback de tu formulario.",
        "Escucha protext:signed-in y protext:error en document para reaccionar al paquete recibido o a cancelaciones.",
        "Puedes apuntar a un proveedor propio configurando data-issuer en la etiqueta <script>.",
      ],
      faqs: [
        {
          question: "¿Necesito crear una cuenta en protext.org para registrar mi app?",
          answer:
            "No. POST https://protext.org/oidc/register implementa RFC 7591 abierto; las apps autorregistradas se indican como tales en la pantalla de consentimiento (§6.5).",
        },
        {
          question: "¿Guarda /sdk.js algún secreto en el navegador?",
          answer:
            "No. Usa clientes públicos OAuth 2.1 con PKCE S256 y un verificador efímero en sessionStorage que se elimina tras el intercambio del código.",
        },
        {
          question: "¿Funciona data-protext con formularios React o Vue?",
          answer:
            "Protext.fill() asigna el valor y dispara eventos burbujeantes input y change además del atributo data-protext-filled=\"1\". También puedes leer e.detail.context en protext:signed-in.",
        },
        {
          question: "¿Cómo se rellenan campos con múltiples elementos como work.building?",
          answer:
            "En elementos <textarea>, sdk.js une todos los elementos del tipo con saltos de línea; en campos <input> usa el primer valor disponible.",
        },
        {
          question: "¿Qué redirect_uris permite POST /oidc/register?",
          answer:
            "Acepta entre 1 y 10 URLs con esquema https:// o direcciones locales localhost / 127.0.0.1, siempre sin fragmento #.",
        },
        {
          question: "¿Dónde puedo probar /sdk.js en funcionamiento?",
          answer:
            "En https://protext.org/demo, donde el cliente público px_demo muestra el flujo completo de consentimiento y autorrelleno.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "Español · Portabilidad y autoalojamiento MIT",
      title: "Exportación de bóveda, revocación RFC 7009 y autoalojamiento MIT",
      metaTitle: "Exportación, revocación y autoalojamiento de Protext (ES)",
      description:
        "Despliega tu propio proveedor PROTEXT/0.1 con Next.js 15, Postgres, Drizzle y PROTEXT_JWK, gestiona revocación RFC 7009 y exporta bóvedas con GET /api/v0/export.",
      summaryLead:
        "Una regla central de PROTEXT/0.1 es que cualquier proveedor debe poder abandonarse: GET /api/v0/export descarga toda la bóveda y el proveedor de referencia MIT se autoaloja con Next.js 15, Postgres y una clave RS256.",
      summaryDetail:
        "Al configurar NEXT_PUBLIC_HOST, DATABASE_URL y PROTEXT_JWK (generada con node scripts/keygen.mjs), tu dominio publica /.well-known/openid-configuration y /.well-known/protext.json para federación directa.",
      tableTitle: "Portabilidad, revocación y requisitos de autoalojamiento",
      table: {
        headers: ["Área", "Mecanismo / Variable", "Detalle verificado"],
        rows: [
          ["Exportación total", "GET /api/v0/export", "Descarga <handle>.protext.json con todos los elementos, procedencia y visibilidad (§6.4)"],
          ["Revocación por app", "POST /oidc/revoke (RFC 7009)", "Elimina el hash del token y devuelve siempre HTTP 200 (§6.4)"],
          ["Revocación por usuario", "Panel /me/apps", "Invalida al instante todos los access_token y refresh_token del permiso (§6.4)"],
          ["Clave de firma", "PROTEXT_JWK (scripts/keygen.mjs)", "Clave privada RSA 2048-bit persistente con kid estable para producción"],
          ["Descubrimiento federado", "<handle>@<provider>", "Las apps consultan /.well-known/protext.json del proveedor y se registran con RFC 7591 (§8)"],
        ],
      },
      codeTitle: "Instalación del proveedor de referencia y endpoints de salida",
      codeNote: "Comandos de despliegue definidos en README.md y verificados con tests/prod-smoke.mjs.",
      highlightsTitle: "Conformidad y hoja de ruta PROTEXT/0.2",
      highlights: [
        "Un proveedor conforme implementa §3–§6 y §8 y supera la suite tests/e2e.mjs y tests/prod-smoke.mjs (§10).",
        "No requiere blockchain, tokens propios ni criptografía a medida (§1.5).",
        "El espacio personhood (§7) es opcional; ningún proveedor puede bloquear el inicio de sesión por falta de credencial.",
        "Hoja de ruta 0.2 (§9): llaves de acceso WebAuthn (passkeys), SD-JWT VC, W3C Digital Credentials API y servidor MCP sobre la bóveda.",
      ],
      faqs: [
        {
          question: "¿Bajo qué licencia se publica el código y la especificación de Protext?",
          answer:
            "Tanto SPEC.md como el proveedor de referencia en github.com/FlicLabs/protext se distribuyen bajo licencia MIT.",
        },
        {
          question: "¿Qué variables de entorno necesita un proveedor autoalojado?",
          answer:
            "Requiere DATABASE_URL (Postgres con Drizzle), PROTEXT_JWK (generado con node scripts/keygen.mjs) y NEXT_PUBLIC_HOST con tu dominio público.",
        },
        {
          question: "¿Qué pasa si no configuro PROTEXT_JWK en producción?",
          answer:
            "El servidor generaría una clave efímera en memoria por proceso (kid ephemeral-*), lo que rompe la verificación entre instancias; en producción debe ser persistente.",
        },
        {
          question: "¿Qué contiene el archivo descargado desde GET /api/v0/export?",
          answer:
            "Un paquete JSON PROTEXT/0.1 (<handle>.protext.json) con sub, handle, issued_at, personhood y todos los elementos de la bóveda junto con su fuente y visibilidad.",
        },
        {
          question: "¿Qué tan rápida es la revocación desde /me/apps?",
          answer:
            "Es inmediata: cada lectura en /api/v0/context, /oidc/userinfo o /oidc/token verifica que el permiso siga existiendo y responde HTTP 401 tras revocarlo.",
        },
        {
          question: "¿Cómo encuentran las apps a usuarios en otro proveedor Protext?",
          answer:
            "A partir de <handle>@<provider> o https://<provider>/<handle>, la app consulta /.well-known/protext.json y /.well-known/openid-configuration en ese dominio (§8).",
        },
      ],
    },
  },
};

export const PT_PACK: LocalePack = {
  code: "pt",
  nativeName: "Português",
  englishName: "Portuguese",
  hubEyebrow: "PROTEXT/0.1 · Hub de desenvolvedores em português",
  hubTitle: "Protext em Português — Login com contexto via OpenID Connect",
  hubMetaTitle: "Protext em Português — Protocolo OIDC de Contexto (PROTEXT/0.1)",
  hubDescription:
    "Documentação técnica em português do PROTEXT/0.1: login OpenID Connect com OAuth 2.1 PKCE (S256), escopos context:*, SDK /sdk.js, registro RFC 7591 e auto-hospedagem MIT.",
  hubLead:
    "PROTEXT/0.1 é um protocolo aberto sob licença MIT construído sobre OpenID Connect Core e OAuth 2.1 PKCE para entrar em aplicativos levando um pacote de contexto pertencente à pessoa, consentido item por item.",
  hubQuickAnswerLead:
    "Qualquer biblioteca OpenID Connect padrão autentica usuários em https://protext.org/.well-known/openid-configuration, enquanto apps compatíveis com Protext também recebem o pacote context tipado e o context_token assinado com RS256.",
  hubQuickAnswerDetail:
    "Todo item começa privado no cofre, o usuário marca ou desmarca cada item na tela de consentimento (com memory.* desmarcado por padrão), revoga acessos em um clique e pode exportar todo o cofre via GET /api/v0/export.",
  hubTableTitle: "Visão geral técnica do PROTEXT/0.1",
  hubTable: {
    headers: ["Componente", "Endpoint / Padrão", "Especificação (SPEC.md)"],
    rows: [
      ["Descoberta OIDC", "/.well-known/openid-configuration", "Metadados OIDC padrão mais protext_context_endpoint e protext_metadata (§8)"],
      ["Metadados Protext", "/.well-known/protext.json", "Versão 0.1, 7 categorias, tipos conhecidos, importadores e URL do SDK (§8)"],
      ["Fluxo de login", "GET /oidc/authorize + POST /oidc/token", "Apenas authorization_code com PKCE S256 obrigatório para clientes públicos (§6)"],
      ["Registro dinâmico", "POST /oidc/register (RFC 7591)", "Gera client_id px_* sem conta prévia; aceita none ou client_secret_post (§6.5)"],
      ["Leitura ao vivo e JWS", "GET /api/v0/context (?format=jwt)", "Pacote atualizado ou JWS RS256 verificável em /.well-known/jwks.json (§5, §6.3)"],
      ["Revogação e exportação", "POST /oidc/revoke · GET /api/v0/export", "Revogação RFC 7009 e exportação integral do cofre em JSON (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "O que é o protocolo PROTEXT/0.1?",
      answer:
        "PROTEXT/0.1 é um perfil aberto de OpenID Connect Core e OAuth 2.1 sob licença MIT. Além do id_token padrão, permite entregar um pacote context tipado com procedência e consentimento item por item.",
    },
    {
      question: "Clientes OpenID Connect comuns funcionam sem alterações?",
      answer:
        "Sim. Apontando qualquer biblioteca OIDC para https://protext.org/.well-known/openid-configuration, o app recebe claims padrão como name, preferred_username, picture, email e website derivados dos itens autorizados.",
    },
    {
      question: "Como funciona a procedência sem expor transcrições privadas?",
      answer:
        "Cada item inclui source.provider, source.imported_at e opcionalmente source.url pública e source.evidence em uma linha. Conversas, transcrições e arquivos privados nunca entram no pacote (§1.3, §3.3).",
    },
    {
      question: "Posso usar o Protext no navegador sem servidor próprio?",
      answer:
        "Sim. Registre um cliente público via RFC 7591 (token_endpoint_auth_method: none) e carregue https://protext.org/sdk.js para fazer PKCE S256 e preencher formulários com data-protext.",
    },
    {
      question: "Atualizações futuras no cofre aparecem para apps autorizados?",
      answer:
        "Sim para itens já concedidos: GET /api/v0/context e /oidc/userinfo leem o valor atual do item e registram o acesso no log. Novos itens criados depois continuam privados até serem marcados.",
    },
    {
      question: "É possível auto-hospedar um provedor Protext?",
      answer:
        "Sim. O provedor de referência (Next.js 15, Postgres com Drizzle e jose) é aberto sob licença MIT e usa descoberta padrão em /.well-known/protext.json.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "Idiomas",
    guidesEn: "Guias completos (EN)",
    specLink: "Ler SPEC.md (PROTEXT/0.1)",
    developersLink: "Abrir /developers",
    quickAnswer: "Resposta direta · PROTEXT/0.1",
    faqTitle: "Perguntas frequentes",
    topicsTitle: "Guias técnicos em português",
    otherLanguages: "Outros idiomas",
    peerTopics: "Mais guias em português",
    englishDeepDive: "Guia detalhado em inglês",
    readGuide: "Ler guia →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "Português · OIDC e OAuth 2.1 PKCE",
      title: "Login OpenID Connect e OAuth 2.1 PKCE com Protext",
      metaTitle: "Integração OIDC e OAuth 2.1 PKCE no Protext (PT)",
      description:
        "Integre Sign in with Protext com descoberta /.well-known/openid-configuration, PKCE S256, parâmetro RFC 9207 iss, troca em /oidc/token e validação RS256 via JWKS.",
      summaryLead:
        "O Protext implementa somente o fluxo authorization_code do OpenID Connect Core com PKCE S256 obrigatório para clientes públicos e entrega id_token, context e context_token na resposta de /oidc/token.",
      summaryDetail:
        "Códigos de autorização expiram em 300 segundos e são de uso único com revogação automática em caso de reenvio; tokens de acesso duram 3600 segundos e refresh tokens duram 90 dias com rotação.",
      tableTitle: "Parâmetros do fluxo OIDC no PROTEXT/0.1",
      table: {
        headers: ["Etapa / Campo", "Valor", "Regra na especificação"],
        rows: [
          ["Autorização", "GET /oidc/authorize", "response_type=code, scope com openid, state, PKCE S256 (§6.1)"],
          ["Callback", "code, state, iss", "Retorna iss (RFC 9207); loopback localhost/127.0.0.1 aceita qualquer porta (RFC 8252)"],
          ["Troca de código", "POST /oidc/token", "Código único de 5 min; reutilização revoga todos os tokens da concessão (§6.2)"],
          ["Tokens assinados", "id_token e context_token (RS256)", "Verificáveis em /.well-known/jwks.json com issuer e audience = client_id (§5)"],
          ["Email claim", "email_verified: false", "O provedor 0.1 não verifica posse de e-mail; valide no seu app antes de recuperação (§9)"],
        ],
      },
      codeTitle: "Descoberta OIDC e requisição PKCE S256",
      codeNote: "Compatível com openid-client, jose ou qualquer biblioteca OIDC padrão.",
      highlightsTitle: "Boas práticas de segurança",
      highlights: [
        "Fluxos implicit, hybrid e password grant não são suportados (§6).",
        "Verifique sempre state, iss e a assinatura RS256 usando /.well-known/jwks.json.",
        "Peça offline_access apenas quando precisar renovar o acesso ao contexto em segundo plano (§4, §6.3).",
        "Use prompt=consent para forçar a tela de seleção de itens mesmo quando já houver concessão anterior (§6.1).",
      ],
      faqs: [
        {
          question: "Quais grant_types o /oidc/token aceita?",
          answer:
            "Apenas authorization_code e refresh_token, com cabeçalho Cache-Control: no-store conforme SPEC.md §6.2.",
        },
        {
          question: "Qual método PKCE é aceito pelo Protext?",
          answer:
            "Somente S256. Ele é obrigatório para clientes públicos e recomendado para todos os relying parties (§6.1, §9).",
        },
        {
          question: "O que acontece se o mesmo authorization code for enviado duas vezes?",
          answer:
            "O provedor revoga imediatamente todos os tokens emitidos para aquela concessão e retorna invalid_grant (§6.2).",
        },
        {
          question: "Qual a validade de access_token, id_token e refresh_token?",
          answer:
            "No provedor de referência (lib/oidc.ts), access_token e id_token duram 3600 segundos (1 hora) e refresh_token dura 90 dias com rotação a cada uso.",
        },
        {
          question: "Como verificar context_token em um serviço terceiro?",
          answer:
            "Valide o JWS RS256 com /.well-known/jwks.json confirmando iss igual ao provedor e aud igual ao client_id; o pacote completo está em payload.protext (§5).",
        },
        {
          question: "O Protext emite email_verified como true?",
          answer:
            "Não. Em PROTEXT/0.1, sempre que contact.email é liberado, o claim email_verified é definido explicitamente como false (§9).",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "Português · Categorias, tipos e procedência",
      title: "Pacotes de contexto, escopos context:* e consentimento item por item",
      metaTitle: "Escopos context:* e categorias do Protext (PT)",
      description:
        "Referência em português das 7 categorias fixas (identity, contact, link, work, interest, memory, pref), tipos conhecidos, valores estruturados e procedência.",
      summaryLead:
        "No PROTEXT/0.1, escopos desbloqueiam categorias inteiras na tela de consentimento, enquanto a concessão armazena apenas os IDs exatos que a pessoa marcou.",
      summaryDetail:
        "O app recebe sempre a interseção entre os escopos solicitados e os itens aprovados, com metadados source.provider e imported_at preservados e sem nenhum histórico privado embutido.",
      tableTitle: "As 7 categorias fixas do PROTEXT/0.1",
      table: {
        headers: ["Categoria / Escopo", "Tipos conhecidos", "Mapeamento OIDC e observações"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "Mapeia para name, preferred_username, picture e birthdate"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "Mapeia para email (email_verified: false) e phone_number"],
          ["link (context:link / profile)", "link.website, link.social (multi), link.booking", "link.website → website; link.* pode usar { url, label }"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "Quatro tipos multi-valor originados do modelo de perfil TeamMeet"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone mapeia para zoneinfo"],
          ["memory (context:memory)", "memory.note (multi)", "Sempre desmarcado por padrão em novas concessões (§6.1)"],
        ],
      },
      codeTitle: "Envelope JSON do pacote PROTEXT/0.1",
      codeNote: "Formato idêntico entregue em POST /oidc/token (campo context), GET /api/v0/context e /oidc/userinfo (campo protext).",
      highlightsTitle: "Regras do modelo de dados",
      highlights: [
        "Tipos customizados são válidos desde que sigam ^[a-z]+\\.[a-z][a-z0-9-]*$; apps devem ignorar tipos desconhecidos (§3.2).",
        "Importadores oficiais trazem itens com procedência real de TeamMeet, America.co e exportações de memória do ChatGPT, Claude ou Gemini.",
        "Visibilidade pública em protext.org/<handle> não concede itens automaticamente a aplicativos OIDC (§3.4).",
        "O array personhood vem vazio na versão 0.1 e reserva espaço para credenciais opcionais de terceiros (§7).",
      ],
      faqs: [
        {
          question: "Quais categorias o escopo profile libera?",
          answer:
            "Conforme SPEC.md §4, profile é um alias para context:identity mais context:link, enquanto email é alias para context:contact.",
        },
        {
          question: "Por que itens memory.* começam desmarcados?",
          answer:
            "SPEC.md §6.1 determina que notas de memória de IA nunca sejam pré-selecionadas em uma concessão nova, exigindo ação explícita do usuário.",
        },
        {
          question: "Que valores são válidos em source.provider?",
          answer:
            "Um hostname real (como teammeet.io ou america.co) ou um dos cinco identificadores reservados: manual, chatgpt, claude, gemini ou ai-export (§3.1).",
        },
        {
          question: "Quais tipos conhecidos podem ter múltiplos valores?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic e memory.note (§3.2).",
        },
        {
          question: "Transcrições de reuniões ou chats entram no campo value?",
          answer:
            "Não. SPEC.md §1.3 e §3.3 proíbem colocar transcrições, logs de chat ou arquivos privados dentro de value ou source.evidence.",
        },
        {
          question: "Como meu app deve lidar com tipos personalizados desconhecidos?",
          answer:
            "Um relying party em conformidade (§10) simplesmente ignora tipos que não reconhece sem interromper o login.",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "Português · SDK do navegador e RFC 7591",
      title: "SDK de navegador (/sdk.js), preenchimento automático e RFC 7591",
      metaTitle: "SDK /sdk.js e registro RFC 7591 no Protext (PT)",
      description:
        "Use https://protext.org/sdk.js com PKCE S256 sem segredo no cliente, atributos data-protext para preencher formulários e registro dinâmico via POST /oidc/register.",
      summaryLead:
        "Basta registrar um cliente público via POST /oidc/register (RFC 7591) e adicionar a tag /sdk.js com data-protext-signin e data-protext=\"<kind>\" para autenticar e preencher formulários no navegador.",
      summaryDetail:
        "Sem segredos no front-end: o SDK gera o verificador PKCE em sessionStorage, troca ?code em /oidc/token, limpa a URL com history.replaceState e dispara protext:signed-in.",
      tableTitle: "Recursos do /sdk.js e do registro RFC 7591",
      table: {
        headers: ["Atributo / Endpoint", "Função", "Comportamento em produção"],
        rows: [
          ["POST /oidc/register", "Registro RFC 7591", "Aceita client_name e 1–10 redirect_uris (https ou localhost) e retorna client_id px_*"],
          ["data-client-id / data-scope", "Configuração declarativa", "Configura o cliente público e os escopos (padrão: openid profile email)"],
          ["data-protext-signin", "Botão de login", "Aciona Protext.signIn(cfg) ao clicar e insere texto padrão se estiver vazio"],
          ["data-protext=\"<kind>\"", "Preenchimento DOM", "Preenche input/textarea/img/texto, dispara input e change e marca data-protext-filled=\"1\""],
          ["Protext.signIn / handleCallback", "API programática", "Ideal para rotas dedicadas como /protext/callback (padrão usado por America.co)"],
        ],
      },
      codeTitle: "Registro RFC 7591 e tags HTML do /sdk.js",
      codeNote: "Mesmo fluxo usado em /demo e documentado em /developers e public/sdk.js.",
      highlightsTitle: "Detalhes práticos de integração",
      highlights: [
        "Clientes públicos usam token_endpoint_auth_method: \"none\" (padrão do /oidc/register).",
        "Em campos <textarea>, vários itens do mesmo tipo são unidos por quebras de linha.",
        "Use data-issuer na tag <script> para autenticar contra outro provedor PROTEXT/0.1.",
        "O arquivo /sdk.js é servido com Access-Control-Allow-Origin: * e cache público de 300 segundos.",
      ],
      faqs: [
        {
          question: "O /sdk.js precisa de client_secret no navegador?",
          answer:
            "Não. Ele foi projetado para clientes públicos OAuth 2.1 usando PKCE S256 sem nenhum segredo no código do cliente.",
        },
        {
          question: "Preciso criar conta para chamar POST /oidc/register?",
          answer:
            "Não. O endpoint RFC 7591 é aberto; apps autorregistrados aparecem sinalizados na tela de consentimiento (§6.5).",
        },
        {
          question: "Como o /sdk.js limpa o código OAuth da barra de endereço?",
          answer:
            "Após processar o callback, handleCallback remove query string e hash via history.replaceState e apaga a chave protext:pkce do sessionStorage.",
        },
        {
          question: "O que acontece se o usuário desmarcar um item ligado a um input?",
          answer:
            "Protext.fill() ignora campos cujo tipo não veio no pacote autorizado, preservando o conteúdo atual do campo.",
        },
        {
          question: "Posso testar redirect_uri em http://localhost?",
          answer:
            "Sim. POST /oidc/register aceita localhost e 127.0.0.1 sem HTTPS (sem fragmento #), e /oidc/authorize aceita qualquer porta loopback na mesma rota.",
        },
        {
          question: "Onde testar o SDK ao vivo?",
          answer:
            "Acesse https://protext.org/demo para experimentar o cliente de demonstração px_demo preenchendo um formulário real.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "Português · Exportação, revogação e auto-hospedagem",
      title: "Exportação do cofre, revogação RFC 7009 e auto-hospedagem (MIT)",
      metaTitle: "Exportação e auto-hospedagem de provedor Protext (PT)",
      description:
        "Implante seu próprio provedor PROTEXT/0.1 sob licença MIT com Next.js 15, Postgres, Drizzle e PROTEXT_JWK, com exportação /api/v0/export e revogação RFC 7009.",
      summaryLead:
        "No PROTEXT/0.1 a portabilidade é parte da especificação: GET /api/v0/export baixa o cofre inteiro e qualquer equipe pode hospedar seu próprio provedor MIT com Next.js 15, Postgres e RS256.",
      summaryDetail:
        "Configure DATABASE_URL, PROTEXT_JWK (via node scripts/keygen.mjs) e NEXT_PUBLIC_HOST; seu domínio passará a publicar /.well-known/openid-configuration e /.well-known/protext.json para descoberta federada.",
      tableTitle: "Portabilidade, revogação e configuração do provedor",
      table: {
        headers: ["Recurso", "Endpoint / Variável", "Requisito em SPEC.md / README.md"],
        rows: [
          ["Exportação do cofre", "GET /api/v0/export", "Retorna <handle>.protext.json com todos os itens, procedência e visibilidade (§6.4)"],
          ["Revogação pelo RP", "POST /oidc/revoke", "Implementa RFC 7009; exclui o hash do token e retorna sempre HTTP 200"],
          ["Revogação pelo usuário", "/me/apps", "Invalida imediatamente todos os access_token e refresh_token daquela concessão"],
          ["Chave RS256", "PROTEXT_JWK", "Chave RSA privada 2048-bit persistente gerada por node scripts/keygen.mjs"],
          ["Federação", "<handle>@<provider>", "RPs descobrem /.well-known/protext.json e registram via RFC 7591 (§8)"],
        ],
      },
      codeTitle: "Como subir seu próprio provedor PROTEXT/0.1",
      codeNote: "Passos oficiais de README.md usando Drizzle, Next.js 15 e jose.",
      highlightsTitle: "Conformidade e próximos passos (0.2)",
      highlights: [
        "Provedores em conformidade implementam §3–§6 e §8 e passam em tests/e2e.mjs e tests/prod-smoke.mjs (§10).",
        "Sem token proprietário, sem blockchain e sem criptografia nova (§1.5).",
        "O slot personhood (§7) nunca pode ser condição obrigatória para login no provedor.",
        "Roadmap 0.2 (§9): passkeys WebAuthn, SD-JWT VC, W3C Digital Credentials API e servidor MCP sobre o cofre.",
      ],
      faqs: [
        {
          question: "Qual é a licença do Protext?",
          answer:
            "Tanto a especificação SPEC.md quanto a implementação de referência em github.com/FlicLabs/protext usam licença MIT.",
        },
        {
          question: "Qual stack técnica roda o provedor de referência?",
          answer:
            "Next.js 15, Postgres com Drizzle ORM, jose para assinaturas RS256/JWKS e bcryptjs para senhas na versão 0.1.",
        },
        {
          question: "Por que definir PROTEXT_JWK antes de publicar em produção?",
          answer:
            "Sem PROTEXT_JWK, lib/oidc.ts cria uma chave RSA efêmera em memória por processo (kid ephemeral-*), impedindo verificação consistente entre instâncias.",
        },
        {
          question: "O que vem no JSON exportado por GET /api/v0/export?",
          answer:
            "O envelope PROTEXT/0.1 completo (sub, handle, issued_at, personhood) mais todos os itens do cofre com seus metadados source e visibilidade.",
        },
        {
          question: "A revogação em /me/apps invalida refresh tokens também?",
          answer:
            "Sim. lookupToken verifica a existência da concessão a cada chamada, derrubando access_token e refresh_token imediatamente com HTTP 401.",
        },
        {
          question: "Como aplicativos descobrem provedores auto-hospedados?",
          answer:
            "Pelo endereço <handle>@<provider> ou https://<provider>/<handle>, buscando /.well-known/protext.json e /.well-known/openid-configuration no domínio informado (§8).",
        },
      ],
    },
  },
};

export const FR_PACK: LocalePack = {
  code: "fr",
  nativeName: "Français",
  englishName: "French",
  hubEyebrow: "PROTEXT/0.1 · Portail développeurs en français",
  hubTitle: "Protext en Français — Connexion OpenID Connect avec contexte",
  hubMetaTitle: "Protext en Français — Protocole OIDC de Contexte (PROTEXT/0.1)",
  hubDescription:
    "Documentation technique en français de PROTEXT/0.1 : OpenID Connect Core, OAuth 2.1 PKCE (S256), scopes context:*, SDK navigateur /sdk.js, RFC 7591 et auto-hébergement MIT.",
  hubLead:
    "PROTEXT/0.1 est un protocole ouvert sous licence MIT étendant OpenID Connect Core et OAuth 2.1 PKCE afin qu'une personne se connecte avec un lot de contexte typé qu'elle contrôle élément par élément.",
  hubQuickAnswerLead:
    "Toute bibliothèque OpenID Connect standard se connecte dès aujourd'hui via https://protext.org/.well-known/openid-configuration, tandis que les applications compatibles Protext reçoivent aussi le lot context et le JWS RS256 context_token.",
  hubQuickAnswerDetail:
    "Chaque élément démarre privé dans le coffre, l'utilisateur coche ou décoche chaque ligne sur l'écran de consentement (memory.* est décoché par défaut), révoque un accès en un clic et exporte tout son coffre via GET /api/v0/export.",
  hubTableTitle: "Synthèse technique de PROTEXT/0.1",
  hubTable: {
    headers: ["Composant", "Point d'accès / Norme", "Spécification (SPEC.md)"],
    rows: [
      ["Découverte OIDC", "/.well-known/openid-configuration", "Métadonnées OIDC standard plus protext_context_endpoint et protext_metadata (§8)"],
      ["Métadonnées Protext", "/.well-known/protext.json", "Version 0.1, 7 catégories, types connus, importateurs et URL du SDK (§8)"],
      ["Flux d'authentification", "GET /oidc/authorize + POST /oidc/token", "Uniquement authorization_code avec PKCE S256 obligatoire pour les clients publics (§6)"],
      ["Enregistrement dynamique", "POST /oidc/register (RFC 7591)", "Crée un client_id px_* sans compte ; supporte none et client_secret_post (§6.5)"],
      ["Lecture en direct & JWS", "GET /api/v0/context (?format=jwt)", "Lot à jour ou JWS RS256 vérifiable via /.well-known/jwks.json (§5, §6.3)"],
      ["Révocation & export", "POST /oidc/revoke · GET /api/v0/export", "Révocation RFC 7009 et export intégral du coffre en JSON (§6.4)"],
    ],
  },
  hubFaqs: [
    {
      question: "Qu'est-ce que PROTEXT/0.1 par rapport à OpenID Connect ?",
      answer:
        "PROTEXT/0.1 est un profil ouvert d'OpenID Connect Core et OAuth 2.1 sous licence MIT. Un client OIDC ordinaire obtient id_token et les claims standard, tandis qu'une application compatible Protext reçoit aussi le lot context avec provenance.",
    },
    {
      question: "Comment fonctionne le consentement élément par élément ?",
      answer:
        "L'application demande des scopes de catégorie (context:identity, context:work, context:memory…). La personne voit chaque élément avec sa valeur et son source.provider et coche exactement ce qu'elle autorise ; memory.* est décoché par défaut.",
    },
    {
      question: "Les transcriptions ou discussions privées sont-elles transmises dans le lot ?",
      answer:
        "Non. SPEC.md §1.3 et §3.3 interdisent d'inclure des transcriptions, journaux de chat ou fichiers privés. Seuls l'élément typé et sa provenance (source.provider, source.url publique, source.evidence) circulent.",
    },
    {
      question: "Puis-je intégrer Protext côté navigateur sans serveur ?",
      answer:
        "Oui. Enregistrez un client public via RFC 7591 (token_endpoint_auth_method: none) puis chargez https://protext.org/sdk.js pour gérer PKCE S256 et le pré-remplissage data-protext sans secret.",
    },
    {
      question: "Les mises à jour du coffre sont-elles reflétées dans les accès actifs ?",
      answer:
        "Oui pour les éléments déjà autorisés : GET /api/v0/context et /oidc/userinfo renvoient leur valeur actuelle et journalisent la lecture. Les nouveaux éléments ajoutés ensuite restent privés jusqu'à sélection explicite.",
    },
    {
      question: "Peut-on auto-héberger son propre fournisseur Protext ?",
      answer:
        "Oui. Le fournisseur de référence (Next.js 15, Postgres avec Drizzle et jose) est sous licence MIT et fonctionne en fédération via /.well-known/protext.json.",
    },
  ],
  ui: {
    home: "Protext",
    languages: "Langues",
    guidesEn: "Guides techniques (EN)",
    specLink: "Lire SPEC.md (PROTEXT/0.1)",
    developersLink: "Ouvrir /developers",
    quickAnswer: "Réponse rapide · PROTEXT/0.1",
    faqTitle: "Questions fréquentes",
    topicsTitle: "Guides techniques en français",
    otherLanguages: "Autres langues",
    peerTopics: "Autres guides en français",
    englishDeepDive: "Guide complet en anglais",
    readGuide: "Lire le guide →",
  },
  intents: {
    "oidc-sign-in": {
      slug: "oidc-sign-in",
      eyebrow: "Français · OIDC & OAuth 2.1 PKCE",
      title: "Connexion OpenID Connect et OAuth 2.1 PKCE avec Protext",
      metaTitle: "Intégration OIDC et OAuth 2.1 PKCE avec Protext (FR)",
      description:
        "Implémentez le flux authorization_code avec PKCE S256, paramètre RFC 9207 iss, échange /oidc/token et vérification RS256 via /.well-known/jwks.json.",
      summaryLead:
        "Protext repose exclusivement sur le flux authorization_code d'OpenID Connect Core avec PKCE S256 obligatoire pour les clients publics et renvoie id_token, context et context_token en un seul échange.",
      summaryDetail:
        "Les codes expirent au bout de 300 secondes et sont à usage unique avec détection de rejeu ; les jetons d'accès expirent après 3600 secondes et les refresh tokens (90 jours) tournent à chaque renouvellement.",
      tableTitle: "Paramètres OIDC et sécurité dans PROTEXT/0.1",
      table: {
        headers: ["Étape / Paramètre", "Valeur", "Exigence SPEC.md"],
        rows: [
          ["Autorisation", "GET /oidc/authorize", "response_type=code, scope contenant openid, state, PKCE S256 (§6.1)"],
          ["Redirection", "code, state, iss", "Inclut iss (RFC 9207) ; ports loopback libres sur localhost/127.0.0.1 (RFC 8252)"],
          ["Échange de code", "POST /oidc/token", "Code valable 5 min, usage unique ; un rejeu révoque tous les jetons du grant (§6.2)"],
          ["Vérification RS256", "GET /.well-known/jwks.json", "Vérifie id_token et context_token avec iss = fournisseur et aud = client_id (§5)"],
          ["Claim email", "email_verified: false", "Le fournisseur 0.1 ne vérifie pas la propriété de l'adresse e-mail (§9)"],
        ],
      },
      codeTitle: "Découverte OIDC et construction de la requête PKCE S256",
      codeNote: "Compatible avec jose, openid-client et toute bibliothèque OIDC conforme.",
      highlightsTitle: "Points clés de sécurité",
      highlights: [
        "Les flux implicit, hybrid et password grant ne sont pas pris en charge (§6).",
        "Contrôlez toujours state, iss et la signature RS256 via /.well-known/jwks.json.",
        "Ajoutez offline_access au scope pour recevoir un refresh_token rotatif de 90 jours (§6.3).",
        "Passez prompt=consent si vous voulez réafficher explicitement les cases à cocher (§6.1).",
      ],
      faqs: [
        {
          question: "Quels grant_types sont pris en charge sur /oidc/token ?",
          answer:
            "Uniquement authorization_code et refresh_token, avec Cache-Control: no-store (§6.2).",
        },
        {
          question: "PKCE S256 est-il obligatoire ?",
          answer:
            "Oui pour tous les clients publics (et recommandé pour les clients confidentiels). Seule la méthode S256 est acceptée (§6.1, §9).",
        },
        {
          question: "Que se passe-t-il si un code d'autorisation est rejoué ?",
          answer:
            "Le serveur supprime immédiatement tous les jetons d'accès et de rafraîchissement issus de ce grant et renvoie invalid_grant (§6.2).",
        },
        {
          question: "Pourquoi email_verified vaut-il false en 0.1 ?",
          answer:
            "Le fournisseur de référence 0.1 n'effectue pas de vérification d'adresse e-mail et l'indique honnêtement afin d'éviter toute utilisation non vérifiée pour la récupération de compte (§9).",
        },
        {
          question: "Quelle est la différence entre context et context_token ?",
          answer:
            "context est l'objet JSON brut du lot, tandis que context_token est le même lot encapsulé dans un JWS RS256 ({ sub, protext }) vérifiable par un tiers via /.well-known/jwks.json (§5).",
        },
        {
          question: "Quelles méthodes d'authentification client sont acceptées sur /oidc/token ?",
          answer:
            "none (clients publics PKCE), client_secret_basic et client_secret_post.",
        },
      ],
    },
    "context-scopes": {
      slug: "context-scopes",
      eyebrow: "Français · Catégories, types et provenance",
      title: "Lots de contexte, scopes context:* et reçus de provenance",
      metaTitle: "Scopes context:* et lots de contexte Protext (FR)",
      description:
        "Référence en français des 7 catégories PROTEXT/0.1 (identity, contact, link, work, interest, memory, pref), des 23 types connus et de la provenance.",
      summaryLead:
        "PROTEXT/0.1 définit 7 catégories fixes comme unités de scope, tandis que l'accord stocké liste uniquement les identifiants d'éléments cochés par la personne.",
      summaryDetail:
        "Chaque élément contient sa source (provider, imported_at, url publique et evidence optionnelles). Les alias OIDC profile et email garantissent une compatibilité immédiate.",
      tableTitle: "Les 7 catégories fixes de PROTEXT/0.1",
      table: {
        headers: ["Catégorie / Scope", "Types connus", "Correspondance OIDC / Règles"],
        rows: [
          ["identity (context:identity / profile)", "identity.name, handle, avatar, headline, bio, location, birthdate", "Correspond à name, preferred_username, picture, birthdate"],
          ["contact (context:contact / email)", "contact.email, contact.phone", "Correspond à email (email_verified: false) et phone_number"],
          ["link (context:link / profile)", "link.website, link.social (multi), link.booking", "link.website → website ; link.* accepte { url, label }"],
          ["work (context:work)", "work.building, problem, looking-for, can-help-with, role, company", "Quatre types multi-valeurs inspirés du modèle de profil TeamMeet"],
          ["interest / pref", "interest.topic · pref.language, pref.timezone, pref.tone", "pref.timezone correspond au claim OIDC zoneinfo"],
          ["memory (context:memory)", "memory.note (multi)", "Décoché par défaut lors d'un nouveau consentement (§6.1)"],
        ],
      },
      codeTitle: "Structure JSON d'un lot PROTEXT/0.1",
      codeNote: "Identique sur POST /oidc/token (context), GET /api/v0/context et /oidc/userinfo (protext).",
      highlightsTitle: "Règles de conformité des données",
      highlights: [
        "Tout type respectant ^[a-z]+\\.[a-z][a-z0-9-]*$ est valide dans une catégorie fixe ; les applications doivent ignorer les types inconnus (§3.2, §10).",
        "Les importateurs natifs couvrent TeamMeet, America.co et les exports mémoire ChatGPT, Claude ou Gemini sans réécriture ni invention.",
        "La visibilité publique sur protext.org/<handle> est totalement distincte des autorisations OIDC (§3.4).",
        "Le champ personhood est un tableau vide réservé en 0.1 pour des justificatifs tiers optionnels (§7).",
      ],
      faqs: [
        {
          question: "Que débloquent les scopes OIDC profile et email ?",
          answer:
            "Dans SPEC.md §4, profile équivaut à context:identity + context:link, et email équivaut à context:contact.",
        },
        {
          question: "Pourquoi les éléments memory.* sont-ils décochés par défaut ?",
          answer:
            "SPEC.md §6.1 impose qu'aucune note de mémoire IA ne soit présélectionnée sur une nouvelle autorisation afin d'exiger un choix explicite.",
        },
        {
          question: "Quelles valeurs sont autorisées pour source.provider ?",
          answer:
            "Un nom d'hôte réel (comme teammeet.io ou america.co) ou l'un des cinq noms réservés : manual, chatgpt, claude, gemini ou ai-export (§3.1).",
        },
        {
          question: "Quels types connus acceptent plusieurs valeurs ?",
          answer:
            "link.social, work.building, work.problem, work.looking-for, work.can-help-with, interest.topic et memory.note (§3.2).",
        },
        {
          question: "Un fournisseur peut-il mettre une transcription dans value ?",
          answer:
            "Non. SPEC.md §3.3 interdit de placer des transcriptions, historiques de chat ou fichiers privés dans value.",
        },
        {
          question: "Un élément marqué public est-il partagé automatiquement avec les apps OIDC ?",
          answer:
            "Non. La visibilité contrôle uniquement l'affichage sur protext.org/<handle> ; les apps reçoivent seulement les éléments cochés dans leur autorisation (§3.4).",
        },
      ],
    },
    "browser-sdk": {
      slug: "browser-sdk",
      eyebrow: "Français · SDK navigateur & RFC 7591",
      title: "SDK navigateur (/sdk.js), pré-remplissage et enregistrement RFC 7591",
      metaTitle: "SDK /sdk.js et enregistrement RFC 7591 Protext (FR)",
      description:
        "Ajoutez Sign in with Protext côté navigateur avec /sdk.js, PKCE S256 sans secret, attributs data-protext et enregistrement dynamique POST /oidc/register.",
      summaryLead:
        "Enregistrez un client public via POST /oidc/register (RFC 7591) puis ajoutez /sdk.js avec data-protext-signin et data-protext=\"<kind>\" pour authentifier et pré-remplir vos formulaires sans aucun secret côté client.",
      summaryDetail:
        "Le SDK génère un code_verifier en sessionStorage, échange ?code sur /oidc/token, nettoie l'URL via history.replaceState, remplit les champs et émet l'événement protext:signed-in.",
      tableTitle: "Attributs HTML et API JavaScript de /sdk.js",
      table: {
        headers: ["Élément / API", "Rôle", "Comportement dans public/sdk.js"],
        rows: [
          ["POST /oidc/register", "RFC 7591", "Accepte client_name et 1 à 10 redirect_uris (https ou localhost) et renvoie px_*"],
          ["data-client-id / data-scope", "Balise <script>", "Active le mode déclaratif ; scope par défaut : openid profile email"],
          ["data-protext-signin", "Bouton HTML", "Déclenche Protext.signIn(cfg) en PKCE S256 ; insère le libellé par défaut si vide"],
          ["data-protext=\"<kind>\"", "Champs / img / texte", "Remplit value + événements input/change, img.src ou textContent ; joint par \\n dans textarea"],
          ["Protext.handleCallback / context", "API JS", "Échange ?code et permet de relire GET /api/v0/context avec l'access_token"],
        ],
      },
      codeTitle: "Enregistrement RFC 7591 et intégration déclarative /sdk.js",
      codeNote: "Conforme à /developers, /demo et public/sdk.js.",
      highlightsTitle: "Points pratiques côté navigateur",
      highlights: [
        "Conservez token_endpoint_auth_method à \"none\" pour les SPA et applications navigateur.",
        "Passez data-redirect-uri ou utilisez Protext.handleCallback sur une route dédiée /protext/callback.",
        "Écoutez protext:signed-in et protext:error sur document pour intégrer le lot dans votre état applicatif.",
        "Précisez data-issuer sur la balise <script> pour vous connecter à un fournisseur Protext auto-hébergé.",
      ],
      faqs: [
        {
          question: "Le SDK navigateur /sdk.js expose-t-il un client_secret ?",
          answer:
            "Non. Il fonctionne avec des clients publics OAuth 2.1 protégés par PKCE S256 sans aucun secret côté navigateur.",
        },
        {
          question: "Faut-il un compte protext.org pour appeler POST /oidc/register ?",
          answer:
            "Non. L'enregistrement RFC 7591 est ouvert ; les applications auto-enregistrées sont signalées comme telles sur l'écran de consentement (§6.5).",
        },
        {
          question: "Comment /sdk.js nettoie-t-il l'URL après redirection ?",
          answer:
            "handleCallback supprime ?code et ?state via history.replaceState et efface la clé temporaire protext:pkce dans sessionStorage.",
        },
        {
          question: "Que fait Protext.fill() si l'utilisateur a décoché un champ ?",
          answer:
            "Les éléments dont le type est absent du lot autorisé ne sont pas modifiés, laissant la personne les remplir manuellement.",
        },
        {
          question: "Les URL http://localhost sont-elles acceptées lors de l'enregistrement ?",
          answer:
            "Oui, pour localhost et 127.0.0.1 sans fragment #, et n'importe quel port loopback est accepté lors de l'autorisation (RFC 8252).",
        },
        {
          question: "Où voir /sdk.js en action ?",
          answer:
            "Sur https://protext.org/demo avec le client public px_demo qui démontre le consentement et le remplissage automatique.",
        },
      ],
    },
    "self-hosting": {
      slug: "self-hosting",
      eyebrow: "Français · Export, révocation et auto-hébergement",
      title: "Export du coffre, révocation RFC 7009 et auto-hébergement (MIT)",
      metaTitle: "Export et auto-hébergement d'un fournisseur Protext (FR)",
      description:
        "Déployez votre fournisseur PROTEXT/0.1 sous licence MIT avec Next.js 15, Postgres, Drizzle et PROTEXT_JWK, avec export /api/v0/export et révocation RFC 7009.",
      summaryLead:
        "Dans PROTEXT/0.1, la portabilité est exigée par le protocole : GET /api/v0/export télécharge tout le coffre et le fournisseur de référence MIT s'auto-héberge avec Next.js 15, Postgres et une clé RS256.",
      summaryDetail:
        "Définissez DATABASE_URL, PROTEXT_JWK (via node scripts/keygen.mjs) et NEXT_PUBLIC_HOST : votre domaine publie /.well-known/openid-configuration et /.well-known/protext.json pour la fédération.",
      tableTitle: "Portabilité, révocation et configuration serveur",
      table: {
        headers: ["Domaine", "Point d'accès / Variable", "Exigence vérifiée"],
        rows: [
          ["Export complet", "GET /api/v0/export", "Télécharge <handle>.protext.json avec tous les éléments, leur source et leur visibilité (§6.4)"],
          ["Révocation par le RP", "POST /oidc/revoke (RFC 7009)", "Supprime le hash du jeton et renvoie toujours HTTP 200"],
          ["Révocation par l'utilisateur", "Tableau /me/apps", "Invalide instantanément tous les access_token et refresh_token liés au grant"],
          ["Clé de signature", "PROTEXT_JWK", "Clé privée RSA 2048 bits persistante générée par node scripts/keygen.mjs"],
          ["Fédération multi-fournisseurs", "<handle>@<provider>", "Découverte via /.well-known/protext.json puis enregistrement RFC 7591 (§8)"],
        ],
      },
      codeTitle: "Déployer son propre fournisseur PROTEXT/0.1",
      codeNote: "Procédure issue de README.md et validée par tests/prod-smoke.mjs.",
      highlightsTitle: "Conformité et feuille de route 0.2",
      highlights: [
        "Un fournisseur conforme implémente §3–§6 et §8 et réussit tests/e2e.mjs et tests/prod-smoke.mjs (§10).",
        "Aucun jeton propriétaire, aucune blockchain et aucune nouvelle cryptographie (§1.5).",
        "L'emplacement personhood (§7) reste strictement facultatif pour la connexion.",
        "Prévu pour 0.2 (§9) : clés d'accès WebAuthn (passkeys), SD-JWT VC, W3C Digital Credentials API et serveur MCP sur le coffre.",
      ],
      faqs: [
        {
          question: "Sous quelle licence sont publiés SPEC.md et le code de Protext ?",
          answer:
            "L'ensemble de la spécification et du fournisseur de référence sur github.com/FlicLabs/protext est sous licence MIT.",
        },
        {
          question: "Quelle pile technique utilise le fournisseur de référence ?",
          answer:
            "Next.js 15, Postgres avec Drizzle ORM, jose pour RS256/JWKS et bcryptjs pour les mots de passe en version 0.1.",
        },
        {
          question: "Que se passe-t-il si PROTEXT_JWK est absent en production ?",
          answer:
            "Une clé RSA éphémère en mémoire (kid ephemeral-*) est créée par processus, ce qui fait échouer la vérification entre instances. Configurez toujours PROTEXT_JWK en production.",
        },
        {
          question: "Que contient le fichier téléchargé depuis GET /api/v0/export ?",
          answer:
            "Un lot PROTEXT/0.1 (<handle>.protext.json) incluant sub, handle, issued_at, personhood et tous les éléments avec leur provenance et leur visibilité.",
        },
        {
          question: "La révocation depuis /me/apps est-elle immédiate ?",
          answer:
            "Oui. Chaque requête sur /api/v0/context, /oidc/userinfo ou /oidc/token vérifie la présence du grant et répond HTTP 401 dès qu'il est révoqué.",
        },
        {
          question: "Comment une application découvre-t-elle un fournisseur auto-hébergé ?",
          answer:
            "Depuis <handle>@<provider> ou https://<provider>/<handle>, elle interroge /.well-known/protext.json et /.well-known/openid-configuration sur ce domaine (§8).",
        },
      ],
    },
  },
};

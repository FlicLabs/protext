import { ISSUER, SPEC_VERSION } from "@/lib/domain";
import { CATEGORIES, KINDS } from "@/lib/context";

export const dynamic = "force-static";

/** Machine-readable description of this Protext provider. Any provider implementing the spec publishes one. */
export function GET() {
  return Response.json({
    protext: SPEC_VERSION,
    issuer: ISSUER,
    spec: `${ISSUER}/spec`,
    openid_configuration: `${ISSUER}/.well-known/openid-configuration`,
    context_endpoint: `${ISSUER}/api/v0/context`,
    profile_url_template: `${ISSUER}/{handle}`,
    categories: Object.fromEntries(Object.entries(CATEGORIES).map(([k, v]) => [k, { scope: `context:${k}`, label: v.label, description: v.blurb }])),
    kinds: Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, { label: v.label, multi: !!v.multi, ...(v.oidc ? { oidc_claim: v.oidc } : {}) }])),
    personhood_issuers: [], // 0.1: reserved; see spec §7
    import_sources: ["teammeet.io", "america.co", "chatgpt", "claude", "gemini", "manual"],
    sdk: `${ISSUER}/sdk.js`,
    source: "https://github.com/persist-ventures/protext",
    license: "MIT",
  }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } });
}

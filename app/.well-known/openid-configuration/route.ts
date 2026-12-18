import { ISSUER } from "@/lib/domain";
import { ALL_SCOPES } from "@/lib/context";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    issuer: ISSUER,
    authorization_endpoint: `${ISSUER}/oidc/authorize`,
    token_endpoint: `${ISSUER}/oidc/token`,
    userinfo_endpoint: `${ISSUER}/oidc/userinfo`,
    registration_endpoint: `${ISSUER}/oidc/register`,
    revocation_endpoint: `${ISSUER}/oidc/revoke`,
    jwks_uri: `${ISSUER}/.well-known/jwks.json`,
    protext_context_endpoint: `${ISSUER}/api/v0/context`,
    protext_metadata: `${ISSUER}/.well-known/protext.json`,
    scopes_supported: ALL_SCOPES,
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["RS256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_basic", "client_secret_post"],
    revocation_endpoint_auth_methods_supported: ["none", "client_secret_basic", "client_secret_post"],
    code_challenge_methods_supported: ["S256"],
    prompt_values_supported: ["none", "consent", "login"],
    claims_supported: ["sub", "name", "preferred_username", "picture", "email", "email_verified", "phone_number", "website", "zoneinfo", "birthdate", "protext_handle", "protext_url", "protext"],
    authorization_response_iss_parameter_supported: true,
    service_documentation: `${ISSUER}/spec`,
  }, { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } });
}

// Generates the provider's RS256 signing key as a private JWK. Put the output in env PROTEXT_JWK.
import { generateKeyPair, exportJWK } from "jose";
const { privateKey } = await generateKeyPair("RS256", { modulusLength: 2048, extractable: true });
const jwk = await exportJWK(privateKey);
jwk.kid = "protext-" + new Date().toISOString().slice(0, 10).replace(/-/g, "");
jwk.alg = "RS256"; jwk.use = "sig";
process.stdout.write(JSON.stringify(jwk));

import { randomBytes, createHash } from "node:crypto";
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function id(size = 16): string {
  const bytes = randomBytes(size);
  let out = "";
  for (let i = 0; i < size; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}
export function token(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}
export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

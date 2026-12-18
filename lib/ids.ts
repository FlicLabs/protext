import { randomBytes, createHash } from "node:crypto";
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function id(size = 16): string {
  // Rejection sampling eliminates modulo bias (248 = 62 * 4)
  const limit = 256 - (256 % ALPHABET.length);
  let out = "";
  while (out.length < size) {
    const bytes = randomBytes(Math.max(size - out.length, 16));
    for (let i = 0; i < bytes.length && out.length < size; i++) {
      if (bytes[i] < limit) out += ALPHABET[bytes[i] % ALPHABET.length];
    }
  }
  return out;
}
export function token(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}
export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

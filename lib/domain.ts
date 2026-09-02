export const HOST = process.env.NEXT_PUBLIC_HOST ?? "protext.org";
export const PROTOCOL = HOST.startsWith("localhost") ? "http" : "https";
export const ISSUER = `${PROTOCOL}://${HOST}`;
export const APP_URL = ISSUER;
export const SPEC_VERSION = "0.1";

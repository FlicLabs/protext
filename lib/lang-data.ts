import { ES_PACK, FR_PACK, PT_PACK } from "./locales/es-pt-fr";
import { DE_PACK, JA_PACK, KO_PACK } from "./locales/de-ja-ko";
import { HI_PACK, ID_PACK, TR_PACK } from "./locales/hi-id-tr";
import {
  buildHubAlternates,
  buildIntentAlternates,
  EN_LANG_DIRECTORY_FAQS,
  INTENT_CODE_SNIPPETS,
  INTENT_SLUGS,
  INTENT_TO_EN_GUIDE,
  LOCALE_CODES,
  type IntentSlug,
  type LocaleCode,
  type LocalePack,
} from "./lang-types";

export {
  buildHubAlternates,
  buildIntentAlternates,
  EN_LANG_DIRECTORY_FAQS,
  INTENT_CODE_SNIPPETS,
  INTENT_SLUGS,
  INTENT_TO_EN_GUIDE,
  LOCALE_CODES,
  type IntentSlug,
  type LocaleCode,
  type LocalePack,
};

export const LOCALE_PACKS: Record<LocaleCode, LocalePack> = {
  es: ES_PACK,
  pt: PT_PACK,
  fr: FR_PACK,
  de: DE_PACK,
  ja: JA_PACK,
  ko: KO_PACK,
  hi: HI_PACK,
  id: ID_PACK,
  tr: TR_PACK,
};

export const ALL_LOCALE_PACKS: LocalePack[] = LOCALE_CODES.map((code) => LOCALE_PACKS[code]);

export function isLocaleCode(value: string): value is LocaleCode {
  return (LOCALE_CODES as readonly string[]).includes(value);
}

export function isIntentSlug(value: string): value is IntentSlug {
  return (INTENT_SLUGS as readonly string[]).includes(value);
}

export function getLocalePack(locale: string): LocalePack | undefined {
  return isLocaleCode(locale) ? LOCALE_PACKS[locale] : undefined;
}

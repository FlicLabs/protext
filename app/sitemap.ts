import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/domain";
import { PUBLIC_PAGES } from "@/lib/public-seo";
import { GUIDE_SLUGS } from "@/lib/guides-data";
import { INTENT_SLUGS, LOCALE_CODES } from "@/lib/lang-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const core = PUBLIC_PAGES.map((page) => ({
    url: APP_URL + (page.path === "/" ? "" : page.path),
  }));

  const guideEntries: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/pricing` },
    { url: `${APP_URL}/lead` },
    { url: `${APP_URL}/guides` },
    ...GUIDE_SLUGS.map((slug) => ({ url: `${APP_URL}/guides/${slug}` })),
  ];

  const langEntries: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/lang` },
    ...LOCALE_CODES.map((locale) => ({ url: `${APP_URL}/lang/${locale}` })),
    ...LOCALE_CODES.flatMap((locale) =>
      INTENT_SLUGS.map((slug) => ({ url: `${APP_URL}/lang/${locale}/${slug}` })),
    ),
  ];

  return [...core, ...guideEntries, ...langEntries];
}

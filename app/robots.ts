import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/domain";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/oidc/", "/me/"],
    },
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}

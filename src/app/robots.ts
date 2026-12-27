import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/", "/admin", "/account", "/auth"];

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Bing honours the wildcard, but naming it makes the intent explicit and
      // survives a future rule that targets a specific crawler.
      { userAgent: "bingbot", allow: "/", disallow },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}

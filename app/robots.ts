import type { MetadataRoute } from "next";

const siteUrl = "https://analistinisgunu.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/simulasyon/*/calis"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

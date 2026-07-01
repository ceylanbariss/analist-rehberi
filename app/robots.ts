import type { MetadataRoute } from "next";

const siteUrl = "https://analistrehberi.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin/", "/simulasyon/*/calis"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

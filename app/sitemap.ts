import type { MetadataRoute } from "next";
import { scenarios, levels } from "@/lib/scenarios";

const siteUrl = "https://analistinisgunu.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/hakkimizda`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/simulasyon`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const scenarioPages: MetadataRoute.Sitemap = scenarios.flatMap((scenario) => [
    {
      url: `${siteUrl}/simulasyon/${scenario.id}/seviye`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    ...levels.map((level) => ({
      url: `${siteUrl}/simulasyon/${scenario.id}/${level.id}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]);

  return [...staticPages, ...scenarioPages];
}

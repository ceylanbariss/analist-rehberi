export const revalidate = 3600;
import type { MetadataRoute } from "next";
import { getPublishedScenarios } from "@/lib/scenarios/firestore";

const siteUrl = "https://analistrehberi.com";

const LEVEL_IDS = ["stajyer", "mid-level", "senior"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  let scenarioPages: MetadataRoute.Sitemap = [];
  try {
    const scenarios = await getPublishedScenarios();
    scenarioPages = scenarios.flatMap((scenario) => [
      {
        url: `${siteUrl}/simulasyon/${scenario.slug}/seviye`,
        lastModified: new Date(scenario.createdAtMs),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
      ...LEVEL_IDS.map((levelId) => ({
        url: `${siteUrl}/simulasyon/${scenario.slug}/${levelId}`,
        lastModified: new Date(scenario.createdAtMs),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ]);
  } catch {
    // Silently skip dynamic pages if Firestore is unavailable
  }

  return [...staticPages, ...scenarioPages];
}

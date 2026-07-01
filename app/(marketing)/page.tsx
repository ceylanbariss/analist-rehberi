export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getPublishedScenarios, getAllScenarioSlugs } from "@/lib/scenarios/firestore";
import { scenarios as staticScenarios } from "@/lib/scenarios";
import { HomePageClient } from "@/components/home/HomePageClient";
import type { HomeScenario } from "@/components/home/HomePageClient";

export const metadata: Metadata = {
  title: "İş Analisti Simülasyonu ile Gerçek Deneyim",
  description:
    "İş analisti rolünü gerçek senaryolarla yaşa. AI destekli simülasyonda paydaşları yönet, gereksinim analizi yap, kriz altında karar ver. Ücretsiz dene.",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Analist Rehberi | İş Analisti Simülasyonu ile Gerçek Deneyim",
    description:
      "Gerçek paydaşlarla, gerçek baskıyla, gerçek kararlarla iş analistinin bir gününü yaşa.",
    url: "https://analistrehberi.com",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Analist Rehberi - İş Analisti Simülasyon Platformu",
      },
    ],
  },
};

export default async function HomePage() {
  let scenarios: HomeScenario[] = [];

  try {
    const [fsScenarios, allFsSlugs] = await Promise.all([
      getPublishedScenarios(),
      getAllScenarioSlugs(),
    ]);

    const fsCards: HomeScenario[] = fsScenarios.map((s) => ({
      id: s.id,
      slug: s.slug ?? s.id,
      title: s.title,
      sector: s.sector,
      thumbnailUrl: s.thumbnailUrl ?? null,
      thumbnailColor: s.thumbnailColor ?? null,
    }));

    const staticCards: HomeScenario[] = staticScenarios
      .filter((s) => !allFsSlugs.has(s.id))
      .map((s) => ({
        id: s.id,
        slug: s.id,
        title: s.title,
        sector: s.sector,
        thumbnailUrl: s.thumbnailUrl ?? null,
        thumbnailColor: null,
      }));

    scenarios = [...fsCards, ...staticCards];
  } catch {
    scenarios = staticScenarios.map((s) => ({
      id: s.id,
      slug: s.id,
      title: s.title,
      sector: s.sector,
      thumbnailUrl: s.thumbnailUrl ?? null,
      thumbnailColor: null,
    }));
  }

  return <HomePageClient initialScenarios={scenarios} />;
}

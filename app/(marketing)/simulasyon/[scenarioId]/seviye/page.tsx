import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedScenarioBySlug } from "@/lib/scenarios/firestore";
import { getScenario } from "@/lib/scenarios";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import { SeviyeSelector } from "@/components/simulation/SeviyeSelector";

function buildStaticScenario(
  staticS: NonNullable<ReturnType<typeof getScenario>>
): PublishedScenario {
  const colorMatch = staticS.gradient.match(/from-\[([^\]]+)\]/);
  const color = colorMatch ? colorMatch[1] : "#32533B";
  const rangeMatch = staticS.duration.match(/(\d+)[–-](\d+)/);
  const singleMatch = staticS.duration.match(/(\d+)/);
  const min = rangeMatch ? parseInt(rangeMatch[1]) : singleMatch ? parseInt(singleMatch[1]) : 30;
  const max = rangeMatch ? parseInt(rangeMatch[2]) : min;
  return {
    id: staticS.id,
    slug: staticS.id,
    title: staticS.title,
    sector: staticS.sector,
    description: staticS.description,
    thumbnailColor: color,
    estimatedDuration: { stajyer: min, mid: Math.round((min + max) / 2), senior: max },
  } as unknown as PublishedScenario;
}

async function getScenarioData(scenarioId: string): Promise<PublishedScenario | null> {
  const fsScenario = await getPublishedScenarioBySlug(scenarioId);
  if (fsScenario) return fsScenario;
  const staticS = getScenario(scenarioId);
  return staticS ? buildStaticScenario(staticS) : null;
}

export async function generateMetadata({
  params,
}: {
  params: { scenarioId: string };
}): Promise<Metadata> {
  const scenario = await getScenarioData(params.scenarioId);
  if (!scenario) return { title: "Seviye Seç" };
  return {
    title: `${scenario.title} — Seviye Seç`,
    description: `${scenario.title} senaryosu için zorluk seviyeni belirle. Stajyer, Mid-Level veya Senior seviyede iş analisti simülasyonuna katıl.`,
  };
}

const siteUrl = "https://analistrehberi.com";

export default async function SeviyePage({ params }: { params: { scenarioId: string } }) {
  const { scenarioId } = params;
  const scenario = await getScenarioData(scenarioId);
  if (!scenario) return notFound();

  const pageUrl = `${siteUrl}/simulasyon/${scenarioId}/seviye`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Anasayfa", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Simülasyon", item: `${siteUrl}/simulasyon` },
      { "@type": "ListItem", position: 3, name: scenario.title, item: pageUrl },
    ],
  };

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${scenario.title} — İş Analisti Simülasyonu`,
    description:
      scenario.description ||
      `${scenario.sector} sektöründe iş analisti rolünü gerçek senaryolarla deneyimle.`,
    provider: {
      "@type": "Organization",
      name: "Analist Rehberi",
      url: siteUrl,
    },
    url: pageUrl,
    inLanguage: "tr",
    courseMode: "online",
    educationalLevel: "Professional",
    teaches: "İş Analizi, Paydaş Yönetimi, Gereksinim Analizi",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <SeviyeSelector scenario={scenario} scenarioId={scenarioId} />
    </>
  );
}

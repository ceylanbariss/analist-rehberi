export const dynamic = "force-dynamic";
import { getPublishedScenarios, getAllScenarioSlugs } from "@/lib/scenarios/firestore";
import { scenarios as staticScenarios } from "@/lib/scenarios";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [fsScenarios, allFsSlugs] = await Promise.all([
      getPublishedScenarios(),
      getAllScenarioSlugs(),
    ]);

    const fsCards = fsScenarios.map((s) => ({
      id: s.id,
      slug: s.slug ?? s.id,
      title: s.title,
      sector: s.sector,
      thumbnailUrl: s.thumbnailUrl ?? null,
      thumbnailColor: s.thumbnailColor ?? null,
    }));

    const staticCards = staticScenarios
      .filter((s) => !allFsSlugs.has(s.id))
      .map((s) => ({
        id: s.id,
        slug: s.id,
        title: s.title,
        sector: s.sector,
        thumbnailUrl: s.thumbnailUrl ?? null,
        thumbnailColor: null,
      }));

    return NextResponse.json({ scenarios: [...fsCards, ...staticCards] });
  } catch {
    return NextResponse.json({ scenarios: [] });
  }
}

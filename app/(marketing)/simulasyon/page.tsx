import { WindowLight } from "@/components/site/WindowLight";
import type { Metadata } from "next";
import { getScenarioCards } from "@/lib/scenarios/cards";
import { ScenarioList } from "@/components/site/ScenarioList";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Senaryolar",
  description:
    "Lojistik, eğitim, e-ticaret ve sağlık sektörlerinden iş analisti senaryoları. Birini seç, seviyeni belirle, güne başla.",
};

export default async function SimulasyonPage() {
  const items = await getScenarioCards();
  return (
    <div className="site-page">
      <WindowLight className="is-page" />
      <div className="site-wrap">
        <h1 className="site-h1">Senaryolar</h1>
        <p className="site-lead">
          Her biri ayrı bir şirket, ayrı bir ekip ve kendi raporları. Sıra önemli değil, seni en çok
          meraklandıran soruyla başla.
        </p>
        <ScenarioList items={items} level="h2" />
      </div>
    </div>
  );
}

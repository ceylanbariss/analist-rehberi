import { WindowLight } from "@/components/site/WindowLight";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenarioView } from "@/lib/scenarios/cards";
import { LEVEL_INFO, sectorName } from "@/lib/scenarios/levels";
import { Exhibit, exhibitFor } from "@/components/site/Exhibit";
import { initialsOf } from "@/components/site/People";

type Props = { params: { scenarioId: string } };
const siteUrl = "https://analistrehberi.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getScenarioView(params.scenarioId);
  if (!s) return { title: "Senaryo bulunamadı" };
  return { title: s.title, description: s.description };
}

export default async function ScenarioPage({ params }: Props) {
  const s = await getScenarioView(params.scenarioId);
  if (!s) return notFound();
  const e = exhibitFor(s.slug);
  const url = `${siteUrl}/simulasyon/${s.slug}/seviye`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Anasayfa", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Senaryolar", item: `${siteUrl}/simulasyon` },
          { "@type": "ListItem", position: 3, name: s.title, item: url },
        ],
      },
      {
        "@type": "Course",
        name: s.title,
        description: s.description,
        provider: { "@type": "Organization", name: "Analist Rehberi", url: siteUrl },
        url,
        inLanguage: "tr",
        courseMode: "online",
        teaches: "İş analizi, paydaş yönetimi, gereksinim analizi",
      },
    ],
  };

  return (
    <div className="site-page">
      <WindowLight className="is-page" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="site-wrap">
        <Link href="/simulasyon" className="site-back">
          Tüm senaryolar
        </Link>
        <div className="brief-top">
          <div>
            <p className="case-sector">{sectorName(s.sector)}</p>
            <h1 className="site-h1">{s.title}</h1>
            <p className="site-lead">{s.description}</p>
          </div>
          {e && <Exhibit slug={s.slug} />}
        </div>

        <h2 className="site-h2 mt-16">Hangi seviyede gireceksin?</h2>
        <ul className="level-pick">
          {LEVEL_INFO.map((l) => (
            <li key={l.id}>
              <Link href={`/simulasyon/${s.slug}/${l.id}`}>
                <h3>{l.label}</h3>
                <p>{l.task}</p>
                <dl>
                  <div>
                    <dt>Süre</dt>
                    <dd>{s.minutes[l.key]} dakika</dd>
                  </div>
                  <div>
                    <dt>Coach</dt>
                    <dd>{l.coach}</dd>
                  </div>
                  {s.levels[l.key].documents.length > 0 && (
                    <div>
                      <dt>Belge</dt>
                      <dd>{s.levels[l.key].documents.length} adet</dd>
                    </div>
                  )}
                </dl>
                <span className="site-btn">{l.label} olarak gir</span>
              </Link>
            </li>
          ))}
        </ul>

        {s.people.length > 0 && (
          <>
            <h2 className="site-h2 mt-16">Birlikte çalışacağın kişiler</h2>
            <ul className="crew">
              {s.people.map((p) => (
                <li key={p.name}>
                  <span style={{ background: p.color }} aria-hidden>
                    {initialsOf(p.name)}
                  </span>
                  <div>
                    <b>{p.name}</b>
                    <p>{p.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

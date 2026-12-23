import { WindowLight } from "@/components/site/WindowLight";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenarioView } from "@/lib/scenarios/cards";
import { levelInfo } from "@/lib/scenarios/levels";
import { initialsOf } from "@/components/site/People";

type Props = { params: { scenarioId: string; levelId: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const level = levelInfo(params.levelId);
  const s = level && (await getScenarioView(params.scenarioId));
  if (!s || !level) return { title: "Senaryo bulunamadı" };
  return {
    title: `${s.title}, ${level.label}`,
    description: `${s.title} senaryosuna ${level.label} seviyesinde başla. ${level.task}`,
  };
}

export default async function BriefingPage({ params }: Props) {
  const level = levelInfo(params.levelId);
  if (!level) return notFound();
  const s = await getScenarioView(params.scenarioId);
  if (!s) return notFound();
  const b = s.levels[level.key];

  return (
    <div className="site-page">
      <WindowLight className="is-page" />
      <div className="site-wrap briefing">
        <div className="briefing-main">
          <Link href={`/simulasyon/${s.slug}/seviye`} className="site-back">
            Seviyeyi değiştir
          </Link>
          <h1 className="site-h1">{s.title}</h1>
          <p className="site-lead">{b.brief}</p>
          {b.objectives.length > 0 && (
            <>
              <h2>Bugün senden beklenen</h2>
              <ul className="briefing-goals">
                {b.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </>
          )}
          {b.documents.length > 0 && (
            <>
              <h2>Gün içinde eline geçecek belgeler</h2>
              <ul className="briefing-docs">
                {b.documents.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="briefing-card">
          <p className="briefing-time">{b.start}</p>
          <p>
            Günün başlıyor. Teslim saatin <b>{b.deadline}</b>, gerçek zamanda yaklaşık{" "}
            <b>{b.minutes} dakika</b>.
          </p>
          <dl>
            <div>
              <dt>Seviye</dt>
              <dd>{level.label}</dd>
            </div>
            <div>
              <dt>Teslim</dt>
              <dd>{level.task}</dd>
            </div>
            <div>
              <dt>Coach</dt>
              <dd>{level.coach}</dd>
            </div>
          </dl>
          <ul className="crew crew-small">
            {s.people.slice(0, 5).map((p) => (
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
          <Link href={`/simulasyon/${s.slug}/${level.id}/calis`} className="site-btn w-full">
            Güne başla
          </Link>
        </aside>
      </div>
    </div>
  );
}

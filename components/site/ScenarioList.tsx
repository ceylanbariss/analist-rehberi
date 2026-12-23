import Link from "next/link";
import type { ScenarioCard } from "@/lib/scenarios/cards";
import { sectorName } from "@/lib/scenarios/levels";
import { Exhibit, exhibitFor } from "./Exhibit";
import { PeopleRow } from "./People";

export function ScenarioList({
  items,
  level = "h3",
}: {
  items: ScenarioCard[];
  level?: "h2" | "h3";
}) {
  const H = level;
  return (
    <ul className="cases">
      {items.map((s) => {
        const e = exhibitFor(s.slug);
        return (
          <li key={s.slug}>
            <Link href={`/simulasyon/${s.slug}/seviye`} className="case">
              <div>
                <p className="case-sector">{sectorName(s.sector)}</p>
                <H>{e?.question ?? s.title}</H>
                <p className="case-title">{s.title}</p>
                <p className="case-desc">{s.description}</p>
                <div className="case-meta">
                  <PeopleRow people={s.people} />
                  {s.documentCount > 0 && <span>{s.documentCount} belge</span>}
                  <span>
                    {s.minutes.stajyer} ile {s.minutes.senior} dakika arası
                  </span>
                </div>
              </div>
              {e ? <Exhibit slug={s.slug} /> : <span />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

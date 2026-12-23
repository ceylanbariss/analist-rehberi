import { LEVEL_INFO } from "@/lib/scenarios/levels";

const ROWS = [
  ["Kimin için", "who"],
  ["Ne teslim edersin", "task"],
  ["Coach hakkı", "coach"],
  ["Baskı anı", "pressure"],
] as const;

export function LevelTable() {
  return (
    <div className="levels">
      {LEVEL_INFO.map((l) => (
        <section key={l.id}>
          <h3>{l.label}</h3>
          <dl>
            {ROWS.map(([label, key]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{l[key]}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

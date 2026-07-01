"use client";

import { useState } from "react";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import { ScenarioDrawer } from "./ScenarioDrawer";

// Gradient backgrounds per sector
const SECTOR_GRADIENTS: Record<string, string> = {
  FİNTECH:
    "radial-gradient(ellipse at 40% 30%, rgba(141,171,148,.45) 0%, transparent 60%), linear-gradient(135deg, #1F2D24 0%, #3D5B44 70%, #4A6B52 100%)",
  "E-TİCARET":
    "radial-gradient(ellipse at 60% 40%, rgba(127,195,172,.45) 0%, transparent 60%), linear-gradient(135deg, #0F2A22 0%, #1A3D2B 70%, #2E5D4B 100%)",
  SAĞLIK:
    "radial-gradient(ellipse at 50% 50%, rgba(107,138,170,.4) 0%, transparent 60%), linear-gradient(135deg, #162028 0%, #2A3D50 70%, #4A5560 100%)",
  ÜRETİM:
    "radial-gradient(ellipse at 30% 60%, rgba(122,155,130,.5) 0%, transparent 60%), linear-gradient(135deg, #2F4636 0%, #4A6B52 70%, #7A9B82 100%)",
  LOJİSTİK:
    "radial-gradient(ellipse at 70% 40%, rgba(127,195,172,.35) 0%, transparent 60%), linear-gradient(135deg, #1F2D24 0%, #3D4836 70%, #6B7338 100%)",
  EĞİTİM:
    "radial-gradient(ellipse at 50% 40%, rgba(107,138,170,.45) 0%, transparent 60%), linear-gradient(135deg, #1a2030 0%, #2D5564 70%, #5A8590 100%)",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  kolay: "Başlangıç",
  orta: "Orta Baskı",
  zor: "Yüksek Baskı",
};

const DIFFICULTY_DOT_COLORS: Record<string, string> = {
  kolay: "#7A9B82",
  orta: "#D4A04A",
  zor: "#8dab94",
};

interface Props {
  scenarios: PublishedScenario[];
}

export function ScenarioListClient({ scenarios }: Props) {
  const [openScenario, setOpenScenario] = useState<PublishedScenario | null>(null);

  function formatDuration(s: PublishedScenario) {
    const { stajyer, senior } = s.estimatedDuration;
    return stajyer === senior ? `${stajyer} dk` : `${stajyer}–${senior} dk`;
  }

  return (
    <>
      {/* Scenario rows */}
      <main
        className="simulasyon-list"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1320,
          margin: "0 auto",
          padding: "0 48px",
        }}
      >
        {scenarios.map((scenario, index) => {
          const bg = SECTOR_GRADIENTS[scenario.sector] ?? SECTOR_GRADIENTS["FİNTECH"];
          const duration = formatDuration(scenario);
          const diff = DIFFICULTY_LABELS[scenario.difficulty] ?? "Orta Baskı";
          const dotColor = DIFFICULTY_DOT_COLORS[scenario.difficulty] ?? "#D4A04A";

          return (
            <div
              key={scenario.id}
              className="ed-scn"
              onClick={() => setOpenScenario(scenario)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setOpenScenario(scenario)}
              style={{ textDecoration: "none" }}
            >
              <div className="ed-scn-num">{String(index + 1).padStart(2, "0")}</div>

              <div className="ed-scn-body">
                <div className="ed-scn-cat">{scenario.sector}</div>
                <h2 className="ed-scn-title">{scenario.title}</h2>
                {scenario.description && <p className="ed-scn-desc">{scenario.description}</p>}
                <div className="ed-scn-meta">
                  <span>{duration}</span>
                  <span>{scenario.npcs?.length || 3} paydaş</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        background: dotColor,
                        flexShrink: 0,
                      }}
                    />
                    {diff}
                  </span>
                </div>
                <div className="ed-scn-arrow">
                  Senaryoyu Aç <span className="scn-arrow-line" /> →
                </div>
              </div>

              {/* Scenario visual */}
              <div
                className="ed-scn-image"
                style={
                  scenario.thumbnailUrl
                    ? {
                        backgroundImage: `url(${scenario.thumbnailUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : { background: bg }
                }
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, transparent 0%, rgba(14,19,17,.5) 100%)",
                  }}
                />
                {!scenario.thumbnailUrl && (
                  <span
                    style={{
                      position: "absolute",
                      bottom: 12,
                      left: 12,
                      fontFamily: "monospace",
                      fontSize: 9,
                      color: "rgba(255,255,255,.4)",
                      letterSpacing: ".06em",
                      zIndex: 1,
                    }}
                  >
                    [ {scenario.sector.toLowerCase()} placeholder ]
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </main>

      {/* Drawer */}
      <ScenarioDrawer scenario={openScenario} onClose={() => setOpenScenario(null)} />
    </>
  );
}

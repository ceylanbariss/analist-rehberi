"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PublishedScenario } from "@/lib/scenarios/firestore";

// ── Types ──────────────────────────────────────────────────────────────────

type LevelId = "stajyer" | "mid-level" | "senior";

const LEVELS: Array<{
  id: LevelId;
  key: "stajyer" | "mid" | "senior";
  num: string;
  name: string;
  desc: string;
  time: string;
  recommended?: boolean;
}> = [
  {
    id: "stajyer",
    key: "stajyer",
    num: "01",
    name: "Stajyer",
    desc: "Rehberli deneyim, çoktan seçmeli kararlar, anlık ipuçları.",
    time: "~25 dk",
  },
  {
    id: "mid-level",
    key: "mid",
    num: "02",
    name: "Mid-Level",
    desc: "Açık uçlu görevler, gerçek yazma alanı, aktif zaman baskısı.",
    time: "~45 dk",
    recommended: true,
  },
  {
    id: "senior",
    key: "senior",
    num: "03",
    name: "Senior",
    desc: "Pressure event'ler, çelişen beklentiler, eksik bilgi ortamı.",
    time: "~60 dk",
  },
];

// ── Drawer ─────────────────────────────────────────────────────────────────

interface Props {
  scenario: PublishedScenario | null;
  onClose: () => void;
}

export function ScenarioDrawer({ scenario, onClose }: Props) {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<LevelId | null>(null);
  const [visible, setVisible] = useState(false);

  // Animate in when scenario changes
  useEffect(() => {
    if (scenario) {
      setSelectedLevel(null);
      // next tick — trigger transition
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [scenario]);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function handleClose() {
    setVisible(false);
    setTimeout(onClose, 400);
  }

  function handleStart() {
    if (!scenario || !selectedLevel) return;
    router.push(`/simulasyon/${scenario.slug}/${selectedLevel}`);
  }

  if (!scenario) return null;

  const duration = scenario.estimatedDuration
    ? `${scenario.estimatedDuration.stajyer}–${scenario.estimatedDuration.senior} dk`
    : "20–60 dk";
  const npcCount = scenario.npcs?.length || 3;
  const eyebrow = scenario.company?.name
    ? `${scenario.sector} · ${scenario.company.name}`
    : scenario.sector;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(11,15,13,.75)",
          backdropFilter: "blur(8px)",
          zIndex: 200,
          opacity: visible ? 1 : 0,
          transition: "opacity .4s cubic-bezier(0.32,0.72,0,1)",
          pointerEvents: visible ? "auto" : "none",
        }}
      />

      {/* Drawer panel */}
      <aside
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "min(620px, 92vw)",
          background: "#FAF8F3",
          color: "#1A1A1A",
          zIndex: 201,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          transform: visible ? "translateX(0)" : "translateX(100%)",
          transition: "transform .45s cubic-bezier(0.32,0.72,0,1)",
        }}
        aria-modal="true"
        role="dialog"
      >
        {/* Header */}
        <div
          style={{
            padding: "32px 48px 24px",
            borderBottom: "1px solid rgba(26,26,26,.1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 24,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: ".24em",
                textTransform: "uppercase",
                color: "#4A6B52",
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ width: 24, height: 1, background: "currentColor" }} />
              {eyebrow}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: 28,
                fontWeight: 600,
                letterSpacing: "-.02em",
                lineHeight: 1.05,
                color: "#1A1A1A",
              }}
              dangerouslySetInnerHTML={{ __html: scenario.title.replace(/\n/g, "<br>") }}
            />
          </div>
          <button
            onClick={handleClose}
            aria-label="Kapat"
            style={{
              width: 40,
              height: 40,
              background: "transparent",
              border: "1px solid rgba(26,26,26,.15)",
              color: "rgba(26,26,26,.55)",
              fontSize: 22,
              lineHeight: 1,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all .15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "#1A1A1A";
              (e.currentTarget as HTMLButtonElement).style.color = "#FAF8F3";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#1A1A1A";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "rgba(26,26,26,.55)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(26,26,26,.15)";
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "32px 48px" }}>
          {/* Meta grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 32,
              paddingBottom: 32,
              marginBottom: 32,
              borderBottom: "1px solid rgba(26,26,26,.1)",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: ".2em",
                  textTransform: "uppercase",
                  color: "rgba(26,26,26,.45)",
                  marginBottom: 8,
                }}
              >
                Süre
              </div>
              <div
                style={{
                  fontFamily: "var(--font-fraunces), serif",
                  fontSize: 24,
                  fontWeight: 600,
                  letterSpacing: "-.02em",
                }}
              >
                {duration}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: ".2em",
                  textTransform: "uppercase",
                  color: "rgba(26,26,26,.45)",
                  marginBottom: 8,
                }}
              >
                Paydaş
              </div>
              <div
                style={{
                  fontFamily: "var(--font-fraunces), serif",
                  fontSize: 24,
                  fontWeight: 600,
                  letterSpacing: "-.02em",
                }}
              >
                {npcCount} paydaş
              </div>
            </div>
          </div>

          {/* Section header */}
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: ".24em",
              textTransform: "uppercase",
              color: "#4A6B52",
              marginBottom: 24,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span style={{ width: 24, height: 1, background: "currentColor" }} />
            Zorluk Seviyesi
          </div>

          {/* Level list */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {LEVELS.map((lv) => {
              const isActive = selectedLevel === lv.id;
              const dur = scenario.estimatedDuration
                ? `~${scenario.estimatedDuration[lv.key]} dk`
                : lv.time;

              return (
                <div
                  key={lv.id}
                  onClick={() => setSelectedLevel(lv.id)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "48px 1fr auto",
                    gap: 20,
                    alignItems: "center",
                    padding: "24px 0",
                    paddingLeft: isActive ? 16 : 0,
                    borderBottom: "1px solid rgba(26,26,26,.08)",
                    cursor: "pointer",
                    position: "relative",
                    background: isActive
                      ? "linear-gradient(90deg, rgba(127,195,172,.08), transparent)"
                      : "transparent",
                    transition: "padding-left .25s cubic-bezier(0.32,0.72,0,1)",
                  }}
                >
                  {/* Terracotta left border when active */}
                  {isActive && (
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: "20%",
                        bottom: "20%",
                        width: 2,
                        background: "#4A6B52",
                      }}
                    />
                  )}

                  {/* Number */}
                  <div
                    style={{
                      fontFamily: "var(--font-fraunces), serif",
                      fontSize: 32,
                      fontWeight: 600,
                      letterSpacing: "-.03em",
                      color: isActive ? "#4A6B52" : "rgba(26,26,26,.25)",
                      lineHeight: 1,
                      transition: "color .2s",
                    }}
                  >
                    {lv.num}
                  </div>

                  {/* Name + desc */}
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-fraunces), serif",
                        fontSize: 18,
                        fontWeight: 600,
                        letterSpacing: "-.015em",
                        color: "#1A1A1A",
                        marginBottom: 4,
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      {lv.name}
                      {lv.recommended && (
                        <span
                          style={{
                            fontSize: 9,
                            fontWeight: 700,
                            letterSpacing: ".18em",
                            textTransform: "uppercase",
                            background: "#4A6B52",
                            color: "#FAF8F3",
                            padding: "3px 8px",
                            fontFamily: "var(--font-inter), sans-serif",
                          }}
                        >
                          Önerilen
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: "rgba(26,26,26,.55)", lineHeight: 1.55 }}>
                      {lv.desc}
                    </div>
                  </div>

                  {/* Time */}
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: 11,
                      color: "rgba(26,26,26,.4)",
                      letterSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {dur}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "24px 48px 32px",
            borderTop: "1px solid rgba(26,26,26,.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ fontSize: 12, color: "rgba(26,26,26,.55)", lineHeight: 1.6 }}>
            {selectedLevel ? (
              <>
                <strong style={{ color: "#1A1A1A" }}>
                  {LEVELS.find((l) => l.id === selectedLevel)?.name}
                </strong>{" "}
                seçildi — başlamaya hazırsın.
              </>
            ) : (
              <>
                Bir <strong style={{ color: "#1A1A1A" }}>seviye</strong> seç.
              </>
            )}
          </div>

          <button
            onClick={handleStart}
            disabled={!selectedLevel}
            style={{
              padding: "18px 24px",
              background: selectedLevel ? "#1A1A1A" : "transparent",
              color: selectedLevel ? "#FAF8F3" : "rgba(26,26,26,.3)",
              border: selectedLevel ? "none" : "1px solid rgba(26,26,26,.15)",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: ".18em",
              textTransform: "uppercase",
              cursor: selectedLevel ? "pointer" : "not-allowed",
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              transition: "gap .2s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => {
              if (selectedLevel) (e.currentTarget as HTMLButtonElement).style.gap = "18px";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.gap = "12px";
            }}
          >
            Güne Başla →
          </button>
        </div>
      </aside>
    </>
  );
}

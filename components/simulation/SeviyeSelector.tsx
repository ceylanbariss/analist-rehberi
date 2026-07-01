"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PublishedScenario } from "@/lib/scenarios/firestore";

type LevelKey = "stajyer" | "mid" | "senior";

const LEVELS: Array<{
  id: string;
  key: LevelKey;
  badge: string;
  title: string;
  desc: string;
  recommended?: boolean;
  color: string;
  bg: string;
  bdc: string;
}> = [
  {
    id: "stajyer",
    key: "stajyer",
    badge: "01 · Stajyer",
    title: "Rehberli Deneyim",
    desc: "Adım adım yönlendirme, çoktan seçmeli kararlar, anlık ipuçları.",
    color: "#7A9B82",
    bg: "rgba(74,107,82,.1)",
    bdc: "rgba(74,107,82,.2)",
  },
  {
    id: "mid-level",
    key: "mid",
    badge: "02 · Mid-Level",
    title: "Serbest Bırakılmış",
    desc: "Açık uçlu görevler, gerçek yazma alanı, aktif zaman baskısı.",
    recommended: true,
    color: "#8dab94",
    bg: "rgba(127,195,172,.1)",
    bdc: "rgba(127,195,172,.2)",
  },
  {
    id: "senior",
    key: "senior",
    badge: "03 · Senior",
    title: "Tam Simülasyon",
    desc: "Pressure event'ler, çelişen beklentiler, eksik bilgi ortamı.",
    color: "#A0A0EE",
    bg: "rgba(136,136,238,.08)",
    bdc: "rgba(136,136,238,.15)",
  },
];

export function SeviyeSelector({
  scenario,
  scenarioId,
}: {
  scenario: PublishedScenario;
  scenarioId: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string>("mid-level");
  const selectedLevel = LEVELS.find((l) => l.id === selected);

  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        minHeight: "100vh",
        paddingTop: 80,
        paddingBottom: 120,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        className="seviye-content"
        style={{ maxWidth: 1320, margin: "0 auto", padding: "0 48px", width: "100%", flex: 1 }}
      >
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: "monospace",
            fontSize: 11,
            color: "rgba(242,238,230,.45)",
            letterSpacing: ".06em",
            marginBottom: 56,
          }}
        >
          <Link href="/simulasyon" style={{ color: "inherit", textDecoration: "none" }}>
            Senaryolar
          </Link>
          <span style={{ color: "rgba(242,238,230,.2)" }}>/</span>
          <Link href="/simulasyon" style={{ color: "inherit", textDecoration: "none" }}>
            {scenario.sector}
          </Link>
          <span style={{ color: "rgba(242,238,230,.2)" }}>/</span>
          <span style={{ color: "#FAF8F3" }}>Seviye Seç</span>
        </div>

        {/* Two-column layout */}
        <div
          className="seviye-two-col"
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "start" }}
        >
          {/* LEFT */}
          <div>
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
              <span style={{ width: 32, height: 1, background: "currentColor" }} />
              Zorluk Seviyesi
            </div>

            <h1
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: "clamp(40px, 5vw, 72px)",
                lineHeight: 0.95,
                letterSpacing: "-.035em",
                fontWeight: 600,
                color: "#FAF8F3",
                marginBottom: 32,
              }}
            >
              Seviyeni seç,
              <br />
              <em style={{ fontStyle: "italic", color: "#8dab94" }}>güne başla.</em>
            </h1>

            {/* Scenario card */}
            <div
              style={{
                background: "rgba(255,255,255,.04)",
                border: "1px solid rgba(242,238,230,.1)",
                padding: "24px 28px",
                marginBottom: 40,
                display: "flex",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 4,
                  background: scenario.thumbnailColor
                    ? `linear-gradient(135deg, ${scenario.thumbnailColor}bb, ${scenario.thumbnailColor})`
                    : "#4A6B52",
                  flexShrink: 0,
                }}
              />
              <div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: ".18em",
                    textTransform: "uppercase",
                    color: "#4A6B52",
                    marginBottom: 6,
                  }}
                >
                  Seçilen Senaryo
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-fraunces), serif",
                    fontSize: 20,
                    fontWeight: 600,
                    color: "#FAF8F3",
                    letterSpacing: "-.015em",
                  }}
                >
                  {scenario.title}
                </div>
                <div style={{ fontSize: 12, color: "rgba(242,238,230,.45)", marginTop: 2 }}>
                  {scenario.sector}
                </div>
              </div>
            </div>

            <p
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                color: "rgba(242,238,230,.5)",
                maxWidth: 420,
              }}
            >
              Her seviye aynı senaryoyu farklı bağımsızlık düzeyinde sunar. Stajyer rehberlidir,
              Senior&apos;da her karar tamamen sana ait.
            </p>
          </div>

          {/* RIGHT — level list */}
          <div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {LEVELS.map((level, i) => {
                const isSelected = selected === level.id;
                const dur = `~${scenario.estimatedDuration[level.key]} dk`;

                return (
                  <button
                    key={level.id}
                    onClick={() => setSelected(level.id)}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "56px 1fr auto",
                      gap: 20,
                      alignItems: "center",
                      padding: "24px 0",
                      borderTop: "1px solid rgba(242,238,230,.08)",
                      borderBottom:
                        i === LEVELS.length - 1 ? "1px solid rgba(242,238,230,.08)" : "none",
                      background: isSelected
                        ? `linear-gradient(90deg, ${level.bg}, transparent)`
                        : "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                      position: "relative",
                      transition: "padding-left .25s",
                      paddingLeft: isSelected ? 16 : 0,
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          top: "20%",
                          bottom: "20%",
                          width: 2,
                          background: level.color,
                        }}
                      />
                    )}

                    <div
                      style={{
                        fontFamily: "var(--font-fraunces), serif",
                        fontSize: 32,
                        fontWeight: 600,
                        letterSpacing: "-.03em",
                        color: isSelected ? level.color : "rgba(242,238,230,.25)",
                        lineHeight: 1,
                        transition: "color .2s",
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>

                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          fontFamily: "var(--font-fraunces), serif",
                          fontSize: 18,
                          fontWeight: 600,
                          letterSpacing: "-.015em",
                          color: "#FAF8F3",
                          marginBottom: 4,
                        }}
                      >
                        {level.title}
                        {level.recommended && (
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
                      <div style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(242,238,230,.5)" }}>
                        {level.desc}
                      </div>
                    </div>

                    <div
                      style={{
                        fontFamily: "monospace",
                        fontSize: 11,
                        color: "rgba(242,238,230,.4)",
                        letterSpacing: ".06em",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {dur}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Fixed bottom bar */}
      <div
        className="seviye-bottom-bar"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          background: "rgba(10,15,12,.95)",
          borderTop: "1px solid rgba(242,238,230,.08)",
          padding: "20px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backdropFilter: "blur(12px)",
        }}
      >
        <div style={{ fontSize: 13, color: "rgba(242,238,230,.45)" }}>
          Seçilen:{" "}
          <strong style={{ color: selectedLevel?.color ?? "#FAF8F3" }}>
            {selectedLevel?.title}
          </strong>
          {selectedLevel?.recommended && (
            <span style={{ marginLeft: 8, fontSize: 11, color: "#4A6B52" }}>· Önerilen</span>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link
            href="/simulasyon"
            style={{
              height: 48,
              padding: "0 20px",
              display: "inline-flex",
              alignItems: "center",
              background: "transparent",
              border: "1px solid rgba(242,238,230,.14)",
              color: "rgba(242,238,230,.45)",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: ".12em",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
          >
            Senaryoyu Değiştir
          </Link>

          <button
            onClick={() => router.push(`/simulasyon/${scenarioId}/${selected}`)}
            style={{
              height: 48,
              padding: "0 32px",
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              background: "#4A6B52",
              border: "none",
              color: "#FAF8F3",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: ".18em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Güne Başla →
          </button>
        </div>
      </div>
    </div>
  );
}

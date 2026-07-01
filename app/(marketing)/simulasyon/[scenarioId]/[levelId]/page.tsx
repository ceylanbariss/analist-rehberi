import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedScenarioBySlug } from "@/lib/scenarios/firestore";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import type { ScenarioNPC } from "@/types/admin";
import { getScenario } from "@/lib/scenarios";
import { allNPCs } from "@/lib/npcs";

// ── Types & config ────────────────────────────────────────────────────────

type LevelKey = "stajyer" | "mid" | "senior";

const LEVEL_CONFIG: Record<
  string,
  {
    key: LevelKey;
    label: string;
    badge: string;
    desc: string;
    color: string;
    bg: string;
    bdc: string;
  }
> = {
  stajyer: {
    key: "stajyer",
    label: "Stajyer",
    badge: "★ Stajyer",
    desc: "Rehberli deneyim, çoktan seçmeli kararlar",
    color: "#7A9B82",
    bg: "rgba(74,107,82,.12)",
    bdc: "rgba(74,107,82,.22)",
  },
  "mid-level": {
    key: "mid",
    label: "Mid-Level",
    badge: "●● Mid-Level",
    desc: "Açık uçlu görevler, zaman baskısı aktif",
    color: "#8dab94",
    bg: "rgba(127,195,172,.12)",
    bdc: "rgba(127,195,172,.22)",
  },
  senior: {
    key: "senior",
    label: "Senior",
    badge: "◆◆◆ Senior",
    desc: "Tam simülasyon, pressure event'ler aktif",
    color: "#A0A0EE",
    bg: "rgba(136,136,238,.1)",
    bdc: "rgba(136,136,238,.18)",
  },
};

const SECTOR_COLORS: Record<string, string> = {
  FİNTECH: "linear-gradient(135deg,#3D5B44,#4A6B52)",
  "E-TİCARET": "linear-gradient(135deg,#3d5b44,#4A6B52)",
  SAĞLIK: "linear-gradient(135deg,#3A5A7A,#6B8AAA)",
  ÜRETİM: "linear-gradient(135deg,#3D5B44,#4A6B52)",
  LOJİSTİK: "linear-gradient(135deg,#4A5520,#7A9B52)",
  EĞİTİM: "linear-gradient(135deg,#2D5564,#5A8590)",
};

// ── Helpers ───────────────────────────────────────────────────────────────

function buildStaticScenario(staticS: ReturnType<typeof getScenario>): PublishedScenario {
  if (!staticS) throw new Error("not found");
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
    company: { name: staticS.company, size: "", description: "" },
    npcs: staticS.npcIds
      .map((id) => {
        const n = allNPCs[id];
        if (!n) return null;
        return {
          id: n.id,
          name: n.name,
          role: n.role,
          personality: n.personality,
          tone: n.tone,
          typicalPhrases: n.typical_phrases,
          systemPrompt: n.system_prompt,
          avatar: { initials: n.name.slice(0, 2).toUpperCase(), color: "#32533B" },
        } as ScenarioNPC;
      })
      .filter(Boolean) as ScenarioNPC[],
    levels: {
      stajyer: {
        briefing: staticS.brief,
        objective: staticS.objectives.join("\n"),
        blocks: [],
        deliverable: { type: "long_text", title: staticS.deliverables[0] ?? "", description: "" },
        pressureEvent: {
          triggerAt: 50,
          title: "",
          description: "",
          npcId: "",
          timeLimit: 0,
          options: [],
        },
      },
      mid: {
        briefing: staticS.brief,
        objective: staticS.objectives.join("\n"),
        blocks: [],
        deliverable: { type: "long_text", title: staticS.deliverables[0] ?? "", description: "" },
        pressureEvent: {
          triggerAt: 50,
          title: "",
          description: "",
          npcId: "",
          timeLimit: 0,
          options: [],
        },
      },
      senior: {
        briefing: staticS.brief,
        objective: staticS.objectives.join("\n"),
        blocks: [],
        deliverable: { type: "long_text", title: staticS.deliverables[0] ?? "", description: "" },
        pressureEvent: {
          triggerAt: 50,
          title: "",
          description: "",
          npcId: "",
          timeLimit: 0,
          options: [],
        },
      },
    },
    aiConfig: { evaluationPrompt: "", evaluationCriteria: [] },
    status: "published",
    version: 1,
    createdAtMs: 0,
    difficulty: "orta",
  } as unknown as PublishedScenario;
}

// ── Metadata ─────────────────────────────────────────────────────────────

const LEVEL_LABELS: Record<string, string> = {
  stajyer: "Stajyer",
  "mid-level": "Mid-Level",
  senior: "Senior",
};

export async function generateMetadata({
  params,
}: {
  params: { scenarioId: string; levelId: string };
}): Promise<Metadata> {
  const levelLabel = LEVEL_LABELS[params.levelId];
  if (!levelLabel) return { title: "Simülasyon Girişi" };

  let scenarioTitle: string | null = null;
  try {
    const scenario = await getPublishedScenarioBySlug(params.scenarioId);
    if (scenario) {
      scenarioTitle = scenario.title;
    } else {
      const staticS = getScenario(params.scenarioId);
      if (staticS) scenarioTitle = staticS.title;
    }
  } catch {
    // fallback below
  }

  if (!scenarioTitle) return { title: `${levelLabel} Simülasyonu` };

  return {
    title: `${scenarioTitle} — ${levelLabel}`,
    description: `${scenarioTitle} senaryosunda ${levelLabel} seviyesinde iş analisti simülasyonuna başla. Paydaşları yönet, kriz altında karar ver.`,
    openGraph: {
      type: "website",
      locale: "tr_TR",
      title: `${scenarioTitle} — ${levelLabel} | Analist Rehberi`,
      description: `${scenarioTitle} senaryosunda ${levelLabel} seviyesinde iş analisti simülasyonu.`,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "Analist Rehberi - İş Analisti Simülasyon Platformu",
        },
      ],
    },
  };
}

// ── Page ─────────────────────────────────────────────────────────────────

export default async function GirisPage({
  params,
}: {
  params: { scenarioId: string; levelId: string };
}) {
  const { scenarioId, levelId } = params;
  const levelConf = LEVEL_CONFIG[levelId];
  if (!levelConf) return notFound();

  let scenario = await getPublishedScenarioBySlug(scenarioId);
  if (!scenario) {
    const staticS = getScenario(scenarioId);
    if (!staticS) return notFound();
    scenario = buildStaticScenario(staticS);
  }

  const levelKey = levelConf.key;
  const levelContent = scenario.levels?.[levelKey];
  const duration = scenario.estimatedDuration[levelKey];
  const brief = levelContent?.briefing?.trim() || scenario.description || "";
  const npcs: ScenarioNPC[] = (scenario.npcs ?? []).slice(0, 4);
  const objective = levelContent?.objective?.trim() || "";

  const siteUrl = "https://analistrehberi.com";
  const scenarioPageUrl = `${siteUrl}/simulasyon/${scenarioId}/seviye`;
  const levelPageUrl = `${siteUrl}/simulasyon/${scenarioId}/${levelId}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Anasayfa", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Simülasyon", item: `${siteUrl}/simulasyon` },
      { "@type": "ListItem", position: 3, name: scenario.title, item: scenarioPageUrl },
      { "@type": "ListItem", position: 4, name: levelConf.label, item: levelPageUrl },
    ],
  };

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${scenario.title} — ${levelConf.label} Simülasyonu`,
    description:
      scenario.description ||
      `${scenario.sector} sektöründe iş analisti rolünü ${levelConf.label} seviyesinde deneyimle.`,
    provider: {
      "@type": "Organization",
      name: "Analist Rehberi",
      url: siteUrl,
    },
    url: levelPageUrl,
    inLanguage: "tr",
    courseMode: "online",
    educationalLevel: "Professional",
    teaches: "İş Analizi, Paydaş Yönetimi, Gereksinim Analizi",
    timeRequired: `PT${duration}M`,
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
      <div
        className="level-giris-grid"
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          paddingTop: 72 /* space for fixed navbar */,
        }}
      >
        {/* ── LEFT — CINEMATIC VISUAL ─────────────────────────────────────── */}
        <div
          className="level-giris-left"
          style={{
            position: "relative",
            overflow: "hidden",
            background: "transparent",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "56px",
            minHeight: "calc(100vh - 72px)",
          }}
        >
          {/* Atmospheric gradient — semi-transparent so page-bg shows through */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 80% 60% at 30% 40%, rgba(74,107,82,.18) 0%, transparent 65%), radial-gradient(ellipse 60% 80% at 70% 20%, rgba(127,195,172,.1) 0%, transparent 60%), linear-gradient(160deg, rgba(5,10,7,.55) 0%, rgba(10,21,16,.55) 40%, rgba(6,12,8,.55) 100%)",
            }}
          />

          {/* Grid lines */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 60px, rgba(255,255,255,.018) 60px, rgba(255,255,255,.018) 61px), repeating-linear-gradient(90deg, transparent, transparent 60px, rgba(255,255,255,.018) 60px, rgba(255,255,255,.018) 61px)",
            }}
          />

          {/* Scenario badge - top left */}
          <div
            style={{
              position: "absolute",
              top: 28,
              left: 28,
              zIndex: 3,
              background: "rgba(255,255,255,.06)",
              border: "1px solid rgba(242,237,228,.14)",
              borderRadius: 8,
              padding: "8px 14px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#4A6B52",
                animation: "blink 1.5s infinite",
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "rgba(242,237,228,.8)",
                letterSpacing: ".02em",
              }}
            >
              {scenario.company?.name || scenario.sector}
            </span>
            <span style={{ color: "rgba(242,237,228,.2)" }}>·</span>
            <span
              style={{
                fontSize: 11,
                color: "#8dab94",
                fontFamily: "monospace",
                letterSpacing: ".02em",
              }}
            >
              {levelConf.badge}
            </span>
          </div>

          {/* Floating desk elements */}

          {/* Monitor mockup */}
          <div
            className="level-giris-deco"
            style={{
              position: "absolute",
              top: "12%",
              left: "8%",
              width: "42%",
              background: "rgba(17,24,20,1)",
              border: "1px solid rgba(242,237,228,.14)",
              borderRadius: 10,
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(0,0,0,.6)",
            }}
          >
            <div
              style={{
                height: 28,
                background: "rgba(255,255,255,.04)",
                borderBottom: "1px solid rgba(242,237,228,.08)",
                display: "flex",
                alignItems: "center",
                padding: "0 10px",
                gap: 5,
              }}
            >
              {["#FF5F57", "#FFBD2E", "#28CA41"].map((c) => (
                <span key={c} style={{ width: 7, height: 7, borderRadius: "50%", background: c }} />
              ))}
            </div>
            <div
              style={{
                padding: "12px",
                display: "grid",
                gridTemplateColumns: "60px 1fr",
                gap: 8,
                height: 80,
              }}
            >
              <div
                style={{
                  background: "rgba(255,255,255,.03)",
                  borderRadius: 4,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  padding: "6px 5px",
                }}
              >
                {[false, true, false, false].map((active, i) => (
                  <div
                    key={i}
                    style={{
                      height: 8,
                      background: active ? "rgba(127,195,172,.25)" : "rgba(255,255,255,.06)",
                      borderRadius: 2,
                      borderLeft: active ? "2px solid #4A6B52" : "none",
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5, padding: "4px" }}>
                <div
                  style={{
                    height: 7,
                    width: 50,
                    background: "rgba(127,195,172,.2)",
                    borderRadius: 3,
                  }}
                />
                <div
                  style={{
                    height: 9,
                    width: "80%",
                    background: "rgba(255,255,255,.08)",
                    borderRadius: 3,
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 4 }}>
                  {["90%", "72%", "56%"].map((w, i) => (
                    <div
                      key={i}
                      style={{
                        height: 4,
                        width: w,
                        background: "rgba(255,255,255,.05)",
                        borderRadius: 2,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Notepad */}
          <div
            className="level-giris-deco"
            style={{
              position: "absolute",
              top: "40%",
              right: "6%",
              width: "28%",
              background: "rgba(127,195,172,.06)",
              border: "1px solid rgba(127,195,172,.15)",
              borderRadius: 8,
              padding: "14px",
              boxShadow: "0 8px 24px rgba(0,0,0,.4)",
            }}
          >
            <div
              style={{
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: ".08em",
                textTransform: "uppercase",
                color: "#8dab94",
                marginBottom: 8,
              }}
            >
              Görev Notları
            </div>
            {[100, 100, 60].map((w, i) => (
              <div
                key={i}
                style={{
                  height: 4,
                  width: `${w}%`,
                  background: "rgba(127,195,172,.12)",
                  borderRadius: 2,
                  marginBottom: 5,
                }}
              />
            ))}
          </div>

          {/* Clock */}
          <div
            className="level-giris-deco"
            style={{
              position: "absolute",
              bottom: "30%",
              left: "6%",
              background: "rgba(255,255,255,.04)",
              border: "1px solid rgba(242,237,228,.14)",
              borderRadius: 8,
              padding: "12px 16px",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: 28,
                fontWeight: 700,
                color: "#F2EDE4",
                letterSpacing: "-.02em",
                lineHeight: 1,
              }}
            >
              09:00
            </div>
            <div
              style={{
                fontSize: 9,
                fontFamily: "monospace",
                color: "rgba(242,237,228,.35)",
                marginTop: 3,
              }}
            >
              Pazartesi, Haziran
            </div>
          </div>

          {/* Alert */}
          <div
            className="level-giris-deco"
            style={{
              position: "absolute",
              top: "30%",
              right: "4%",
              width: "32%",
              background: "rgba(127,195,172,.08)",
              border: "1px solid rgba(127,195,172,.2)",
              borderRadius: 8,
              padding: "10px 12px",
            }}
          >
            <div
              style={{
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: ".1em",
                textTransform: "uppercase",
                color: "#4A6B52",
                marginBottom: 5,
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "#4A6B52",
                  flexShrink: 0,
                }}
              />
              YENİ MESAJ
            </div>
            <div style={{ fontSize: 9, color: "#8dab94", lineHeight: "15px" }}>
              Paydaşlar seni bekliyor...
            </div>
          </div>

          {/* Blur + gradient veil — blurs decoratives, creates solid base for text */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "70%",
              backdropFilter: "blur(2px)",
              WebkitBackdropFilter: "blur(2px)",
              background:
                "linear-gradient(to top, rgba(8,13,10,.96) 0%, rgba(8,13,10,.92) 35%, rgba(8,13,10,.55) 65%, transparent 100%)",
              zIndex: 1,
            }}
          />

          {/* Bottom text content */}
          <div style={{ position: "relative", zIndex: 2 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: ".14em",
                textTransform: "uppercase",
                color: "#4A6B52",
                marginBottom: 12,
              }}
            >
              <span style={{ width: 20, height: 1, background: "#4A6B52" }} />
              {scenario.sector} Senaryosu
            </div>
            <h1
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: "clamp(24px, 3vw, 40px)",
                fontWeight: 700,
                letterSpacing: "-.03em",
                color: "#F2EDE4",
                lineHeight: 1.08,
                marginBottom: 10,
              }}
            >
              {scenario.company?.name || scenario.sector} ofisine
              <br />
              hoş geldin.
            </h1>
            <p
              style={{
                fontSize: 14,
                color: "rgba(242,237,228,.8)",
                lineHeight: "22px",
                maxWidth: 360,
              }}
            >
              {objective || "Inbox dolu, saat 09:00, paydaşlar seni bekliyor."}
            </p>
          </div>
        </div>

        {/* ── RIGHT — CONTENT ─────────────────────────────────────────────── */}
        <div
          className="level-giris-right"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "64px 72px",
            background: "rgba(11,17,14,0.82)",
            borderLeft: "1px solid rgba(242,237,228,.08)",
            overflowY: "auto",
            minHeight: "calc(100vh - 72px)",
          }}
        >
          {/* Top nav */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 48,
            }}
          >
            <Link
              href={`/simulasyon/${scenarioId}/seviye`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontSize: 13,
                color: "rgba(242,237,228,.4)",
                textDecoration: "none",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path
                  d="M13 8H3M7 4l-4 4 4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Senaryo Seçimine Dön
            </Link>
            <div
              className="level-giris-brand"
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: 15,
                fontWeight: 700,
                color: "rgba(242,237,228,.4)",
                letterSpacing: "-.02em",
              }}
            >
              Analistin<span style={{ color: "#4A6B52" }}>İşGünü</span>
            </div>
          </div>

          {/* Step label */}
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 10,
              color: "rgba(242,237,228,.35)",
              letterSpacing: ".08em",
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            {scenario.sector} · {levelConf.label.toUpperCase()}
          </div>

          {/* Day/time */}
          <div
            style={{
              fontFamily: "var(--font-fraunces), serif",
              fontSize: "clamp(24px, 3.2vw, 44px)",
              fontWeight: 700,
              letterSpacing: "-.03em",
              color: "#F2EDE4",
              lineHeight: 1.0,
              marginBottom: 8,
            }}
          >
            Pazartesi, 09:00
          </div>

          {/* Italic welcome */}
          <div
            style={{
              fontFamily: "var(--font-fraunces), serif",
              fontSize: "clamp(18px, 2.2vw, 28px)",
              fontWeight: 500,
              fontStyle: "italic",
              color: "#8dab94",
              letterSpacing: "-.02em",
              marginBottom: 28,
            }}
          >
            &ldquo;{scenario.company?.name || scenario.sector} ofisine hoş geldin.&rdquo;
          </div>

          {/* Divider */}
          <div style={{ width: 48, height: 1, background: "#4A6B52", marginBottom: 28 }} />

          {/* Brief */}
          <div style={{ marginBottom: 28 }}>
            <p
              style={{
                fontSize: 15,
                lineHeight: "25px",
                color: "rgba(242,237,228,.6)",
                marginBottom: 12,
              }}
            >
              {brief.slice(0, Math.ceil(brief.length / 2))}
            </p>
            {brief.length > 100 && (
              <p style={{ fontSize: 15, lineHeight: "25px", color: "rgba(242,237,228,.6)" }}>
                {brief.slice(Math.ceil(brief.length / 2))}
              </p>
            )}
          </div>

          {/* NPC grid */}
          {npcs.length > 0 && (
            <div style={{ position: "relative", marginBottom: 28 }}>
              {/* Cinematic brand watermark */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: -8,
                  right: -8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily: "var(--font-fraunces), serif",
                  fontWeight: 700,
                  letterSpacing: "-.04em",
                  lineHeight: 1,
                  pointerEvents: "none",
                  userSelect: "none",
                  overflow: "hidden",
                  zIndex: 0,
                }}
              >
                <div
                  style={{ fontSize: "clamp(44px, 6vw, 76px)", color: "rgba(242,237,228,.055)" }}
                >
                  analist
                </div>
                <div
                  style={{
                    fontSize: "clamp(44px, 6vw, 76px)",
                    color: "rgba(242,237,228,.09)",
                    marginTop: "-0.08em",
                  }}
                >
                  rehberi
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 10,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                {npcs.map((npc) => {
                  const avatarBg =
                    SECTOR_COLORS[scenario.sector] ?? "linear-gradient(135deg,#3D5B44,#4A6B52)";
                  return (
                    <div
                      key={npc.id}
                      style={{
                        background: "rgba(255,255,255,.04)",
                        border: "1px solid rgba(242,237,228,.08)",
                        borderRadius: 10,
                        padding: "12px 14px",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: avatarBg,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#fff",
                          flexShrink: 0,
                        }}
                      >
                        {npc.avatar?.initials || npc.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div
                          style={{ fontSize: 12, fontWeight: 600, color: "#F2EDE4", lineHeight: 1 }}
                        >
                          {npc.name}
                        </div>
                        <div style={{ fontSize: 10, color: "rgba(242,237,228,.4)", marginTop: 2 }}>
                          {npc.role}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Level badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: ".06em",
                textTransform: "uppercase",
                padding: "5px 12px",
                borderRadius: 99,
                border: "1px solid",
                background: levelConf.bg,
                color: levelConf.color,
                borderColor: levelConf.bdc,
              }}
            >
              {levelConf.badge}
            </div>
            <span style={{ fontSize: 13, color: "rgba(242,237,228,.4)" }}>{levelConf.desc}</span>
          </div>

          {/* CTA */}
          <div
            className="level-giris-cta"
            style={{ display: "flex", gap: 12, alignItems: "center" }}
          >
            <Link
              href={`/simulasyon/${scenarioId}/${levelId}/calis`}
              style={{
                height: 52,
                padding: "0 32px",
                borderRadius: 8,
                background: "#4A6B52",
                color: "#fff",
                fontSize: 15,
                fontWeight: 500,
                border: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                textDecoration: "none",
              }}
            >
              Güne Başla
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link
              href={`/simulasyon/${scenarioId}/seviye`}
              style={{
                height: 52,
                padding: "0 20px",
                borderRadius: 8,
                background: "transparent",
                border: "1px solid rgba(242,237,228,.14)",
                color: "rgba(242,237,228,.45)",
                fontSize: 14,
                fontWeight: 500,
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
              }}
            >
              Seviyeyi Değiştir
            </Link>
          </div>

          {/* Duration note */}
          <div
            style={{
              marginTop: 20,
              fontFamily: "monospace",
              fontSize: 11,
              color: "rgba(242,237,228,.25)",
              letterSpacing: ".06em",
            }}
          >
            Tahmini süre: ~{duration} dakika
          </div>
        </div>

        {/* Keyframes for blink animation */}
        <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }
      `}</style>
      </div>
    </>
  );
}

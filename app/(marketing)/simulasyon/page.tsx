export const revalidate = 300;
import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedScenarios, getAllScenarioSlugs } from "@/lib/scenarios/firestore";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import { scenarios as staticScenarios } from "@/lib/scenarios";
import { ScenarioListClient } from "@/components/simulation/ScenarioListClient";

// ── Static → PublishedScenario adapter ────────────────────────────────────
function staticToCard(s: (typeof staticScenarios)[0]): PublishedScenario {
  const colorMatch = s.gradient.match(/from-\[([^\]]+)\]/);
  const color = colorMatch ? colorMatch[1] : "#32533B";
  const rangeMatch = s.duration.match(/(\d+)[–-](\d+)/);
  const singleMatch = s.duration.match(/(\d+)/);
  const min = rangeMatch ? parseInt(rangeMatch[1]) : singleMatch ? parseInt(singleMatch[1]) : 30;
  const max = rangeMatch ? parseInt(rangeMatch[2]) : min;
  const mid = Math.round((min + max) / 2);
  const diffMap: Record<string, "kolay" | "orta" | "zor"> = {
    BAŞLANGIÇ: "kolay",
    "ORTA SEVİYE": "orta",
    ZOR: "zor",
  };
  return {
    id: s.id,
    slug: s.id,
    title: s.title,
    sector: s.sector,
    description: s.description,
    difficulty: diffMap[s.difficulty] ?? "orta",
    thumbnailColor: color,
    thumbnailUrl: s.thumbnailUrl,
    estimatedDuration: { stajyer: min, mid, senior: max },
    company: { name: s.company, size: "", description: "" },
    npcs: [],
    aiConfig: { evaluationPrompt: "", evaluationCriteria: [] },
    status: "published",
    version: 1,
    createdBy: "static",
    createdAtMs: -1,
    levels: undefined as unknown as PublishedScenario["levels"],
  } as PublishedScenario;
}

export const metadata: Metadata = {
  title: "Senaryo Seç",
  description:
    "Fintech, e-ticaret ve sağlık tech senaryolarından birini seç. İş analisti olarak gerçek bir iş gününü yaşa, paydaşlarla çalış, analiz sun.",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Senaryo Seç | Analist Rehberi",
    description: "3 farklı sektör, 3 zorluk seviyesi. İş analisti simülasyonuna hemen başla.",
    url: "https://analistrehberi.com/simulasyon",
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

// ── Page ─────────────────────────────────────────────────────────────────

export default async function SimulasyonPage() {
  let scenarios: PublishedScenario[] = [];
  let fetchError = false;

  try {
    const [fsScenarios, allFsSlugs] = await Promise.all([
      getPublishedScenarios(),
      getAllScenarioSlugs(),
    ]);
    const staticCards = staticScenarios.map(staticToCard);
    // Exclude static scenarios that exist in Firestore with ANY status
    // (published, archived, draft, etc.) — prevents deleted/archived ones from reappearing
    const uniqueStatic = staticCards.filter((s) => !allFsSlugs.has(s.slug ?? s.id));
    scenarios = [...fsScenarios, ...uniqueStatic];
  } catch {
    fetchError = true;
  }

  return (
    <>
      {/* ── PAGE HERO ────────────────────────────────────────────────────── */}
      <section
        className="simulasyon-hero"
        style={{
          position: "relative",
          zIndex: 1,
          padding: "140px 48px 80px",
          maxWidth: 1320,
          margin: "0 auto",
          color: "#FAF8F3",
        }}
      >
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: "monospace",
            fontSize: 11,
            color: "rgba(242,238,230,0.5)",
            letterSpacing: "0.06em",
            marginBottom: 32,
          }}
        >
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
            Anasayfa
          </Link>
          <span style={{ color: "rgba(242,238,230,0.25)" }}>/</span>
          <Link href="/simulasyon" style={{ color: "inherit", textDecoration: "none" }}>
            Simülasyon
          </Link>
          <span style={{ color: "rgba(242,238,230,0.25)" }}>/</span>
          <span style={{ color: "#FAF8F3" }}>Senaryo Seç</span>
        </div>

        <div
          className="simulasyon-hero-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1.5fr 1fr",
            gap: 80,
            alignItems: "end",
          }}
        >
          <h1
            style={{
              fontFamily: "var(--font-fraunces), serif",
              fontSize: "clamp(48px, 7vw, 96px)",
              lineHeight: 0.95,
              letterSpacing: "-0.04em",
              fontWeight: 600,
              color: "#FAF8F3",
            }}
          >
            Hangi <em style={{ fontStyle: "italic", color: "var(--terracotta-300)" }}>senaryoda</em>
            <br />
            <span
              style={{
                color: "transparent",
                WebkitTextStroke: "1.5px rgba(242,238,230,0.8)",
              }}
            >
              kendini
            </span>{" "}
            test edeceksin?
          </h1>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.65,
              color: "rgba(242,238,230,0.65)",
              maxWidth: 360,
              paddingBottom: 16,
            }}
          >
            Gerçek sektörler, gerçek paydaşlar. Birini seç, seviyeni belirle, simülasyona gir.
          </p>
        </div>
      </section>

      {/* ── FILTER BAR ───────────────────────────────────────────────────── */}
      <div
        className="simulasyon-filter"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1320,
          margin: "0 auto",
          padding: "0 48px 32px",
          borderBottom: "1px solid rgba(242,238,230,0.12)",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(242,238,230,.45)",
            marginRight: 8,
          }}
        >
          Filtre
        </span>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: "9px 16px",
            background: "var(--terracotta-300)",
            border: "1px solid var(--terracotta-300)",
            color: "#14181a",
            letterSpacing: ".04em",
          }}
        >
          Tümü{" "}
          <span style={{ fontFamily: "monospace", fontSize: 10, opacity: 0.65 }}>
            {String(scenarios.length).padStart(2, "0")}
          </span>
        </span>
        <div style={{ flex: 1 }} />
        <span
          style={{
            fontFamily: "monospace",
            fontSize: 11,
            color: "rgba(242,238,230,.4)",
            letterSpacing: ".06em",
          }}
        >
          {String(scenarios.length).padStart(2, "0")} senaryo
        </span>
      </div>

      {/* ── SCENARIO LIST — client component (handles drawer) ─────────────── */}
      {fetchError ? (
        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 1320,
            margin: "0 auto",
            padding: "80px 48px",
            textAlign: "center",
            color: "rgba(242,238,230,0.65)",
            fontSize: 15,
          }}
        >
          <p style={{ marginBottom: 16, fontWeight: 600, color: "#FAF8F3" }}>
            Senaryolar yüklenemedi
          </p>
          <p style={{ marginBottom: 24 }}>
            Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin.
          </p>
          <a
            href="/simulasyon"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 24px",
              background: "#FAF8F3",
              color: "#1A1A1A",
              textDecoration: "none",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            Yenile →
          </a>
        </div>
      ) : scenarios.length === 0 ? (
        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 1320,
            margin: "0 auto",
            padding: "80px 48px",
            textAlign: "center",
            color: "rgba(242,238,230,0.65)",
            fontSize: 15,
          }}
        >
          <p style={{ marginBottom: 8, fontWeight: 600, color: "#FAF8F3" }}>
            Henüz yayınlanmış senaryo yok
          </p>
          <p>Yeni senaryolar yakında eklenecek.</p>
        </div>
      ) : (
        <ScenarioListClient scenarios={scenarios} />
      )}

      {/* ── NOTE STRIP ───────────────────────────────────────────────────── */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1320,
          margin: "0 auto",
          padding: "80px 48px 120px",
          textAlign: "center",
          fontSize: 13,
          color: "rgba(242,238,230,0.45)",
        }}
      >
        Yeni senaryolar her hafta güncelleniyor.{" "}
        <a
          href="mailto:merhaba@analistrehberi.com"
          style={{
            color: "var(--terracotta-300)",
            textDecoration: "none",
            borderBottom: "1px solid rgba(159,216,194,0.4)",
          }}
        >
          Önerilerini bizimle paylaş →
        </a>
      </div>

      {/* Page chrome */}
      <div className="page-indicator">
        <span className="now">02</span>
        <span>—</span>
        <span>05</span>
      </div>
    </>
  );
}

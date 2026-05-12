import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getPublishedScenarios } from "@/lib/scenarios/firestore";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import { scenarios as staticScenarios } from "@/lib/scenarios";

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
  title: "Simülasyon",
  description:
    "Fintech, e-ticaret ve sağlık tech senaryolarından birini seç. İş analisti olarak gerçek bir iş gününü yaşa, paydaşlarla çalış, analiz sun.",
  openGraph: {
    title: "Simülasyon | Analist Rehberi",
    description: "3 farklı sektör, 3 zorluk seviyesi. İş analisti simülasyonuna hemen başla.",
    url: "https://analistinisgunu.com/simulasyon",
  },
};

const difficultyLabel: Record<string, string> = {
  kolay: "BAŞLANGIÇ",
  orta: "ORTA SEVİYE",
  zor: "ZOR",
};

const difficultyColors: Record<string, string> = {
  BAŞLANGIÇ: "bg-primary/10 text-primary border-primary/20",
  "ORTA SEVİYE": "bg-primary/10 text-primary border-primary/20",
  ZOR: "bg-secondary/10 text-secondary border-secondary/20",
};

function formatDuration(scenario: PublishedScenario): string {
  const { stajyer, mid, senior } = scenario.estimatedDuration;
  const min = Math.min(stajyer, mid, senior);
  const max = Math.max(stajyer, mid, senior);
  return min === max ? `${min} dk` : `${min}–${max} dk`;
}

// ── Scenario Card ─────────────────────────────────────────────────────────

function ScenarioCard({ scenario }: { scenario: PublishedScenario }) {
  const diffLabel = difficultyLabel[scenario.difficulty] ?? scenario.difficulty.toUpperCase();
  const duration = formatDuration(scenario);

  return (
    <Link
      href={`/simulasyon/${scenario.slug}/seviye`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border-soft bg-white transition-all duration-500 hover:shadow-xl hover:shadow-primary/5 md:flex-row"
    >
      {/* Left: photo or color visual */}
      <div
        className="relative flex min-h-[200px] w-full flex-col justify-between overflow-hidden p-8 md:min-h-0 md:w-[38%]"
        style={
          scenario.thumbnailUrl
            ? undefined
            : {
                background: `linear-gradient(135deg, ${scenario.thumbnailColor}bb, ${scenario.thumbnailColor})`,
              }
        }
      >
        {scenario.thumbnailUrl ? (
          <Image
            src={scenario.thumbnailUrl}
            alt={scenario.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 38vw"
          />
        ) : (
          <>
            <span className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
              {scenario.sector}
            </span>
            <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center opacity-10">
              <span className="font-serif text-[120px] font-black italic leading-none text-white">
                {scenario.sector.charAt(0)}
              </span>
            </div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              {scenario.sector}
            </p>
          </>
        )}
      </div>

      {/* Right: content */}
      <div className="flex w-full flex-col justify-between p-8 md:w-[62%] lg:p-10">
        <div>
          <span className="mb-3 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            {scenario.sector}
          </span>
          <h2 className="mb-4 font-serif text-h2 font-semibold text-on-surface transition-colors duration-300 group-hover:text-primary">
            {scenario.title}
          </h2>
          {scenario.description && (
            <p className="mb-6 font-sans text-sm leading-relaxed text-on-surface-variant">
              {scenario.description}
            </p>
          )}
          <div className="mb-8 flex flex-wrap gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold ${difficultyColors[diffLabel] ?? "border-primary/20 bg-primary/10 text-primary"}`}
            >
              {diffLabel}
            </span>
            <span className="rounded-full border border-border-soft bg-background-tint px-3 py-1 text-xs font-bold text-on-surface-variant">
              {duration}
            </span>
            {/* Level badges */}
            {(["stajyer", "mid", "senior"] as const)
              .filter((k) => scenario.levels?.[k]?.briefing)
              .map((k) => (
                <span
                  key={k}
                  className="rounded-full border border-border-soft bg-background-tint px-3 py-1 text-xs font-bold text-on-surface-variant"
                >
                  {k === "mid" ? "MID" : k.toUpperCase()}
                </span>
              ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-primary transition-all duration-300 group-hover:gap-4">
          Bu Senaryoyu Seç
          <ArrowRight size={16} />
        </div>
      </div>
    </Link>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────

export default async function SimulasyonPage() {
  let scenarios: PublishedScenario[] = [];
  let fetchError = false;

  try {
    const fsScenarios = await getPublishedScenarios();
    const staticCards = staticScenarios.map(staticToCard);
    // Deduplicate: static scenarios already published in Firestore (same slug) shouldn't show twice
    const fsSlugs = new Set(fsScenarios.map((s) => s.slug ?? s.id));
    const uniqueStatic = staticCards.filter((s) => !fsSlugs.has(s.slug ?? s.id));
    scenarios = [...fsScenarios, ...uniqueStatic];
  } catch {
    fetchError = true;
  }

  return (
    <div className="min-h-screen bg-background-warm">
      <div className="mx-auto max-w-5xl px-6 py-12 lg:py-20">
        {/* Breadcrumb + Header */}
        <div className="mb-16">
          <nav className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
            <span>Simülasyon</span>
            <ChevronRight size={14} />
            <span className="font-bold text-secondary">Senaryo Seç</span>
          </nav>

          <span className="mb-4 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            ADIM 1 / 3
          </span>
          <h1 className="mb-4 max-w-2xl font-serif text-h1 font-semibold text-on-surface">
            Hangi senaryoda kendini test etmek istiyorsun?
          </h1>
          <p className="max-w-xl font-sans text-body-lg text-on-surface-variant">
            Analiz yeteneklerini kanıtlamak için gerçek dünya iş problemlerinden esinlenilmiş bir
            sektör seç.
          </p>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-8">
          {fetchError ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-border-soft bg-white py-20 text-center">
              <p className="font-sans text-sm font-semibold text-on-surface">
                Senaryolar yüklenemedi
              </p>
              <p className="font-sans text-sm text-on-surface-variant">
                Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin.
              </p>
              <a
                href="/simulasyon"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-light"
              >
                Yenile
              </a>
            </div>
          ) : scenarios.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-border-soft bg-white py-20 text-center">
              <p className="font-sans text-sm font-semibold text-on-surface">
                Henüz yayınlanmış senaryo yok
              </p>
              <p className="font-sans text-sm text-on-surface-variant">
                Yeni senaryolar yakında eklenecek. Lütfen daha sonra tekrar ziyaret edin.
              </p>
            </div>
          ) : (
            scenarios.map((scenario) => <ScenarioCard key={scenario.id} scenario={scenario} />)
          )}
        </div>

        {/* Footer note */}
        <div className="mt-20 text-center">
          <p className="font-sans text-sm italic text-on-surface-variant/60">
            Yeni senaryolar her hafta güncellenmektedir.{" "}
            <a
              href="mailto:merhaba@analistinisgunu.com"
              className="border-b border-secondary/30 text-secondary transition-colors hover:border-secondary"
            >
              Sektörünüz burada yok mu?
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

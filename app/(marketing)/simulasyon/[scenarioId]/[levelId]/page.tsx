import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Clock, TrendingUp, ArrowRight, Check, FileText } from "lucide-react";
import { getScenario, levels } from "@/lib/scenarios";
import { allNPCs } from "@/lib/npcs";

const npcColors: Record<string, string> = {
  "ahmet-pm": "#32533B",
  "selin-dev": "#4A6B52",
  "mert-data": "#8e4d31",
  "hakan-musteri": "#2D3A2E",
};

const npcInitials: Record<string, string> = {
  "ahmet-pm": "AY",
  "selin-dev": "SD",
  "mert-data": "MD",
  "hakan-musteri": "HB",
};

export default function GirisPage({ params }: { params: { scenarioId: string; levelId: string } }) {
  const { scenarioId, levelId } = params;
  const scenario = getScenario(scenarioId);
  const level = levels.find((l) => l.id === levelId);

  if (!scenario || !level) return notFound();

  const scenarioNPCs = scenario.npcIds.map((id) => allNPCs[id]).filter(Boolean);

  return (
    <div className="min-h-screen bg-background-tint">
      {/* ── HERO ────────────────────────────────────────────────────── */}
      <section className="px-6 pb-12 pt-16">
        <div className="mx-auto max-w-7xl">
          <nav className="mb-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
            <Link href="/simulasyon" className="transition-colors hover:text-primary">
              Simülasyon
            </Link>
            <ChevronRight size={14} />
            <Link
              href={`/simulasyon/${scenarioId}/seviye`}
              className="transition-colors hover:text-primary"
            >
              {scenario.sector}
            </Link>
            <ChevronRight size={14} />
            <span className="font-bold text-primary">Giriş</span>
          </nav>

          <div className="flex flex-col items-end gap-12 md:flex-row">
            <div className="md:w-3/5">
              <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                {scenario.time} — {scenario.company}
              </p>
              <h1 className="mb-6 font-serif text-display-lg font-semibold leading-tight text-on-surface">
                Ofise hoş geldin.
              </h1>
              <p className="max-w-xl font-serif text-body-lg italic leading-relaxed text-on-surface-variant">
                {scenario.brief}
              </p>
            </div>

            {/* Visual block */}
            <div className="relative aspect-[4/3] w-full flex-shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-[#232924] to-[#32533B] md:aspect-[4/5] md:w-2/5">
              <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center opacity-10">
                <span className="font-serif text-[140px] font-black italic leading-none text-white">
                  {scenario.sector.charAt(0)}
                </span>
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <p className="mb-1 font-sans text-xs uppercase tracking-[0.2em] text-white/50">
                  {scenario.sector}
                </p>
                <p className="font-serif text-lg font-semibold italic leading-snug text-white">
                  {scenario.title}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BENTO: Brief + NPC ──────────────────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-3">
          {/* Brief Box — 2 cols */}
          <div className="flex flex-col justify-between rounded-xl border border-border-soft bg-white p-8 shadow-sm md:col-span-2">
            <div>
              <div className="mb-8 flex items-center gap-3">
                <FileText size={24} className="text-primary" />
                <h2 className="font-serif text-h2 font-semibold italic text-on-surface">
                  Günlük Görev Özeti
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
                <div>
                  <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                    TEMEL HEDEFLER
                  </h3>
                  <ul className="space-y-4">
                    {scenario.objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check size={16} className="mt-0.5 flex-shrink-0 text-primary" />
                        <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                          {obj}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                    BEKLENEN ÇIKTILAR
                  </h3>
                  <ul className="space-y-4">
                    {scenario.deliverables.map((del, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <FileText size={16} className="mt-0.5 flex-shrink-0 text-primary" />
                        <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                          {del}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border-soft pt-8 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Clock size={18} />
                  <span className="font-sans text-xs font-semibold uppercase tracking-widest">
                    Tahmini Süre: {level.duration}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <TrendingUp size={18} />
                  <span className="font-sans text-xs font-semibold uppercase tracking-widest">
                    {level.label}
                  </span>
                </div>
              </div>

              <Link
                href={`/simulasyon/${scenarioId}/${levelId}/calis`}
                className="group flex items-center gap-2 rounded-lg bg-primary px-8 py-4 font-serif text-lg font-semibold italic text-white transition-colors duration-200 hover:gap-4 hover:bg-primary-light"
              >
                Güne Başla
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>

          {/* NPC Panel — 1 col */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-border-soft bg-background-tint shadow-sm">
            <div className="border-b border-border-soft bg-white/50 p-6">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                EKİP ÜYELERİ
              </h3>
            </div>

            <div className="flex-1 space-y-3 p-4">
              {scenarioNPCs.map((npc) => (
                <div
                  key={npc.id}
                  className="flex items-center gap-4 rounded-lg border border-border-soft bg-white p-4 transition-transform hover:scale-[1.01]"
                >
                  <div
                    className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{
                      backgroundColor: npcColors[npc.id] ?? "#32533B",
                    }}
                  >
                    {npcInitials[npc.id] ?? npc.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-sans text-sm font-semibold leading-tight text-on-surface">
                      {npc.name}
                    </h4>
                    <p className="font-sans text-xs uppercase tracking-wide text-on-surface-variant">
                      {npc.role}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {npc.tone
                        .split(",")
                        .slice(0, 2)
                        .map((t) => t.trim())
                        .map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary"
                          >
                            {tag.split(" ")[0]}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

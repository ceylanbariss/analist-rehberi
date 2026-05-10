import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Clock, TrendingUp, ArrowRight, Check, FileText } from "lucide-react";
import { getPublishedScenarioBySlug } from "@/lib/scenarios/firestore";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import type { ScenarioNPC } from "@/types/admin";
import { getScenario } from "@/lib/scenarios";
import { allNPCs } from "@/lib/npcs";

// ── Level mapping ─────────────────────────────────────────────────────────
// URL: stajyer / mid-level / senior → AdminScenario key: stajyer / mid / senior

type LevelKey = "stajyer" | "mid" | "senior";

const LEVEL_CONFIG: Record<
  string,
  { key: LevelKey; label: string; title: string; detail: string; recommended: boolean }
> = {
  stajyer: {
    key: "stajyer",
    label: "STAJYER",
    title: "Rehberli Deneyim",
    detail: "Destekli analiz",
    recommended: false,
  },
  "mid-level": {
    key: "mid",
    label: "MID-LEVEL",
    title: "Serbest Cevap",
    detail: "Kısmi otomasyon",
    recommended: true,
  },
  senior: {
    key: "senior",
    label: "SENIOR",
    title: "Tam Simülasyon",
    detail: "Sıfır yönlendirme",
    recommended: false,
  },
};

// ── NPC Card ──────────────────────────────────────────────────────────────

function NPCCard({ npc }: { npc: ScenarioNPC }) {
  const tags = npc.tone
    ? npc.tone
        .split(",")
        .slice(0, 2)
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="flex items-center gap-4 rounded-lg border border-border-soft bg-white p-4 transition-transform hover:scale-[1.01]">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
        style={{ backgroundColor: npc.avatar?.color ?? "#32533B" }}
      >
        {npc.avatar?.initials || npc.name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0">
        <h4 className="font-sans text-sm font-semibold leading-tight text-on-surface">
          {npc.name}
        </h4>
        <p className="font-sans text-xs uppercase tracking-wide text-on-surface-variant">
          {npc.role}
        </p>
        {tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary"
              >
                {tag.split(" ")[0]}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Derived content helpers ───────────────────────────────────────────────

function getObjectives(scenario: PublishedScenario, levelKey: LevelKey): string[] {
  const lc = scenario.levels?.[levelKey];
  if (!lc) return [];
  const items: string[] = [];
  if (lc.objective?.trim()) items.push(lc.objective.trim());
  return items;
}

function getDeliverables(scenario: PublishedScenario, levelKey: LevelKey): string[] {
  const lc = scenario.levels?.[levelKey];
  if (!lc?.deliverable?.title) return [];
  const items = [lc.deliverable.title];
  if (lc.deliverable.description?.trim()) items.push(lc.deliverable.description.trim());
  return items;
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
    const colorMatch = staticS.gradient.match(/from-\[([^\]]+)\]/);
    const color = colorMatch ? colorMatch[1] : "#32533B";
    const rangeMatch = staticS.duration.match(/(\d+)[–-](\d+)/);
    const singleMatch = staticS.duration.match(/(\d+)/);
    const min = rangeMatch ? parseInt(rangeMatch[1]) : singleMatch ? parseInt(singleMatch[1]) : 30;
    const max = rangeMatch ? parseInt(rangeMatch[2]) : min;
    scenario = {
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

  const levelKey = levelConf.key;
  const levelContent = scenario.levels?.[levelKey];
  const objectives = getObjectives(scenario, levelKey);
  const deliverables = getDeliverables(scenario, levelKey);
  const duration = scenario.estimatedDuration[levelKey];
  const brief = levelContent?.briefing?.trim() || scenario.description || "";
  const npcs: ScenarioNPC[] = scenario.npcs ?? [];

  return (
    <div className="min-h-screen bg-background-tint">
      {/* ── HERO ──────────────────────────────────────────────────────── */}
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
                {duration} dakika — {scenario.company?.name || scenario.sector}
              </p>
              <h1 className="mb-6 font-serif text-display-lg font-semibold leading-tight text-on-surface">
                Ofise hoş geldin.
              </h1>
              {brief && (
                <p className="max-w-xl font-serif text-body-lg italic leading-relaxed text-on-surface-variant">
                  {brief}
                </p>
              )}
            </div>

            {/* Visual block */}
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg md:aspect-[4/5] md:w-2/5">
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(135deg, ${scenario.thumbnailColor}cc, ${scenario.thumbnailColor})`,
                }}
              />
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

      {/* ── BENTO ─────────────────────────────────────────────────────── */}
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
                {/* Objectives */}
                {objectives.length > 0 && (
                  <div>
                    <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                      TEMEL HEDEFLER
                    </h3>
                    <ul className="space-y-4">
                      {objectives.map((obj, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <Check size={16} className="mt-0.5 shrink-0 text-primary" />
                          <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                            {obj}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Deliverables */}
                {deliverables.length > 0 && (
                  <div>
                    <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                      BEKLENEN ÇIKTILAR
                    </h3>
                    <ul className="space-y-4">
                      {deliverables.map((del, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <FileText size={16} className="mt-0.5 shrink-0 text-primary" />
                          <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                            {del}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border-soft pt-8 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Clock size={18} />
                  <span className="font-sans text-xs font-semibold uppercase tracking-widest">
                    Tahmini Süre: ~{duration} dakika
                  </span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <TrendingUp size={18} />
                  <span className="font-sans text-xs font-semibold uppercase tracking-widest">
                    {levelConf.label}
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
          {npcs.length > 0 && (
            <div className="flex flex-col overflow-hidden rounded-xl border border-border-soft bg-background-tint shadow-sm">
              <div className="border-b border-border-soft bg-white/50 p-6">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                  EKİP ÜYELERİ
                </h3>
              </div>
              <div className="flex-1 space-y-3 p-4">
                {npcs.map((npc) => (
                  <NPCCard key={npc.id} npc={npc} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

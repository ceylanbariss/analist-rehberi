"use client";

import { db } from "@/lib/firebase";
import type { PublishedScenario } from "@/lib/scenarios/firestore";
import { getScenario } from "@/lib/scenarios";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { ArrowRight, Check, Clock } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { notFound, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// ── Static level config (not per-scenario) ───────────────────────────────

type LevelKey = "stajyer" | "mid" | "senior";

const LEVELS = [
  {
    id: "stajyer",
    key: "stajyer" as LevelKey,
    label: "STAJYER",
    title: "Rehberli Deneyim",
    description:
      "Yeni başlayanlar için optimize edilmiş, adım adım yönlendirmeler ve ipuçları içeren kontrollü bir süreç.",
    detail: "Destekli analiz",
    recommended: false,
  },
  {
    id: "mid-level",
    key: "mid" as LevelKey,
    label: "MID-LEVEL",
    title: "Serbest Cevap",
    description:
      "Kritik noktalarda geri bildirim alarak, kendi stratejini oluşturabileceğin dengeli bir meydan okuma.",
    detail: "Kısmi otomasyon",
    recommended: true,
  },
  {
    id: "senior",
    key: "senior" as LevelKey,
    label: "SENIOR",
    title: "Tam Simülasyon",
    description:
      "Hiçbir yardım almadan gerçek dünya stresini ve karmaşıklığını deneyimleyeceğin en üst düzey mod.",
    detail: "Sıfır yönlendirme",
    recommended: false,
  },
];

const levelBorderColor: Record<string, string> = {
  stajyer: "border-primary/60",
  "mid-level": "border-secondary",
  senior: "border-primary",
};

// ── Skeleton ──────────────────────────────────────────────────────────────

function BadgeSkeleton() {
  return (
    <div className="flex max-w-sm items-center gap-4 rounded-xl border border-border-soft bg-background-tint p-4">
      <div className="h-14 w-14 shrink-0 animate-pulse rounded-lg bg-[#E8E2D4]" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-[#E8E2D4]" />
        <div className="h-4 w-40 animate-pulse rounded bg-[#E8E2D4]" />
        <div className="h-3 w-20 animate-pulse rounded bg-[#E8E2D4]" />
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────

export default function SeviyePage({ params }: { params: { scenarioId: string } }) {
  const { scenarioId } = params;
  const router = useRouter();
  const [selected, setSelected] = useState<string>("mid-level");
  const [scenario, setScenario] = useState<PublishedScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const snap = await getDocs(
          query(
            collection(db, "scenarios"),
            where("slug", "==", scenarioId),
            where("status", "==", "published"),
            limit(1)
          )
        );
        if (snap.empty) {
          const staticS = getScenario(scenarioId);
          if (staticS) {
            const colorMatch = staticS.gradient.match(/from-\[([^\]]+)\]/);
            const color = colorMatch ? colorMatch[1] : "#32533B";
            const rangeMatch = staticS.duration.match(/(\d+)[–-](\d+)/);
            const singleMatch = staticS.duration.match(/(\d+)/);
            const min = rangeMatch
              ? parseInt(rangeMatch[1])
              : singleMatch
                ? parseInt(singleMatch[1])
                : 30;
            const max = rangeMatch ? parseInt(rangeMatch[2]) : min;
            setScenario({
              id: staticS.id,
              slug: staticS.id,
              title: staticS.title,
              sector: staticS.sector,
              thumbnailColor: color,
              estimatedDuration: { stajyer: min, mid: Math.round((min + max) / 2), senior: max },
            } as unknown as PublishedScenario);
          } else {
            setMissing(true);
          }
        } else {
          setScenario({ id: snap.docs[0].id, ...snap.docs[0].data() } as PublishedScenario);
        }
      } catch {
        setMissing(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [scenarioId]);

  if (!loading && missing) return notFound();

  function handleDevam() {
    router.push(`/simulasyon/${scenarioId}/${selected}`);
  }

  const selectedLevel = LEVELS.find((l) => l.id === selected);

  return (
    <div className="min-h-screen bg-background-warm pb-32">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:py-20">
        {/* Breadcrumb + Header */}
        <header className="mb-16">
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <nav className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
                <span>Simülasyon</span>
                <ChevronRight size={14} />
                <span>Senaryo</span>
                <ChevronRight size={14} />
                <span className="font-bold text-primary">Seviye Seç</span>
              </nav>
              <span className="mb-3 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                ADIM 2 / 3
              </span>
              <h1 className="max-w-2xl font-serif text-h1 font-semibold text-on-surface">
                Zorluk seviyeni seç
              </h1>
            </div>

            {/* Selected scenario badge */}
            {loading ? (
              <BadgeSkeleton />
            ) : scenario ? (
              <div className="flex max-w-sm items-center gap-4 rounded-xl border border-border-soft bg-background-tint p-4">
                <div
                  className="h-14 w-14 shrink-0 rounded-lg"
                  style={{ backgroundColor: scenario.thumbnailColor }}
                />
                <div>
                  <div className="mb-1 font-sans text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                    SEÇİLEN SENARYO
                  </div>
                  <div className="font-serif text-sm font-semibold leading-tight text-on-surface">
                    {scenario.title}
                  </div>
                  <div className="mt-0.5 font-sans text-xs text-on-surface-variant">
                    {scenario.sector}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </header>

        {/* Level Cards */}
        <div className="mb-24 grid grid-cols-1 gap-8 md:grid-cols-3">
          {LEVELS.map((level) => {
            const isSelected = selected === level.id;
            const duration = scenario
              ? `~${scenario.estimatedDuration[level.key]} dakika`
              : level.key === "stajyer"
                ? "~20 dakika"
                : level.key === "mid"
                  ? "~40 dakika"
                  : "~75 dakika";

            return (
              <button
                key={level.id}
                onClick={() => setSelected(level.id)}
                className={`group relative flex min-h-[380px] cursor-pointer flex-col justify-between rounded-xl border-2 bg-background-warm p-8 text-left transition-all duration-300 ${
                  isSelected
                    ? `${levelBorderColor[level.id]} -translate-y-1 shadow-lg`
                    : "border-border-soft hover:border-primary/30"
                }`}
              >
                {level.recommended && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-secondary px-4 py-1 text-xs font-bold uppercase tracking-widest text-white">
                    ÖNERİLEN
                  </div>
                )}

                <div>
                  <div className="mb-6 flex items-start justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                        level.id === "senior"
                          ? "bg-primary text-white"
                          : level.id === "mid-level"
                            ? "bg-secondary/15 text-secondary"
                            : "bg-primary/10 text-primary"
                      }`}
                    >
                      {level.label}
                    </span>
                    {isSelected && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                        <Check size={14} className="text-white" />
                      </div>
                    )}
                  </div>

                  <h3 className="mb-4 font-serif text-h2 font-semibold text-on-surface">
                    {level.title}
                  </h3>
                  <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                    {level.description}
                  </p>
                </div>

                <div className="mt-8 space-y-3 border-t border-border-soft/60 pt-8">
                  <div className="flex items-center gap-3 text-on-surface-variant">
                    <Clock size={16} />
                    <span className="font-sans text-sm">{duration}</span>
                  </div>
                  <div className="flex items-center gap-3 text-on-surface-variant">
                    <span className="font-sans text-sm">{level.detail}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Editorial note */}
        <div className="mb-16 max-w-xl border-l-2 border-border-soft pl-8">
          <h4 className="mb-4 font-serif text-h2 font-semibold italic text-on-surface">
            Analiz Neden Önemli?
          </h4>
          <p className="mb-4 font-sans text-sm leading-relaxed text-on-surface-variant">
            Bir analist olarak başarınız, veriler arasındaki görünmez bağları keşfetme yeteneğinize
            dayanır. Seçtiğiniz zorluk seviyesi, simülasyon sırasında karşılaşacağınız veri
            karmaşıklığını ve paydaş yönetimi zorluklarını belirleyecektir.
          </p>
          <p className="font-sans text-sm italic text-on-surface-variant">
            &ldquo;En iyi analistler, belirsizliğin en yoğun olduğu anlarda en net kararları
            verenlerdir.&rdquo;
          </p>
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-0 z-40 w-full border-t border-border-soft bg-white/85 px-6 py-5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="font-sans text-sm text-on-surface-variant">
            Seçilen:{" "}
            <span className="font-semibold text-primary">
              {selectedLevel?.label}
              {selectedLevel?.recommended ? " (Önerilen)" : ""}
            </span>
          </div>
          <button
            onClick={handleDevam}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-lg bg-primary px-12 py-4 font-semibold text-white shadow-lg shadow-primary/20 transition-colors duration-200 hover:bg-primary-light disabled:opacity-60 md:w-auto"
          >
            Devam Et
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

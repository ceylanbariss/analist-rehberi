"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RadarChart } from "@/components/simulation/RadarChart";
import { loadHistory, loadResult } from "@/lib/simulation/history";
import { GRADE_TEXT } from "@/lib/simulation/scoring";
import type { Dimensions, SimulationResult } from "@/lib/simulation/types";

const SHORT: Record<keyof Dimensions, string> = {
  analitik: "Analitik",
  paydas: "Paydaş",
  oncelik: "Öncelik",
  iletisim: "İletişim",
  zaman: "Zaman",
};
const ORDER: (keyof Dimensions)[] = ["analitik", "paydas", "oncelik", "iletisim", "zaman"];

const GRADE_COLOR: Record<string, string> = {
  A: "#32533B",
  B: "#4A6B52",
  C: "#9A7B2F",
  D: "#8e4d31",
  F: "#9B2C2C",
};

const LEVEL_LABEL: Record<string, string> = {
  stajyer: "Stajyer",
  mid: "Mid-Level",
  senior: "Senior",
};

export default function SonucPage({ params }: { params: { resultId: string } }) {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [previous, setPrevious] = useState<SimulationResult | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await loadResult(params.resultId);
      if (cancelled) return;
      if (!r) {
        setState("missing");
        return;
      }
      setResult(r);
      setState("ready");
      const all = await loadHistory();
      if (cancelled) return;
      const prev = all.find(
        (x) =>
          x.id !== r.id &&
          x.scenarioId === r.scenarioId &&
          x.levelKey === r.levelKey &&
          x.createdAt < r.createdAt
      );
      setPrevious(prev ?? null);
    })();
    return () => {
      cancelled = true;
    };
  }, [params.resultId]);

  if (state === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-warm">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }
  if (state === "missing" || !result) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background-warm p-6 text-center">
        <h1 className="font-serif text-2xl italic text-primary">Sonuç bulunamadı</h1>
        <p className="max-w-sm text-sm text-on-surface-variant">
          Bu sonuç bu tarayıcıda ya da hesabında kayıtlı değil. Geçmişinden diğer sonuçlarına
          bakabilirsin.
        </p>
        <Link
          href="/gecmis"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          Geçmişime git
        </Link>
      </div>
    );
  }

  const r = result;
  const delta = previous ? r.overall - previous.overall : null;
  const mins = Math.floor(r.durationSec / 60);

  return (
    <div className="min-h-screen bg-background-warm text-on-surface">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border-soft bg-background-warm/90 px-5 py-3 backdrop-blur">
        <Link href="/" className="font-serif text-lg font-semibold italic text-primary">
          Analist Rehberi
        </Link>
        <nav className="flex gap-4 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
          <Link href="/gecmis" className="hover:text-primary">
            Geçmişim
          </Link>
          <Link href="/simulasyon" className="hover:text-primary">
            Senaryolar
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-5 py-10">
        {/* Özet kartı */}
        <section className="grid gap-6 rounded-2xl border border-border-soft bg-white p-6 shadow-sm md:grid-cols-[1fr_320px] md:p-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
              {LEVEL_LABEL[r.levelKey]} ·{" "}
              {new Date(r.createdAt).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold italic text-primary">
              {r.scenarioTitle}
            </h1>
            <div className="mt-6 flex items-end gap-5">
              <div
                className="flex h-24 w-24 items-center justify-center rounded-2xl font-serif text-6xl font-bold text-white"
                style={{ background: GRADE_COLOR[r.grade] }}
                aria-label={`Harf notu ${r.grade}`}
              >
                {r.grade}
              </div>
              <div>
                <p className="font-mono text-4xl font-bold text-on-surface">
                  {r.overall}
                  <span className="text-lg text-on-surface-variant">/100</span>
                </p>
                {delta !== null && (
                  <p
                    className={`text-xs font-semibold ${delta >= 0 ? "text-primary" : "text-secondary"}`}
                  >
                    Önceki denemene göre {delta >= 0 ? "+" : ""}
                    {delta} puan
                  </p>
                )}
                <p className="mt-1 text-sm text-on-surface-variant">{GRADE_TEXT[r.grade]}</p>
              </div>
            </div>
            <p className="mt-6 leading-relaxed text-on-surface-variant">{r.summary}</p>
            <dl className="mt-6 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              {[
                ["Teslim", `${r.submittedVirtualTime}${r.late ? " (geç)" : ""}`],
                ["Hedef saat", r.deadline],
                ["Gerçek süre", `${mins} dk`],
                ["Yanıtlar", String(r.stats.replies)],
                ["Toplantı", String(r.stats.meetingsAccepted)],
                ["Eskale", String(r.stats.escalations)],
                ["Görev", String(r.stats.tasksCreated)],
                [
                  "Baskı anı",
                  r.stats.pressureHandled
                    ? r.stats.pressureResponseVirtualMin !== null
                      ? `${r.stats.pressureResponseVirtualMin} dk'da`
                      : "Yanıtlandı"
                    : "Yanıtsız",
                ],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-background-tint px-3 py-2">
                  <dt className="text-[10px] uppercase tracking-wide text-on-surface-variant">
                    {k}
                  </dt>
                  <dd className="font-semibold text-on-surface">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col items-center justify-center">
            <RadarChart
              axes={ORDER.map((k) => ({ label: SHORT[k], value: r.dimensions[k] }))}
              compare={previous ? ORDER.map((k) => previous.dimensions[k]) : undefined}
            />
            {previous && (
              <p className="mt-1 text-[10px] text-on-surface-variant">
                <span className="text-secondary">- - -</span> önceki deneme ({previous.grade},{" "}
                {previous.overall})
              </p>
            )}
            <p className="mt-2 text-[10px] text-on-surface-variant">
              {r.evaluationSource === "ai"
                ? "Yazılı çıktın yapay zekâ ile değerlendirildi."
                : r.evaluationSource === "rules"
                  ? "Kararların senaryo kurallarına göre puanlandı."
                  : "Yapay zekâya ulaşılamadı; çıktın kural tabanlı değerlendirildi."}
            </p>
          </div>
        </section>

        {/* Boyut notları */}
        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-secondary">
            Yetkinlik ayrıntısı
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {r.notes.map((n) => (
              <div key={n.key} className="rounded-xl border border-border-soft bg-white p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold">{n.label}</span>
                  <span className="font-mono text-sm font-bold text-primary">
                    {n.score.toFixed(1)}/10
                  </span>
                </div>
                <div className="mb-2 h-1.5 rounded-full bg-border-soft">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${n.score * 10}%` }}
                  />
                </div>
                <p className="text-xs leading-relaxed text-on-surface-variant">{n.note}</p>
              </div>
            ))}
          </div>
        </section>

        {(r.strengths.length > 0 || r.improvements.length > 0) && (
          <section className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-primary">
                Güçlü yönler
              </h2>
              <ul className="space-y-1.5 text-sm text-on-surface-variant">
                {r.strengths.length === 0 && (
                  <li className="italic">Bu denemede öne çıkan güçlü yön yok.</li>
                )}
                {r.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-primary">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-secondary/20 bg-secondary/5 p-5">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-secondary">
                Geliştirilecek yönler
              </h2>
              <ul className="space-y-1.5 text-sm text-on-surface-variant">
                {r.improvements.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-secondary">→</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {r.decisions.length > 0 && (
          <section>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-secondary">
              Kararların
            </h2>
            <div className="space-y-2">
              {r.decisions.map((d, i) => (
                <div
                  key={i}
                  className={`rounded-xl border-l-4 bg-white p-4 ${d.best ? "border-primary" : "border-secondary"}`}
                >
                  <p className="text-xs text-on-surface-variant">{d.question}</p>
                  <p className="mt-1 text-sm font-semibold">
                    {d.best ? "✓ " : "• "}
                    {d.chosen}
                  </p>
                  <p className="mt-1 text-xs text-on-surface-variant">{d.feedback}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid gap-6 md:grid-cols-[280px_1fr]">
          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-secondary">
              Günün akışı
            </h2>
            <ol className="relative space-y-2 border-l border-border-soft pl-4">
              {r.timeline.map((t, i) => (
                <li key={i} className="text-xs text-on-surface-variant">
                  <span className="absolute -left-[3px] mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                  <span className="mr-2 font-mono text-primary">{t.virtualTime}</span>
                  {t.label}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-secondary">
                Teslim ettiğin çıktı
              </h2>
              <button
                onClick={() => setShowText((s) => !s)}
                className="text-xs font-semibold text-primary"
              >
                {showText ? "Gizle" : "Göster"}
              </button>
            </div>
            {showText && (
              <div className={`grid gap-3 ${r.sampleSolution ? "lg:grid-cols-2" : ""}`}>
                <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap rounded-xl border border-border-soft bg-white p-4 font-sans text-xs leading-relaxed text-on-surface-variant">
                  {r.deliverableText}
                </pre>
                {r.sampleSolution && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-primary">
                      Örnek güçlü cevap
                    </p>
                    <pre className="max-h-[440px] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-on-surface-variant">
                      {r.sampleSolution}
                    </pre>
                  </div>
                )}
              </div>
            )}
            {!showText && r.sampleSolution && (
              <p className="text-xs text-on-surface-variant">
                Çıktını örnek güçlü cevapla yan yana karşılaştırmak için “Göster”e tıkla.
              </p>
            )}
          </div>
        </section>

        <section className="flex flex-wrap gap-3 border-t border-border-soft pt-6">
          <Link
            href={`/simulasyon/${r.scenarioId}/${r.levelId}/calis`}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-light"
          >
            Tekrar dene
          </Link>
          <Link
            href={`/simulasyon/${r.scenarioId}/seviye`}
            className="rounded-lg border border-primary px-5 py-2.5 text-sm font-semibold text-primary"
          >
            Başka seviye
          </Link>
          <Link
            href="/simulasyon"
            className="rounded-lg border border-border-soft px-5 py-2.5 text-sm font-semibold text-on-surface-variant"
          >
            Yeni senaryo
          </Link>
          <button
            onClick={() => window.print()}
            className="ml-auto rounded-lg border border-border-soft px-5 py-2.5 text-sm font-semibold text-on-surface-variant"
          >
            Raporu yazdır / PDF
          </button>
        </section>
      </main>
    </div>
  );
}

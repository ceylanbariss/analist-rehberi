"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { loadHistory } from "@/lib/simulation/history";
import type { SimulationResult } from "@/lib/simulation/types";

const LEVEL_LABEL: Record<string, string> = {
  stajyer: "Stajyer",
  mid: "Mid-Level",
  senior: "Senior",
};
const GRADE_COLOR: Record<string, string> = {
  A: "#2C5A66",
  B: "#35707E",
  C: "#9A7B2F",
  D: "#9A4A24",
  F: "#9B2C2C",
};

export default function GecmisPage() {
  const [items, setItems] = useState<SimulationResult[] | null>(null);

  useEffect(() => {
    loadHistory().then(setItems);
  }, []);

  const avg =
    items && items.length
      ? Math.round(items.reduce((s, r) => s + r.overall, 0) / items.length)
      : null;
  const best = items && items.length ? Math.max(...items.map((r) => r.overall)) : null;

  return (
    <div className="min-h-screen bg-background-warm text-on-surface">
      <header className="flex items-center justify-between border-b border-border-soft px-5 py-3">
        <Link href="/" className="flex min-h-11 items-center gap-2 font-semibold text-on-surface">
          <Logo variant="icon" className="h-7 w-7" />
          Analist Rehberi
        </Link>
        <Link
          href="/simulasyon"
          className="flex min-h-11 items-center text-sm font-semibold text-on-surface-variant hover:text-primary"
        >
          Senaryolar
        </Link>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="text-3xl font-semibold tracking-tight text-on-surface">
          Simülasyon geçmişim
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Tüm denemelerin, notların ve gelişimin.
        </p>

        {items === null ? (
          <div className="mt-10 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-md border border-dashed border-border-soft p-10 text-center">
            <p className="text-sm text-on-surface-variant">
              Henüz tamamlanmış bir simülasyonun yok.
            </p>
            <Link
              href="/simulasyon"
              className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white"
            >
              İlk senaryonu seç
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["Deneme", String(items.length)],
                ["Ortalama", `${avg}/100`],
                ["En iyi", `${best}/100`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-md border border-border-soft bg-white p-4">
                  <p className="text-xs text-on-surface-variant">{k}</p>
                  <p className="text-2xl font-bold tabular-nums text-primary">{v}</p>
                </div>
              ))}
            </div>
            <ul className="mt-6 space-y-2">
              {items.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/sonuc/${r.id}`}
                    className="flex items-center gap-4 rounded-md border border-border-soft bg-white p-4 transition-colors hover:border-primary/40"
                  >
                    <span
                      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md text-2xl font-bold text-white"
                      style={{ background: GRADE_COLOR[r.grade] }}
                    >
                      {r.grade}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{r.scenarioTitle}</span>
                      <span className="text-xs text-on-surface-variant">
                        {LEVEL_LABEL[r.levelKey]},{" "}
                        {new Date(r.createdAt).toLocaleString("tr-TR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {r.late ? ", geç teslim" : ""}
                      </span>
                    </span>
                    <span className="text-lg font-bold tabular-nums text-on-surface">
                      {r.overall}
                    </span>
                    <span className="text-on-surface-variant">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}

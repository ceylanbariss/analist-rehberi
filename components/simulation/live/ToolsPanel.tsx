"use client";

import { useState } from "react";
import type { LevelTask, SimNPC } from "@/lib/simulation/types";

export type Bucket = "must" | "should" | "could" | "wont";

export interface ToolsState {
  notes: string;
  stakeholders: Record<
    string,
    { power: "yuksek" | "dusuk"; interest: "yuksek" | "dusuk"; want: string }
  >;
  items: { id: string; text: string; bucket: Bucket }[];
}

export const emptyTools: ToolsState = { notes: "", stakeholders: {}, items: [] };

const BUCKETS: { id: Bucket; label: string; hint: string }[] = [
  { id: "must", label: "Olmazsa olmaz", hint: "Must" },
  { id: "should", label: "Olmalı", hint: "Should" },
  { id: "could", label: "Olsa iyi olur", hint: "Could" },
  { id: "wont", label: "Bu fazda yok", hint: "Won't" },
];

const QUADRANTS = [
  { power: "yuksek", interest: "dusuk", label: "Memnun tut" },
  { power: "yuksek", interest: "yuksek", label: "Yakından yönet" },
  { power: "dusuk", interest: "dusuk", label: "İzle" },
  { power: "dusuk", interest: "yuksek", label: "Bilgilendir" },
] as const;

const TEMPLATES: { title: string; when: string; body: string }[] = [
  {
    title: "Fonksiyonel gereksinim",
    when: "Sistemin ne yapacağını yazarken",
    body: "Sistem, [kim] için [ne zaman] [ne] yapmalıdır.\nKabul koşulu: [nasıl test edilir]",
  },
  {
    title: "Kullanıcı hikâyesi",
    when: "İhtiyacı kullanıcının gözünden anlatırken",
    body: "Bir [rol] olarak [ne] yapmak istiyorum, böylece [hangi faydayı] elde ederim.\nKabul koşulu: [koşul]",
  },
  {
    title: "Risk satırı",
    when: "Riski önlemiyle birlikte yazarken",
    body: "Risk: [ne olabilir]. Olasılık: [düşük/orta/yüksek]. Etki: [kimi, nasıl]. Önlem: [ne yapılacak], sorumlu [kim].",
  },
  {
    title: "Karar notu",
    when: "Yöneticiden karar isterken",
    body: "Karar: [bir cümle].\nNeden: [en güçlü veri].\nVazgeçilen seçenek: [hangisi, neden].\nBeklenen: [kimden, ne zamana kadar].",
  },
  {
    title: "Netleştirme sorusu",
    when: "Muğlak bir talep geldiğinde",
    body: "[Talep] için şunu netleştirmek istiyorum: bugün nasıl yapılıyor, en çok nerede zorlanıyorsunuz ve bunun çözüldüğünü hangi rakamdan anlarız?",
  },
];

const TERMS: [string, string][] = [
  ["Paydaş", "Projeden etkilenen ya da projeyi etkileyen kişi veya ekip."],
  ["As-Is / To-Be", "Sürecin bugünkü hâli ve olması istenen hâli."],
  ["Kapsam kayması", "Onaylanmamış işlerin yavaş yavaş projeye eklenmesi."],
  ["MVP", "İşe yarayan en küçük ilk sürüm."],
  ["BRD", "İş gereksinimleri dokümanı: problem, kapsam, gereksinim ve riskler."],
  ["Kabul koşulu", "Bir işin bittiğini gösteren, test edilebilir cümle."],
  ["Darboğaz", "Sürecin toplam hızını belirleyen en yavaş adım."],
  ["Baseline", "Değişiklikten önceki ölçüm. İyileşmeyi buna göre gösterirsin."],
];

type Tab = "notlar" | "paydas" | "oncelik" | "sablon";

export function ToolsPanel({
  state,
  onChange,
  npcs,
  task,
  onInsert,
}: {
  state: ToolsState;
  onChange: (s: ToolsState) => void;
  npcs: SimNPC[];
  task: LevelTask;
  /** Metni rapora ya da seçilen BRD bölümüne ekler */
  onInsert: (text: string, sectionId?: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("notlar");
  const [draft, setDraft] = useState("");
  const [section, setSection] = useState(task.kind === "brd" ? task.sections[0]?.id : undefined);
  const canInsert = task.kind !== "multiple-choice";

  const insertButton = (getText: () => string, disabled = false) =>
    canInsert ? (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onInsert(getText(), section)}
        className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-light disabled:opacity-40"
      >
        {task.kind === "brd" ? "Seçili bölüme ekle" : "Rapora ekle"}
      </button>
    ) : null;

  const stakeholderText = () =>
    npcs
      .filter((n) => state.stakeholders[n.id])
      .map((n) => {
        const s = state.stakeholders[n.id];
        return `${n.name} (${n.role}): etki ${s.power === "yuksek" ? "yüksek" : "düşük"}, ilgi ${s.interest === "yuksek" ? "yüksek" : "düşük"}.${s.want ? ` Beklentisi: ${s.want}` : ""}`;
      })
      .join("\n");

  const itemsText = () =>
    BUCKETS.map((b) => {
      const list = state.items.filter((i) => i.bucket === b.id);
      return list.length
        ? `${b.label} (${b.hint}):\n${list.map((i) => `- ${i.text}`).join("\n")}`
        : "";
    })
      .filter(Boolean)
      .join("\n");

  function addItem() {
    const t = draft.trim();
    if (!t) return;
    onChange({
      ...state,
      items: [...state.items, { id: `${Date.now()}`, text: t, bucket: "must" }],
    });
    setDraft("");
  }

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Analist araçları" className="flex flex-wrap gap-1">
        {(
          [
            ["notlar", "Not defteri"],
            ["paydas", "Paydaş haritası"],
            ["oncelik", "Önceliklendirme"],
            ["sablon", "Şablon ve terimler"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded px-3 py-2 text-sm font-medium ${
              tab === id
                ? "bg-on-surface text-white"
                : "bg-white text-on-surface hover:bg-border-soft/50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {task.kind === "brd" && tab !== "notlar" && (
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Eklenecek bölüm
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="rounded border border-border-soft bg-white px-2 py-1.5"
          >
            {task.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      )}

      {tab === "notlar" && (
        <div>
          <textarea
            value={state.notes}
            onChange={(e) => onChange({ ...state, notes: e.target.value })}
            rows={14}
            aria-label="Notların"
            placeholder="Belgelerden rakam, toplantıdan söz, aklına gelen soru. Yalnızca sen görürsün, değerlendirmeye girmez."
            className="w-full resize-y rounded border border-border-soft bg-white p-4 text-[15px] leading-relaxed outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      )}

      {tab === "paydas" && (
        <div className="space-y-5">
          <p className="text-sm text-on-surface-variant">
            Her kişinin projeye etkisini ve ilgisini seç. Harita kendiliğinden yerleşir.
          </p>
          <div className="space-y-3">
            {npcs.map((n) => {
              const s = state.stakeholders[n.id];
              const set = (patch: Partial<ToolsState["stakeholders"][string]>) =>
                onChange({
                  ...state,
                  stakeholders: {
                    ...state.stakeholders,
                    [n.id]: {
                      ...(s ?? { power: "yuksek", interest: "yuksek", want: "" }),
                      ...patch,
                    },
                  },
                });
              return (
                <div
                  key={n.id}
                  className="grid gap-2 border-b border-border-soft pb-3 sm:grid-cols-[1fr_auto_auto]"
                >
                  <span className="text-sm">
                    <span className="font-semibold">{n.name}</span>
                    <span className="block text-on-surface-variant">{n.role}</span>
                  </span>
                  {(["power", "interest"] as const).map((k) => (
                    <select
                      key={k}
                      aria-label={`${n.name}, ${k === "power" ? "etki" : "ilgi"}`}
                      value={s?.[k] ?? ""}
                      onChange={(e) => set({ [k]: e.target.value as "yuksek" | "dusuk" })}
                      className="h-9 rounded border border-border-soft bg-white px-2 text-sm"
                    >
                      <option value="" disabled>
                        {k === "power" ? "Etki" : "İlgi"}
                      </option>
                      <option value="yuksek">
                        {k === "power" ? "Etkisi yüksek" : "İlgisi yüksek"}
                      </option>
                      <option value="dusuk">
                        {k === "power" ? "Etkisi düşük" : "İlgisi düşük"}
                      </option>
                    </select>
                  ))}
                  <input
                    value={s?.want ?? ""}
                    onChange={(e) => set({ want: e.target.value })}
                    aria-label={`${n.name}, beklentisi`}
                    placeholder="Asıl beklentisi ne?"
                    className="rounded border border-border-soft bg-white px-3 py-2 text-sm sm:col-span-3"
                  />
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-px bg-border-soft">
            {QUADRANTS.map((q) => (
              <div key={q.label} className="min-h-[92px] bg-white p-3">
                <p className="text-xs text-on-surface-variant">{q.label}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {npcs
                    .filter(
                      (n) =>
                        state.stakeholders[n.id]?.power === q.power &&
                        state.stakeholders[n.id]?.interest === q.interest
                    )
                    .map((n) => (
                      <span
                        key={n.id}
                        className="rounded bg-[#F6DE9A] px-2 py-1 text-xs font-medium text-[#3B2F04]"
                      >
                        {n.name}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
          {insertButton(stakeholderText, Object.keys(state.stakeholders).length === 0)}
        </div>
      )}

      {tab === "oncelik" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addItem();
            }}
            className="flex gap-2"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Yeni talep"
              placeholder="Bir talep yaz, örneğin: durum bildirimi SMS ile gitsin"
              className="min-w-0 flex-1 rounded border border-border-soft bg-white px-3 py-2 text-sm"
            />
            <button className="rounded bg-on-surface px-4 text-sm font-semibold text-white">
              Ekle
            </button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2">
            {BUCKETS.map((b) => (
              <div key={b.id} className="min-h-[96px] bg-white p-3">
                <p className="mb-2 text-sm font-semibold">
                  {b.label} <span className="font-normal text-on-surface-variant">({b.hint})</span>
                </p>
                <ul className="space-y-1.5">
                  {state.items
                    .filter((i) => i.bucket === b.id)
                    .map((it) => (
                      <li key={it.id} className="bg-[#FBEFC9] p-2 text-sm text-[#3B2F04]">
                        <span className="block">{it.text}</span>
                        <span className="mt-1.5 flex items-center gap-2">
                          <select
                            aria-label={`${it.text}, önceliği`}
                            value={it.bucket}
                            onChange={(e) =>
                              onChange({
                                ...state,
                                items: state.items.map((x) =>
                                  x.id === it.id ? { ...x, bucket: e.target.value as Bucket } : x
                                ),
                              })
                            }
                            className="rounded border border-[#D9C35A] bg-white px-1.5 py-1 text-xs"
                          >
                            {BUCKETS.map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...state,
                                items: state.items.filter((x) => x.id !== it.id),
                              })
                            }
                            className="text-xs underline"
                          >
                            Sil
                          </button>
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          {insertButton(itemsText, state.items.length === 0)}
        </div>
      )}

      {tab === "sablon" && (
        <div className="space-y-6">
          <ul className="space-y-4">
            {TEMPLATES.map((t) => (
              <li key={t.title} className="bg-white p-4">
                <p className="font-semibold">{t.title}</p>
                <p className="text-sm text-on-surface-variant">{t.when}</p>
                <p className="my-3 whitespace-pre-wrap text-sm leading-relaxed">{t.body}</p>
                {insertButton(() => t.body)}
              </li>
            ))}
          </ul>
          <dl className="space-y-3">
            {TERMS.map(([k, v]) => (
              <div key={k} className="text-sm">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-on-surface-variant">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

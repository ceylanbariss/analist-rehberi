"use client";

import type { Deliverable, DeliverableOption, DeliverableType } from "@/types/admin";
import { Plus, Trash2 } from "lucide-react";

const TYPES: { value: DeliverableType; label: string; hint: string }[] = [
  { value: "multiple_choice", label: "Çoktan Seçmeli", hint: "Stajyer için uygun" },
  { value: "short_text", label: "Kısa Metin", hint: "Mid için uygun" },
  { value: "long_text", label: "Uzun Metin", hint: "Mid-Senior" },
  { value: "rich_text", label: "Rich Text / Döküman", hint: "Senior" },
];

interface Props {
  deliverable: Deliverable;
  onChange: (d: Deliverable) => void;
}

export function DeliverableEditor({ deliverable: d, onChange }: Props) {
  function update(partial: Partial<Deliverable>) {
    onChange({ ...d, ...partial });
  }

  function addOption() {
    const opt: DeliverableOption = { label: "", text: "", correct: false };
    update({ options: [...(d.options ?? []), opt] });
  }

  function updateOption(i: number, partial: Partial<DeliverableOption>) {
    const opts = (d.options ?? []).map((o, idx) => (idx === i ? { ...o, ...partial } : o));
    update({ options: opts });
  }

  function removeOption(i: number) {
    update({ options: (d.options ?? []).filter((_, idx) => idx !== i) });
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">Çıktı Tipi</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => update({ type: t.value })}
              className={`rounded-lg border p-3 text-left transition-colors ${
                d.type === t.value
                  ? "border-[#32533B] bg-[#F0F7F0]"
                  : "border-[#E8E2D4] hover:border-[#C8C0B0]"
              }`}
            >
              <p className="text-xs font-medium text-[#1A1A1A]">{t.label}</p>
              <p className="text-xs text-[#A0A0A0]">{t.hint}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Başlık</label>
        <input
          type="text"
          value={d.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder="Öneri Dokümanı Hazırla"
          className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Açıklama</label>
        <textarea
          value={d.description}
          onChange={(e) => update({ description: e.target.value })}
          rows={2}
          placeholder="Kullanıcıdan beklenen çıktı açıklaması..."
          className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
        />
      </div>

      {/* Çoktan seçmeli */}
      {d.type === "multiple_choice" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-[#1A1A1A]">Seçenekler</label>
            <button
              type="button"
              onClick={addOption}
              className="flex items-center gap-1 text-xs text-[#32533B] hover:underline"
            >
              <Plus size={12} /> Seçenek Ekle
            </button>
          </div>
          {(d.options ?? []).map((o, i) => (
            <div key={i} className="flex items-start gap-2 rounded-lg border border-[#E8E2D4] p-3">
              <input
                type="text"
                value={o.label}
                onChange={(e) => updateOption(i, { label: e.target.value })}
                placeholder="Etiket (A, B...)"
                className="w-16 rounded border border-[#E8E2D4] px-2 py-1.5 text-xs outline-none"
              />
              <textarea
                value={o.text}
                onChange={(e) => updateOption(i, { text: e.target.value })}
                rows={2}
                placeholder="Seçenek metni..."
                className="flex-1 resize-none rounded border border-[#E8E2D4] px-2 py-1.5 text-xs outline-none"
              />
              <div className="flex flex-col items-center gap-1">
                <label className="text-[10px] text-[#767676]">Doğru</label>
                <input
                  type="checkbox"
                  checked={o.correct}
                  onChange={(e) => updateOption(i, { correct: e.target.checked })}
                  className="accent-[#32533B]"
                />
              </div>
              <button
                type="button"
                onClick={() => removeOption(i)}
                className="rounded p-1 text-[#A0A0A0] hover:text-red-500"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Metin limiti */}
      {(d.type === "short_text" || d.type === "long_text") && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#767676]">Min Kelime</label>
            <input
              type="number"
              min={0}
              value={d.wordLimit?.min ?? 0}
              onChange={(e) =>
                update({ wordLimit: { min: Number(e.target.value), max: d.wordLimit?.max ?? 500 } })
              }
              className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#767676]">Max Kelime</label>
            <input
              type="number"
              min={0}
              value={d.wordLimit?.max ?? 500}
              onChange={(e) =>
                update({ wordLimit: { min: d.wordLimit?.min ?? 0, max: Number(e.target.value) } })
              }
              className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
            />
          </div>
        </div>
      )}

      {/* Template */}
      {d.type === "rich_text" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">
            Başlangıç Template&apos;i
          </label>
          <textarea
            value={d.template ?? ""}
            onChange={(e) => update({ template: e.target.value })}
            rows={6}
            placeholder="## Analiz\n\n## Öneriler\n\n## Sonuç"
            className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2.5 font-mono text-sm outline-none focus:border-[#32533B]"
          />
        </div>
      )}
    </div>
  );
}

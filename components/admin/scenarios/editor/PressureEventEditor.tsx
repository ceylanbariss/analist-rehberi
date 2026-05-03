"use client";

import type { PressureEvent, PressureEventOption, ScenarioNPC } from "@/types/admin";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  event: PressureEvent;
  npcs: ScenarioNPC[];
  onChange: (e: PressureEvent) => void;
}

export function PressureEventEditor({ event: ev, npcs, onChange }: Props) {
  function update(partial: Partial<PressureEvent>) {
    onChange({ ...ev, ...partial });
  }

  function addOption() {
    update({ options: [...ev.options, { label: "", action: "" }] });
  }

  function updateOption(i: number, partial: Partial<PressureEventOption>) {
    update({ options: ev.options.map((o, idx) => (idx === i ? { ...o, ...partial } : o)) });
  }

  function removeOption(i: number) {
    update({ options: ev.options.filter((_, idx) => idx !== i) });
  }

  return (
    <div className="space-y-4">
      {/* Tetiklenme zamanı */}
      <div>
        <label className="mb-2 block text-sm font-medium text-[#1A1A1A]">
          Tetiklenme Zamanı — ana görevin{" "}
          <span className="font-bold text-[#C77B5C]">%{ev.triggerAt}</span>&apos;inde
        </label>
        <input
          type="range"
          min={10}
          max={90}
          step={5}
          value={ev.triggerAt}
          onChange={(e) => update({ triggerAt: Number(e.target.value) })}
          className="w-full accent-[#C77B5C]"
        />
        <div className="mt-1 flex justify-between text-xs text-[#A0A0A0]">
          <span>%10</span>
          <span>%90</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Başlık</label>
          <input
            type="text"
            value={ev.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Hakan Bey aradı"
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Tetikleyen NPC</label>
          <select
            value={ev.npcId}
            onChange={(e) => update({ npcId: e.target.value })}
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
          >
            <option value="">Seç...</option>
            {npcs.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name} — {n.role}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Açıklama</label>
        <textarea
          value={ev.description}
          onChange={(e) => update({ description: e.target.value })}
          rows={3}
          placeholder="Baskı olayının detaylı açıklaması..."
          className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">
          Süre Limiti (saniye) <span className="font-normal text-[#A0A0A0]">— 0 = süresiz</span>
        </label>
        <input
          type="number"
          min={0}
          value={ev.timeLimit}
          onChange={(e) => update({ timeLimit: Number(e.target.value) })}
          className="w-32 rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
        />
      </div>

      {/* Seçenekler */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-[#1A1A1A]">Seçenekler</label>
          <button
            type="button"
            onClick={addOption}
            className="flex items-center gap-1 text-xs text-[#32533B] hover:underline"
          >
            <Plus size={12} /> Seçenek Ekle
          </button>
        </div>
        <div className="space-y-2">
          {ev.options.map((o, i) => (
            <div key={i} className="flex items-start gap-2">
              <input
                type="text"
                value={o.label}
                onChange={(e) => updateOption(i, { label: e.target.value })}
                placeholder="Etiket"
                className="w-28 rounded-lg border border-[#E8E2D4] px-2.5 py-2 text-sm outline-none focus:border-[#32533B]"
              />
              <input
                type="text"
                value={o.action}
                onChange={(e) => updateOption(i, { action: e.target.value })}
                placeholder="Aksiyon / Yanıt metni"
                className="flex-1 rounded-lg border border-[#E8E2D4] px-2.5 py-2 text-sm outline-none focus:border-[#32533B]"
              />
              <button
                type="button"
                onClick={() => removeOption(i)}
                className="rounded p-1.5 text-[#A0A0A0] hover:text-red-500"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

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
        <label className="mb-2 block text-sm font-medium text-[#1C2426]">
          Tetiklenme zamanı, ana görevin{" "}
          <span className="font-bold text-[#1C2426]">%{ev.triggerAt}</span>&apos;inde
        </label>
        <input
          type="range"
          min={10}
          max={90}
          step={5}
          value={ev.triggerAt}
          onChange={(e) => update({ triggerAt: Number(e.target.value) })}
          className="w-full accent-[#1C2426]"
        />
        <div className="mt-1 flex justify-between text-xs text-[#5F6C6E]">
          <span>%10</span>
          <span>%90</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C2426]">Başlık</label>
          <input
            type="text"
            value={ev.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Hakan Bey aradı"
            className="w-full rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C2426]">Tetikleyen kişi</label>
          <select
            value={ev.npcId}
            onChange={(e) => update({ npcId: e.target.value })}
            className="w-full rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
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
        <label className="mb-1 block text-sm font-medium text-[#1C2426]">Açıklama</label>
        <textarea
          value={ev.description}
          onChange={(e) => update({ description: e.target.value })}
          rows={3}
          placeholder="Baskı olayının detaylı açıklaması..."
          className="w-full resize-none rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[#1C2426]">
          Süre Limiti (saniye) <span className="font-normal text-[#5F6C6E]">(0 ise süresiz)</span>
        </label>
        <input
          type="number"
          min={0}
          value={ev.timeLimit}
          onChange={(e) => update({ timeLimit: Number(e.target.value) })}
          className="w-32 rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
        />
      </div>

      {/* Seçenekler */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-[#1C2426]">Seçenekler</label>
          <button
            type="button"
            onClick={addOption}
            className="flex items-center gap-1 text-xs text-[#2C5A66] hover:underline"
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
                className="w-28 rounded border border-[#CBD3D3] px-2.5 py-2 text-sm outline-none focus:border-[#2C5A66]"
              />
              <input
                type="text"
                value={o.action}
                onChange={(e) => updateOption(i, { action: e.target.value })}
                placeholder="Aksiyon / Yanıt metni"
                className="flex-1 rounded border border-[#CBD3D3] px-2.5 py-2 text-sm outline-none focus:border-[#2C5A66]"
              />
              <button
                type="button"
                onClick={() => removeOption(i)}
                className="rounded p-1.5 text-[#5F6C6E] hover:text-red-500"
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

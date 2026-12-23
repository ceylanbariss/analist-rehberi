"use client";

import type { EvaluationCriterion } from "@/types/admin";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  criteria: EvaluationCriterion[];
  onChange: (c: EvaluationCriterion[]) => void;
}

export function CriteriaList({ criteria, onChange }: Props) {
  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0);

  function addCriterion() {
    onChange([
      ...criteria,
      { id: crypto.randomUUID(), name: "", description: "", weight: 20, maxScore: 10 },
    ]);
  }

  function update(id: string, partial: Partial<EvaluationCriterion>) {
    onChange(criteria.map((c) => (c.id === id ? { ...c, ...partial } : c)));
  }

  function remove(id: string) {
    onChange(criteria.filter((c) => c.id !== id));
  }

  return (
    <div className="space-y-3">
      {criteria.length === 0 ? (
        <p className="text-sm text-[#5F6C6E]">Henüz kriter eklenmedi.</p>
      ) : (
        criteria.map((c) => (
          <div key={c.id} className="flex items-start gap-3 rounded border border-[#CBD3D3] p-3">
            <div className="flex-1 space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={c.name}
                  onChange={(e) => update(c.id, { name: e.target.value })}
                  placeholder="Kriter adı (örn: Analitik Düşünme)"
                  className="rounded border border-[#CBD3D3] px-2.5 py-2 text-sm outline-none focus:border-[#2C5A66]"
                />
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="mb-0.5 block text-xs text-[#4B585A]">Ağırlık (0-100)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={c.weight}
                      onChange={(e) => update(c.id, { weight: Number(e.target.value) })}
                      className="w-full rounded border border-[#CBD3D3] px-2.5 py-2 text-sm outline-none focus:border-[#2C5A66]"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="mb-0.5 block text-xs text-[#4B585A]">Max Puan</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={c.maxScore}
                      onChange={(e) => update(c.id, { maxScore: Number(e.target.value) })}
                      className="w-full rounded border border-[#CBD3D3] px-2.5 py-2 text-sm outline-none focus:border-[#2C5A66]"
                    />
                  </div>
                </div>
              </div>
              <textarea
                value={c.description}
                onChange={(e) => update(c.id, { description: e.target.value })}
                rows={2}
                placeholder="Claude'a açıklama (bu kriter neyi ölçer?)"
                className="w-full resize-none rounded border border-[#CBD3D3] px-2.5 py-2 text-sm outline-none focus:border-[#2C5A66]"
              />
            </div>
            <button
              type="button"
              onClick={() => remove(c.id)}
              className="mt-1 rounded p-1 text-[#5F6C6E] hover:text-red-500"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))
      )}

      {/* Toplam ağırlık */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={addCriterion}
          className="flex items-center gap-1.5 text-sm text-[#2C5A66] hover:underline"
        >
          <Plus size={14} /> Kriter Ekle
        </button>
        <div
          className={`flex items-center gap-1.5 text-sm font-medium ${
            totalWeight === 100 ? "text-green-600" : "text-[#1C2426]"
          }`}
        >
          Toplam ağırlık: {totalWeight}/100
          {totalWeight === 100 ? "" : ", toplam %100 olmalı"}
        </div>
      </div>
    </div>
  );
}

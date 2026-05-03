"use client";

import { CriteriaList } from "@/components/admin/scenarios/editor/CriteriaList";
import type { AdminScenario } from "@/types/admin";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

interface Props {
  data: AdminScenario;
  onChange: (partial: Partial<AdminScenario>) => void;
}

export function AIConfigSection({ data, onChange }: Props) {
  const [generating, setGenerating] = useState(false);

  async function generatePrompt() {
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/generate-evaluation-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioTitle: data.title,
          npcs: data.npcs.map((n) => ({ name: n.name, role: n.role })),
          deliverable: data.levels.mid.deliverable,
        }),
      });
      const { prompt } = await res.json();
      onChange({ aiConfig: { ...data.aiConfig, evaluationPrompt: prompt } });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section id="ai-ayarlari" className="rounded-xl border border-[#E8E2D4] bg-white p-8">
      <h2 className="font-newsreader mb-6 text-xl font-semibold text-[#1A1A1A]">AI Ayarları</h2>

      <div className="space-y-6">
        {/* Değerlendirme prompt */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-[#1A1A1A]">
              Değerlendirme System Prompt&apos;u
            </label>
            <button
              type="button"
              onClick={generatePrompt}
              disabled={generating || !data.title}
              className="flex items-center gap-1.5 rounded-lg border border-[#E8E2D4] px-3 py-1.5 text-xs text-[#32533B] hover:bg-[#F2EEE6] disabled:opacity-50"
            >
              {generating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              AI Öneri
            </button>
          </div>
          <textarea
            value={data.aiConfig.evaluationPrompt}
            onChange={(e) =>
              onChange({
                aiConfig: { ...data.aiConfig, evaluationPrompt: e.target.value },
              })
            }
            rows={8}
            placeholder={
              "Sen bir kıdemli iş analisti eğitmensin.\n" +
              "Kullanıcının bu senaryodaki performansını değerlendir.\n" +
              "Aşağıdaki kriterlere göre 1-10 arası puan ver..."
            }
            className="w-full resize-y rounded-lg border border-[#E8E2D4] px-3 py-2.5 font-mono text-sm outline-none focus:border-[#32533B]"
            style={{ minHeight: 200 }}
          />
        </div>

        {/* Kriterler */}
        <div>
          <h3 className="mb-3 text-sm font-medium text-[#1A1A1A]">Değerlendirme Kriterleri</h3>
          <CriteriaList
            criteria={data.aiConfig.evaluationCriteria}
            onChange={(evaluationCriteria) =>
              onChange({ aiConfig: { ...data.aiConfig, evaluationCriteria } })
            }
          />
        </div>
      </div>
    </section>
  );
}

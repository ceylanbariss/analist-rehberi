"use client";

import { NPCCard } from "@/components/admin/scenarios/editor/NPCCard";
import { createEmptyNPC, type AdminScenario, type ScenarioNPC } from "@/types/admin";
import { Loader2, Plus, Sparkles, X } from "lucide-react";
import { useState } from "react";

interface Props {
  data: AdminScenario;
  onChange: (partial: Partial<AdminScenario>) => void;
}

export function NPCSection({ data, onChange }: Props) {
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTargetId, setAiTargetId] = useState<string | null>(null);
  const [aiDescription, setAiDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  function addNPC() {
    onChange({ npcs: [...data.npcs, createEmptyNPC()] });
  }

  function updateNPC(id: string, npc: ScenarioNPC) {
    onChange({ npcs: data.npcs.map((n) => (n.id === id ? npc : n)) });
  }

  function deleteNPC(id: string) {
    onChange({ npcs: data.npcs.filter((n) => n.id !== id) });
  }

  function openAIModal(npcId: string) {
    setAiTargetId(npcId);
    setAiDescription("");
    setAiModalOpen(true);
  }

  async function generateNPC() {
    if (!aiDescription.trim() || !aiTargetId) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/admin/generate-npc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: aiDescription }),
      });
      const generated = await res.json();
      onChange({
        npcs: data.npcs.map((n) =>
          n.id === aiTargetId
            ? {
                ...n,
                name: generated.name ?? n.name,
                role: generated.role ?? n.role,
                personality: generated.personality ?? n.personality,
                tone: generated.tone ?? n.tone,
                typicalPhrases: generated.typicalPhrases ?? n.typicalPhrases,
                systemPrompt: generated.systemPrompt ?? n.systemPrompt,
                avatar: {
                  ...n.avatar,
                  initials: generated.name
                    ? generated.name
                        .split(" ")
                        .map((w: string) => w[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)
                    : n.avatar.initials,
                },
              }
            : n
        ),
      });
      setAiModalOpen(false);
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <section
      id="npc-kadrosu"
      className="scroll-mt-32 rounded-md border border-[#CBD3D3] bg-white p-4 sm:p-8 lg:scroll-mt-6"
    >
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-[#1C2426]">Kişiler</h2>
        <button
          type="button"
          onClick={addNPC}
          className="flex items-center gap-1.5 rounded bg-[#2C5A66] px-3 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          <Plus size={14} /> Kişi ekle
        </button>
      </div>

      {data.npcs.length === 0 ? (
        <div className="rounded border border-dashed border-[#9CA8A9] py-10 text-center">
          <p className="text-sm text-[#4B585A]">
            Henüz karakter eklenmedi. &quot;+ Kişi ekle&quot; ile başla.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.npcs.map((npc) => (
            <NPCCard
              key={npc.id}
              npc={npc}
              onChange={(updated) => updateNPC(npc.id, updated)}
              onDelete={() => deleteNPC(npc.id)}
              onAIGenerate={openAIModal}
            />
          ))}
        </div>
      )}

      {/* AI Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-md border border-[#CBD3D3] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-[#1C2426]">
                <Sparkles size={16} className="text-[#1C2426]" />
                AI ile NPC Oluştur
              </h3>
              <button
                onClick={() => setAiModalOpen(false)}
                className="rounded p-1 text-[#5F6C6E] hover:bg-[#DCE2E1]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mb-3 text-sm text-[#4B585A]">Bu karakter nasıl biri? Kısaca tarif et.</p>
            <textarea
              rows={4}
              value={aiDescription}
              onChange={(e) => setAiDescription(e.target.value)}
              placeholder="Sabırsız, teknolojiden anlamayan, müşteri tarafı temsil eden biri"
              className="mb-4 w-full resize-none rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAiModalOpen(false)}
                className="rounded border border-[#CBD3D3] px-4 py-2 text-sm text-[#4B585A] hover:bg-[#DCE2E1]"
              >
                İptal
              </button>
              <button
                onClick={generateNPC}
                disabled={!aiDescription.trim() || aiLoading}
                className="flex items-center gap-2 rounded bg-[#1C2426] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {aiLoading && <Loader2 size={13} className="animate-spin" />}
                Oluştur
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

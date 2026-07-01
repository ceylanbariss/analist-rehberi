"use client";

import type { ScenarioNPC } from "@/types/admin";
import { ChevronDown, ChevronUp, Trash2, X } from "lucide-react";
import { useState } from "react";

const AVATAR_COLORS = [
  "#32533B",
  "#4A6B52",
  "#5C7BC7",
  "#7B5CC7",
  "#C75C7B",
  "#5CC77B",
  "#C7A55C",
  "#5CC7C7",
];

interface Props {
  npc: ScenarioNPC;
  onChange: (npc: ScenarioNPC) => void;
  onDelete: () => void;
  onAIGenerate: (npcId: string) => void;
}

export function NPCCard({ npc, onChange, onDelete, onAIGenerate }: Props) {
  const [open, setOpen] = useState(true);
  const [phraseInput, setPhraseInput] = useState("");

  function update(partial: Partial<ScenarioNPC>) {
    onChange({ ...npc, ...partial });
  }

  function addPhrase() {
    if (!phraseInput.trim()) return;
    update({ typicalPhrases: [...npc.typicalPhrases, phraseInput.trim()] });
    setPhraseInput("");
  }

  function removePhrase(i: number) {
    update({ typicalPhrases: npc.typicalPhrases.filter((_, idx) => idx !== i) });
  }

  return (
    <div className="rounded-lg border border-[#E8E2D4] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          className="flex items-center gap-2 text-sm font-medium text-[#1A1A1A]"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: npc.avatar.color }}
          >
            {npc.avatar.initials || "?"}
          </span>
          <span>
            {npc.name || "(isimsiz)"}{" "}
            {npc.role && <span className="font-normal text-[#767676]">— {npc.role}</span>}
          </span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded p-1 text-[#A0A0A0] hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {open && (
        <div className="space-y-4 border-t border-[#E8E2D4] p-4">
          {/* İsim + Rol + Baş harfler */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#767676]">İsim</label>
              <input
                type="text"
                value={npc.name}
                onChange={(e) => update({ name: e.target.value })}
                placeholder="Ahmet Yılmaz"
                className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#767676]">Rol</label>
              <input
                type="text"
                value={npc.role}
                onChange={(e) => update({ role: e.target.value })}
                placeholder="Proje Yöneticisi"
                className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#767676]">Baş Harfler</label>
              <input
                type="text"
                value={npc.avatar.initials}
                maxLength={2}
                onChange={(e) =>
                  update({ avatar: { ...npc.avatar, initials: e.target.value.toUpperCase() } })
                }
                placeholder="AY"
                className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#767676]">Avatar Rengi</label>
              <div className="flex items-center gap-1.5 pt-0.5">
                {AVATAR_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => update({ avatar: { ...npc.avatar, color: c } })}
                    style={{ backgroundColor: c }}
                    className={`h-5 w-5 rounded-full transition-transform ${
                      npc.avatar.color === c ? "scale-125 ring-2 ring-[#32533B] ring-offset-1" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Kişilik */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[#767676]">Kişilik</label>
            <textarea
              value={npc.personality}
              onChange={(e) => update({ personality: e.target.value })}
              rows={2}
              placeholder="Deadline baskısı yüksek, sonuç odaklı"
              className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
            />
          </div>

          {/* Ton */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[#767676]">İletişim Tonu</label>
            <textarea
              value={npc.tone}
              onChange={(e) => update({ tone: e.target.value })}
              rows={2}
              placeholder="Direkt, resmi-yarı resmi, aceleci"
              className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
            />
          </div>

          {/* Tipik Replikler */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[#767676]">Tipik Replikler</label>
            <div className="mb-2 flex flex-wrap gap-2">
              {npc.typicalPhrases.map((p, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1 rounded-full bg-[#F2EEE6] px-2.5 py-1 text-xs text-[#1A1A1A]"
                >
                  {p}
                  <button type="button" onClick={() => removePhrase(i)}>
                    <X size={11} className="text-[#A0A0A0]" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={phraseInput}
                onChange={(e) => setPhraseInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addPhrase())}
                placeholder="Yeni replik ekle ve Enter'a bas"
                className="flex-1 rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
              />
              <button
                type="button"
                onClick={addPhrase}
                className="rounded-lg border border-[#E8E2D4] px-3 py-2 text-xs text-[#32533B] hover:bg-[#F2EEE6]"
              >
                Ekle
              </button>
            </div>
          </div>

          {/* System Prompt */}
          <div>
            <label className="mb-1 block text-xs font-medium text-[#767676]">
              AI System Prompt
            </label>
            <textarea
              value={npc.systemPrompt}
              onChange={(e) => update({ systemPrompt: e.target.value })}
              rows={5}
              placeholder={
                "Sen TechCorp A.Ş.'nin proje yöneticisisin.\nDeadline'lar konusunda baskıcısın..."
              }
              className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 font-mono text-sm outline-none focus:border-[#32533B]"
            />
          </div>

          {/* Aksiyonlar */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onAIGenerate(npc.id)}
              className="flex items-center gap-1.5 rounded-lg border border-[#E8E2D4] px-3 py-2 text-xs text-[#32533B] hover:bg-[#F2EEE6]"
            >
              🔄 AI ile Oluştur
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import type { AdminScenario } from "@/types/admin";

interface NavItem {
  id: string;
  label: string;
}

const NAV: NavItem[] = [
  { id: "genel-bilgiler", label: "Genel bilgiler" },
  { id: "npc-kadrosu", label: "Kişiler" },
  {
    id: "seviye-stajyer",
    label: "Stajyer seviyesi",
  },
  {
    id: "seviye-mid",
    label: "Mid seviyesi",
  },
  {
    id: "seviye-senior",
    label: "Senior seviyesi",
  },
  { id: "ai-ayarlari", label: "Yapay zekâ ayarları" },
  { id: "onizleme-yayinla", label: "Önizle ve yayınla" },
];

function sectionStatus(id: string, s: AdminScenario): "ok" | "partial" | "empty" {
  switch (id) {
    case "genel-bilgiler":
      if (s.title && s.sector && s.description) return "ok";
      if (s.title || s.sector) return "partial";
      return "empty";
    case "npc-kadrosu":
      if (s.npcs.length >= 2) return "ok";
      if (s.npcs.length > 0) return "partial";
      return "empty";
    case "seviye-stajyer":
    case "seviye-mid":
    case "seviye-senior": {
      const key = id.replace("seviye-", "") as "stajyer" | "mid" | "senior";
      const lv = s.levels[key];
      if (lv.briefing && lv.objective && lv.blocks.length > 0 && lv.deliverable.title) return "ok";
      if (lv.briefing || lv.blocks.length > 0) return "partial";
      return "empty";
    }
    case "ai-ayarlari":
      if (s.aiConfig.evaluationPrompt && s.aiConfig.evaluationCriteria.length > 0) return "ok";
      if (s.aiConfig.evaluationPrompt) return "partial";
      return "empty";
    default:
      return "empty";
  }
}

const STATUS = {
  ok: { label: "Tamam", dot: "bg-[#2C5A66]" },
  partial: { label: "Eksik var", dot: "bg-[#C98A2B]" },
  empty: { label: "Boş", dot: "border border-[#9CA8A9]" },
};

interface Props {
  scenario: AdminScenario;
  activeSection: string;
  saving: boolean;
  onSave: () => void;
}

export function EditorSidebar({ scenario, activeSection, saving, onSave }: Props) {
  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div className="sticky top-14 z-20 -mx-4 flex gap-3 border-b border-[#CBD3D3] bg-[#E9EDEC] px-4 py-3 sm:-mx-6 sm:px-6 lg:hidden">
        <select
          aria-label="Bölüme git"
          value={activeSection}
          onChange={(e) => scrollTo(e.target.value)}
          className="h-11 min-w-0 flex-1 rounded border border-[#CBD3D3] bg-white px-3"
        >
          {NAV.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} ({STATUS[sectionStatus(item.id, scenario)].label})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="h-11 rounded bg-[#1C2426] px-4 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? "Kaydediliyor" : "Kaydet"}
        </button>
      </div>
      <nav className="sticky top-8 hidden w-56 shrink-0 lg:block">
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const status = sectionStatus(item.id, scenario);
            const isActive = activeSection === item.id;
            return (
              <li key={`${item.id}-${item.label}`}>
                <button
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={`flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? "bg-white font-medium text-[#2C5A66]"
                      : "text-[#4B585A] hover:bg-white hover:text-[#2C5A66]"
                  }`}
                >
                  <span className="flex-1 truncate">{item.label}</span>
                  <span
                    title={STATUS[status].label}
                    className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${STATUS[status].dot}`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

"use client";

import type { AdminScenario } from "@/types/admin";

interface NavItem {
  id: string;
  label: string;
  emoji: string;
  children?: { id: string; label: string }[];
}

const NAV: NavItem[] = [
  { id: "genel-bilgiler", label: "Genel Bilgiler", emoji: "📋" },
  { id: "npc-kadrosu", label: "NPC Kadrosu", emoji: "👥" },
  {
    id: "seviye-stajyer",
    label: "Stajyer Seviyesi",
    emoji: "📧",
    children: [
      { id: "seviye-stajyer", label: "Brifing" },
      { id: "seviye-stajyer", label: "Timeline" },
      { id: "seviye-stajyer", label: "Deliverable" },
      { id: "seviye-stajyer", label: "Pressure Event" },
      { id: "seviye-stajyer", label: "Dokümanlar" },
    ],
  },
  {
    id: "seviye-mid",
    label: "Mid Seviyesi",
    emoji: "📧",
    children: [
      { id: "seviye-mid", label: "Brifing" },
      { id: "seviye-mid", label: "Timeline" },
      { id: "seviye-mid", label: "Deliverable" },
      { id: "seviye-mid", label: "Pressure Event" },
      { id: "seviye-mid", label: "Dokümanlar" },
    ],
  },
  {
    id: "seviye-senior",
    label: "Senior Seviyesi",
    emoji: "📧",
    children: [
      { id: "seviye-senior", label: "Brifing" },
      { id: "seviye-senior", label: "Timeline" },
      { id: "seviye-senior", label: "Deliverable" },
      { id: "seviye-senior", label: "Pressure Event" },
      { id: "seviye-senior", label: "Dokümanlar" },
    ],
  },
  { id: "ai-ayarlari", label: "AI Ayarları", emoji: "🤖" },
  { id: "onizleme-yayinla", label: "Önizleme & Yayınla", emoji: "🔍" },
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

const STATUS_ICONS = { ok: "✅", partial: "⚠️", empty: "⬜" };

interface Props {
  scenario: AdminScenario;
  activeSection: string;
}

export function EditorSidebar({ scenario, activeSection }: Props) {
  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <nav className="sticky top-6 w-56 shrink-0">
      <ul className="space-y-0.5">
        {NAV.map((item) => {
          const status = sectionStatus(item.id, scenario);
          const isActive = activeSection === item.id;
          return (
            <li key={`${item.id}-${item.label}`}>
              <button
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  isActive
                    ? "border-l-2 border-[#C77B5C] bg-white font-medium text-[#32533B]"
                    : "text-[#4A4A4A] hover:bg-white hover:text-[#32533B]"
                }`}
              >
                <span className="text-sm">{item.emoji}</span>
                <span className="flex-1 truncate">{item.label}</span>
                <span className="text-xs">{STATUS_ICONS[status]}</span>
              </button>
              {item.children && (
                <ul className="ml-6 mt-0.5 space-y-0.5">
                  {item.children.map((child, ci) => (
                    <li key={ci}>
                      <button
                        type="button"
                        onClick={() => scrollTo(item.id)}
                        className="w-full rounded px-3 py-1.5 text-left text-xs text-[#767676] hover:text-[#32533B]"
                      >
                        ├─ {child.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

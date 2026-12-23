"use client";

import type { AdminScenario } from "@/types/admin";

interface CheckItem {
  label: string;
  ok: boolean;
}

function getChecklist(s: AdminScenario): CheckItem[] {
  const generalOk = !!s.title && !!s.sector && !!s.description && !!s.company.name;
  const npcOk = s.npcs.length >= 2;

  return [
    { label: "Genel bilgiler dolduruldu", ok: generalOk },
    { label: "En az 2 kişi eklendi", ok: npcOk },
    ...[
      ["stajyer", "Stajyer"] as const,
      ["mid", "Mid"] as const,
      ["senior", "Senior"] as const,
    ].map(([key, label]) => {
      const lv = s.levels[key];
      const ok = !!lv.briefing && !!lv.objective && lv.blocks.length > 0 && !!lv.deliverable.title;
      return { label: `${label} seviyesi tamamlandı`, ok };
    }),
    {
      label: "Yapay zekâ değerlendirme talimatı yazıldı",
      ok: !!s.aiConfig.evaluationPrompt,
    },
    {
      label: `Değerlendirme kriterleri ağırlık toplamı: ${s.aiConfig.evaluationCriteria.reduce(
        (a, c) => a + c.weight,
        0
      )}/100`,
      ok: s.aiConfig.evaluationCriteria.reduce((a, c) => a + c.weight, 0) === 100,
    },
  ];
}

interface Props {
  scenario: AdminScenario;
}

export function CompletionChecklist({ scenario }: Props) {
  const items = getChecklist(scenario);
  const done = items.filter((i) => i.ok).length;
  const pct = Math.round((done / items.length) * 100);

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div>
        <div className="mb-1 flex justify-between text-sm">
          <span className="font-medium text-[#1C2426]">Tamamlanma</span>
          <span className={pct === 100 ? "font-semibold text-green-600" : "text-[#4B585A]"}>
            %{pct}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCE2E1]">
          <div
            className="h-2 rounded-full bg-[#2C5A66] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Checklist */}
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2 text-sm">
            <span className={item.ok ? "text-green-500" : "text-[#1C2426]"}>
              <span
                className={`block h-2.5 w-2.5 rounded-full ${item.ok ? "bg-[#2C5A66]" : "bg-[#C98A2B]"}`}
                title={item.ok ? "Tamam" : "Eksik"}
              />
            </span>
            <span className={item.ok ? "text-[#1C2426]" : "text-[#4B585A]"}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function isScenarioComplete(s: AdminScenario): boolean {
  const generalOk = !!s.title && !!s.sector && !!s.description && !!s.company.name;
  const npcOk = s.npcs.length >= 2;
  const levelsOk = (["stajyer", "mid", "senior"] as const).every((key) => {
    const lv = s.levels[key];
    return !!lv.briefing && !!lv.objective && lv.blocks.length > 0 && !!lv.deliverable.title;
  });
  const aiOk =
    !!s.aiConfig.evaluationPrompt &&
    s.aiConfig.evaluationCriteria.reduce((a, c) => a + c.weight, 0) === 100;
  return generalOk && npcOk && levelsOk && aiOk;
}

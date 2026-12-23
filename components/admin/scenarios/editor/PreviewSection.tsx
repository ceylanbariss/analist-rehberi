"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import {
  CompletionChecklist,
  isScenarioComplete,
} from "@/components/admin/scenarios/editor/CompletionChecklist";
import type { AdminScenario, ScenarioStatus } from "@/types/admin";
import { ExternalLink } from "lucide-react";

interface Props {
  scenario: AdminScenario;
  saving: boolean;
  onSave: () => void;
  onPublish: () => void;
  onStatusChange: (s: ScenarioStatus) => void;
}

export function PreviewSection({ scenario, saving, onSave, onPublish, onStatusChange }: Props) {
  const { role } = useAdminAuth();
  const complete = isScenarioComplete(scenario);

  const statusOptions: { value: ScenarioStatus; label: string }[] =
    role === "admin"
      ? [
          { value: "draft", label: "Taslak" },
          { value: "review", label: "İnceleniyor" },
          { value: "published", label: "Yayınlandı" },
          { value: "archived", label: "Arşiv" },
        ]
      : [
          { value: "draft", label: "Taslak" },
          { value: "review", label: "İncelemeye Gönder" },
        ];

  return (
    <section
      id="onizleme-yayinla"
      className="scroll-mt-32 rounded-md border border-[#CBD3D3] bg-white p-4 sm:p-8 lg:scroll-mt-6"
    >
      <h2 className="mb-6 text-xl font-semibold text-[#1C2426]">Önizleme & Yayınla</h2>

      <div className="space-y-8">
        {/* Tamamlanma Kontrolü */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-[#4B585A]">Tamamlanma Kontrolü</h3>
          <CompletionChecklist scenario={scenario} />
        </div>

        {/* Önizleme butonları */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-[#4B585A]">Önizleme</h3>
          <div className="flex flex-wrap gap-2">
            {(["stajyer", "mid", "senior"] as const).map((l) => (
              <a
                key={l}
                href={`/simulasyon/${scenario.slug ?? scenario.id}/${l}?preview=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded border border-[#CBD3D3] px-4 py-2 text-sm capitalize text-[#2C5A66] hover:bg-[#DCE2E1]"
              >
                <ExternalLink size={13} />
                {l === "stajyer" ? "Stajyer" : l === "mid" ? "Mid" : "Senior"} Önizle
              </a>
            ))}
          </div>
        </div>

        {/* Durum + Kaydet + Yayınla */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-[#4B585A]">Durum</h3>
          <select
            value={scenario.status}
            onChange={(e) => onStatusChange(e.target.value as ScenarioStatus)}
            className="mb-4 rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
          >
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="rounded bg-[#2C5A66] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </button>

            {role === "admin" && (
              <button
                type="button"
                onClick={onPublish}
                disabled={!complete || saving}
                title={!complete ? "Yayınlamak için tüm alanları doldurun" : undefined}
                className="rounded bg-[#1C2426] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40"
              >
                Yayınla
              </button>
            )}
          </div>

          {!complete && (
            <p className="mt-2 text-xs text-[#5F6C6E]">Yayınlamak için tüm alanları tamamlayın.</p>
          )}
        </div>
      </div>
    </section>
  );
}

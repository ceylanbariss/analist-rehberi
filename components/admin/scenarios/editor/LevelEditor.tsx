"use client";

import { ArtefactSection } from "@/components/admin/scenarios/editor/ArtefactSection";
import { DeliverableEditor } from "@/components/admin/scenarios/editor/DeliverableEditor";
import { PressureEventEditor } from "@/components/admin/scenarios/editor/PressureEventEditor";
import { TimelineBlockList } from "@/components/admin/scenarios/editor/TimelineBlockList";
import type { LevelContent, ScenarioNPC } from "@/types/admin";

const LEVEL_LABELS = { stajyer: "Stajyer", mid: "Mid", senior: "Senior" };

interface Props {
  levelKey: "stajyer" | "mid" | "senior";
  content: LevelContent;
  npcs: ScenarioNPC[];
  onChange: (c: LevelContent) => void;
}

export function LevelEditor({ levelKey, content, npcs, onChange }: Props) {
  function update(partial: Partial<LevelContent>) {
    onChange({ ...content, ...partial });
  }

  const label = LEVEL_LABELS[levelKey];

  return (
    <section id={`seviye-${levelKey}`} className="rounded-xl border border-[#E8E2D4] bg-white p-8">
      <h2 className="font-newsreader mb-6 text-xl font-semibold text-[#1A1A1A]">
        {label} Seviyesi
      </h2>

      <div className="space-y-8">
        {/* Brifing */}
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#767676]">
            Brifing
          </h3>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">
                Gün Başı Brifing
              </label>
              <textarea
                value={content.briefing}
                onChange={(e) => update({ briefing: e.target.value })}
                rows={5}
                placeholder={`Bugün ${label} olarak TechCorp A.Ş.'nin BA ekibinde bir gün geçireceksin...`}
                className="w-full resize-y rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Günün Hedefi</label>
              <input
                type="text"
                value={content.objective}
                onChange={(e) => update({ objective: e.target.value })}
                placeholder="Paydaşlara verilecek bir öneri dokümanı hazırla"
                className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
              />
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#767676]">
            Timeline Blokları
          </h3>
          <TimelineBlockList
            blocks={content.blocks}
            npcs={npcs}
            onChange={(blocks) => update({ blocks })}
          />
        </div>

        {/* Deliverable */}
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#767676]">
            Beklenen Çıktı (Deliverable)
          </h3>
          <DeliverableEditor
            deliverable={content.deliverable}
            onChange={(deliverable) => update({ deliverable })}
          />
        </div>

        {/* Pressure Event */}
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#767676]">
            Baskı Olayı (Pressure Event)
          </h3>
          <PressureEventEditor
            event={content.pressureEvent}
            npcs={npcs}
            onChange={(pressureEvent) => update({ pressureEvent })}
          />
        </div>

        {/* Documents / Artefacts */}
        <div>
          <ArtefactSection
            documents={content.documents ?? []}
            onChange={(documents) => update({ documents })}
          />
        </div>
      </div>
    </section>
  );
}

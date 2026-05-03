"use client";

import type { ScenarioNPC, TimelineBlock } from "@/types/admin";

interface Props {
  block: TimelineBlock;
  npcs: ScenarioNPC[];
  onChange: (b: TimelineBlock) => void;
}

export function MeetingBlock({ block, npcs, onChange }: Props) {
  const c = block.content;
  function update(partial: Partial<typeof c>) {
    onChange({ ...block, content: { ...c, ...partial } });
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">
          Toplantıyı İsteyen NPC
        </label>
        <select
          value={c.npcId ?? ""}
          onChange={(e) => update({ npcId: e.target.value })}
          className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        >
          <option value="">Seç...</option>
          {npcs.map((n) => (
            <option key={n.id} value={n.id}>
              {n.name} — {n.role}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Toplantı Konusu</label>
        <input
          type="text"
          value={c.meetingTopic ?? ""}
          onChange={(e) => update({ meetingTopic: e.target.value })}
          placeholder="Sprint planlama toplantısı"
          className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Açıklama</label>
        <textarea
          value={c.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={2}
          placeholder="Toplantı hakkında kısa bilgi..."
          className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Önerilen Saat</label>
          <input
            type="text"
            value={c.proposedTime ?? ""}
            onChange={(e) => update({ proposedTime: e.target.value })}
            placeholder="14:00"
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Gecikme (saniye)</label>
          <input
            type="number"
            min={0}
            value={block.triggerDelay}
            onChange={(e) => onChange({ ...block, triggerDelay: Number(e.target.value) })}
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          />
        </div>
      </div>
    </div>
  );
}

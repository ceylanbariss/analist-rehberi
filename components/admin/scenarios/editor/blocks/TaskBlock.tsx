"use client";

import type { BlockPriority, TimelineBlock } from "@/types/admin";

interface Props {
  block: TimelineBlock;
  onChange: (b: TimelineBlock) => void;
}

export function TaskBlock({ block, onChange }: Props) {
  const c = block.content;
  function update(partial: Partial<typeof c>) {
    onChange({ ...block, content: { ...c, ...partial } });
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Görev Başlığı</label>
        <input
          type="text"
          value={c.subject ?? ""}
          onChange={(e) => update({ subject: e.target.value })}
          placeholder="Paydaş analizi hazırla"
          className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Görev Açıklaması</label>
        <textarea
          value={c.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={3}
          placeholder="Görev detayları..."
          className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Öncelik</label>
          <select
            value={c.priority ?? "medium"}
            onChange={(e) => update({ priority: e.target.value as BlockPriority })}
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          >
            <option value="low">Düşük</option>
            <option value="medium">Normal</option>
            <option value="high">Yüksek</option>
            <option value="urgent">Acil</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Deadline (saat)</label>
          <input
            type="text"
            value={c.taskDeadline ?? ""}
            onChange={(e) => update({ taskDeadline: e.target.value })}
            placeholder="17:00"
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Gecikme (sn)</label>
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

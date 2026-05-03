"use client";

import type { AlertLevel, TimelineBlock } from "@/types/admin";

interface Props {
  block: TimelineBlock;
  onChange: (b: TimelineBlock) => void;
}

export function AlertBlock({ block, onChange }: Props) {
  const c = block.content;
  function update(partial: Partial<typeof c>) {
    onChange({ ...block, content: { ...c, ...partial } });
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Uyarı Başlığı</label>
          <input
            type="text"
            value={c.subject ?? ""}
            onChange={(e) => update({ subject: e.target.value })}
            placeholder="Sistem bakımı"
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Seviye</label>
          <select
            value={c.alertLevel ?? "info"}
            onChange={(e) => update({ alertLevel: e.target.value as AlertLevel })}
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          >
            <option value="info">Bilgi</option>
            <option value="warning">Uyarı</option>
            <option value="critical">Kritik</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Açıklama</label>
        <textarea
          value={c.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={3}
          placeholder="Sistem uyarısı açıklaması..."
          className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Gecikme (saniye)</label>
        <input
          type="number"
          min={0}
          value={block.triggerDelay}
          onChange={(e) => onChange({ ...block, triggerDelay: Number(e.target.value) })}
          className="w-32 rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
    </div>
  );
}

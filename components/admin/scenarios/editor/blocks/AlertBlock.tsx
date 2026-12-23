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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4B585A]">Uyarı Başlığı</label>
          <input
            type="text"
            value={c.subject ?? ""}
            onChange={(e) => update({ subject: e.target.value })}
            placeholder="Sistem bakımı"
            className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4B585A]">Seviye</label>
          <select
            value={c.alertLevel ?? "info"}
            onChange={(e) => update({ alertLevel: e.target.value as AlertLevel })}
            className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
          >
            <option value="info">Bilgi</option>
            <option value="warning">Uyarı</option>
            <option value="critical">Kritik</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#4B585A]">Açıklama</label>
        <textarea
          value={c.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={3}
          placeholder="Sistem uyarısı açıklaması..."
          className="w-full resize-none rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#4B585A]">Gecikme (saniye)</label>
        <input
          type="number"
          min={0}
          value={block.triggerDelay}
          onChange={(e) => onChange({ ...block, triggerDelay: Number(e.target.value) })}
          className="w-32 rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
        />
      </div>
    </div>
  );
}

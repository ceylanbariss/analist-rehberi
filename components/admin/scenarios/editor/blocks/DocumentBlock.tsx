"use client";

import type { TimelineBlock } from "@/types/admin";

interface Props {
  block: TimelineBlock;
  onChange: (b: TimelineBlock) => void;
}

export function DocumentBlock({ block, onChange }: Props) {
  const c = block.content;
  function update(partial: Partial<typeof c>) {
    onChange({ ...block, content: { ...c, ...partial } });
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4B585A]">Doküman Adı</label>
          <input
            type="text"
            value={c.subject ?? ""}
            onChange={(e) => update({ subject: e.target.value })}
            placeholder="Q3 Raporu.xlsx"
            className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4B585A]">Doküman Tipi</label>
          <select
            value={c.documentType ?? "rapor"}
            onChange={(e) => update({ documentType: e.target.value })}
            className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
          >
            <option value="rapor">Rapor</option>
            <option value="tablo">Tablo</option>
            <option value="grafik">Grafik</option>
            <option value="email-zinciri">E-posta Zinciri</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#4B585A]">
          Doküman İçeriği / Özeti
        </label>
        <textarea
          value={c.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={4}
          placeholder="Doküman içeriği veya özeti..."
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

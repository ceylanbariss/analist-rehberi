"use client";

import type { ScenarioNPC, TimelineBlock } from "@/types/admin";

interface Props {
  block: TimelineBlock;
  npcs: ScenarioNPC[];
  onChange: (b: TimelineBlock) => void;
}

export function EmailBlock({ block, npcs, onChange }: Props) {
  const c = block.content;
  function update(partial: Partial<typeof c>) {
    onChange({ ...block, content: { ...c, ...partial } });
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">Gönderen NPC</label>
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
          <label className="mb-1 block text-xs font-medium text-[#767676]">Öncelik</label>
          <select
            value={c.priority ?? "medium"}
            onChange={(e) => update({ priority: e.target.value as typeof c.priority })}
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          >
            <option value="low">Düşük</option>
            <option value="medium">Normal</option>
            <option value="high">Yüksek</option>
            <option value="urgent">Acil</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">Konu</label>
        <input
          type="text"
          value={c.subject ?? ""}
          onChange={(e) => update({ subject: e.target.value })}
          placeholder="E-posta konusu"
          className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#767676]">İçerik</label>
        <textarea
          value={c.body}
          onChange={(e) => update({ body: e.target.value })}
          rows={4}
          placeholder="E-posta içeriği..."
          className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`resp-${block.id}`}
          checked={c.requiresResponse ?? false}
          onChange={(e) => update({ requiresResponse: e.target.checked })}
          className="accent-[#32533B]"
        />
        <label htmlFor={`resp-${block.id}`} className="text-xs text-[#767676]">
          Cevap gerektirir
        </label>
      </div>
      {c.requiresResponse && (
        <div>
          <label className="mb-1 block text-xs font-medium text-[#767676]">
            Cevap yönlendirmesi
          </label>
          <textarea
            value={c.responsePrompt ?? ""}
            onChange={(e) => update({ responsePrompt: e.target.value })}
            rows={2}
            placeholder="Kullanıcıya nasıl cevap vermesi gerektiğini yönlendir..."
            className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
          />
        </div>
      )}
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

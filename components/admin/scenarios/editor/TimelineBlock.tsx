"use client";

import { AlertBlock } from "@/components/admin/scenarios/editor/blocks/AlertBlock";
import { DocumentBlock } from "@/components/admin/scenarios/editor/blocks/DocumentBlock";
import { EmailBlock } from "@/components/admin/scenarios/editor/blocks/EmailBlock";
import { MeetingBlock } from "@/components/admin/scenarios/editor/blocks/MeetingBlock";
import { SlackBlock } from "@/components/admin/scenarios/editor/blocks/SlackBlock";
import { TaskBlock } from "@/components/admin/scenarios/editor/blocks/TaskBlock";
import type { BlockType, ScenarioNPC, TimelineBlock as TBlock } from "@/types/admin";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronUp, GripVertical, Trash2 } from "lucide-react";

const BLOCK_META: Record<BlockType, { label: string }> = {
  email: { label: "E-posta" },
  slack_message: { label: "Slack mesajı" },
  meeting_request: { label: "Toplantı talebi" },
  document: { label: "Doküman" },
  system_alert: { label: "Sistem uyarısı" },
  task: { label: "Görev atama" },
};

function npcLabel(npcs: ScenarioNPC[], npcId?: string) {
  if (!npcId) return "";
  const n = npcs.find((x) => x.id === npcId);
  return n ? `${n.name}` : "";
}

interface Props {
  block: TBlock;
  npcs: ScenarioNPC[];
  onChange: (b: TBlock) => void;
  onDelete: () => void;
}

export function TimelineBlockCard({ block, npcs, onChange, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const meta = BLOCK_META[block.type];
  const collapsed = block.collapsed ?? false;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded border bg-white ${isDragging ? "border-[#2C5A66] shadow-lg" : "border-[#CBD3D3]"}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none text-[#9CA8A9] hover:text-[#4B585A] active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>

        <button
          type="button"
          className="flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-x-2 text-left"
          onClick={() => onChange({ ...block, collapsed: !collapsed })}
        >
          <span className="text-sm font-semibold">{meta.label}</span>
          {block.content.npcId && (
            <span className="text-xs text-[#5F6C6E]">{npcLabel(npcs, block.content.npcId)}</span>
          )}
          {block.content.subject && (
            <span className="w-full truncate text-xs text-[#5F6C6E]">{block.content.subject}</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...block, collapsed: !collapsed })}
          aria-label={collapsed ? "Aç" : "Kapat"}
          className="grid h-10 w-9 flex-shrink-0 place-items-center rounded text-[#5F6C6E] hover:bg-[#DCE2E1]"
        >
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Bloğu sil"
          className="grid h-10 w-9 flex-shrink-0 place-items-center rounded text-[#5F6C6E] hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Body */}
      {!collapsed && (
        <div className="border-t border-[#CBD3D3] p-4">
          {block.type === "email" && <EmailBlock block={block} npcs={npcs} onChange={onChange} />}
          {block.type === "slack_message" && (
            <SlackBlock block={block} npcs={npcs} onChange={onChange} />
          )}
          {block.type === "meeting_request" && (
            <MeetingBlock block={block} npcs={npcs} onChange={onChange} />
          )}
          {block.type === "document" && <DocumentBlock block={block} onChange={onChange} />}
          {block.type === "system_alert" && <AlertBlock block={block} onChange={onChange} />}
          {block.type === "task" && <TaskBlock block={block} onChange={onChange} />}
        </div>
      )}
    </div>
  );
}

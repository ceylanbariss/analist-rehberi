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

const BLOCK_META: Record<BlockType, { emoji: string; label: string }> = {
  email: { emoji: "📧", label: "E-POSTA" },
  slack_message: { emoji: "💬", label: "SLACK MESAJI" },
  meeting_request: { emoji: "📅", label: "TOPLANTI TALEBİ" },
  document: { emoji: "📄", label: "DOKÜMAN" },
  system_alert: { emoji: "🚨", label: "SİSTEM UYARISI" },
  task: { emoji: "📋", label: "GÖREV ATAMA" },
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
      className={`rounded-lg border bg-white ${isDragging ? "border-[#32533B] shadow-lg" : "border-[#E8E2D4]"}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-3">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none text-[#C8C0B0] hover:text-[#767676] active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>

        <button
          type="button"
          className="flex flex-1 items-center gap-2 text-left"
          onClick={() => onChange({ ...block, collapsed: !collapsed })}
        >
          <span className="text-base">{meta.emoji}</span>
          <span className="text-xs font-semibold tracking-wider text-[#767676]">{meta.label}</span>
          {block.content.npcId && (
            <span className="text-xs text-[#A0A0A0]">• {npcLabel(npcs, block.content.npcId)}</span>
          )}
          {block.content.subject && (
            <span className="truncate text-xs text-[#A0A0A0]">• {block.content.subject}</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...block, collapsed: !collapsed })}
          className="rounded p-1 text-[#A0A0A0] hover:bg-[#F2EEE6]"
        >
          {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded p-1 text-[#A0A0A0] hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Body */}
      {!collapsed && (
        <div className="border-t border-[#E8E2D4] p-4">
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

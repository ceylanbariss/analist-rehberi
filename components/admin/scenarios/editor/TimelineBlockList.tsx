"use client";

import { BlockTypeSelector } from "@/components/admin/scenarios/editor/BlockTypeSelector";
import { TimelineBlockCard } from "@/components/admin/scenarios/editor/TimelineBlock";
import {
  createEmptyBlock,
  type BlockType,
  type ScenarioNPC,
  type TimelineBlock,
} from "@/types/admin";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { useState } from "react";

interface Props {
  blocks: TimelineBlock[];
  npcs: ScenarioNPC[];
  onChange: (blocks: TimelineBlock[]) => void;
}

export function TimelineBlockList({ blocks, npcs, onChange }: Props) {
  const [showSelector, setShowSelector] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = blocks.findIndex((b) => b.id === active.id);
    const newIdx = blocks.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(blocks, oldIdx, newIdx).map((b, i) => ({
      ...b,
      order: i,
    }));
    onChange(reordered);
  }

  function addBlock(type: BlockType) {
    const newBlock = createEmptyBlock(type);
    newBlock.order = blocks.length;
    newBlock.collapsed = false;
    const updated = blocks.map((b) => ({ ...b, collapsed: true }));
    onChange([...updated, newBlock]);
    setShowSelector(false);
  }

  function updateBlock(id: string, updated: TimelineBlock) {
    onChange(blocks.map((b) => (b.id === id ? updated : b)));
  }

  function deleteBlock(id: string) {
    onChange(blocks.filter((b) => b.id !== id).map((b, i) => ({ ...b, order: i })));
  }

  return (
    <div className="space-y-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.map((block) => (
            <TimelineBlockCard
              key={block.id}
              block={block}
              npcs={npcs}
              onChange={(updated) => updateBlock(block.id, updated)}
              onDelete={() => deleteBlock(block.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      {/* Add block */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowSelector((v) => !v)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#C8C0B0] py-3 text-sm text-[#767676] transition-colors hover:border-[#32533B] hover:text-[#32533B]"
        >
          <Plus size={14} />
          Blok Ekle (veya &quot;/&quot; yaz)
        </button>
        {showSelector && (
          <div className="absolute left-0 top-full z-30 mt-1">
            <BlockTypeSelector onSelect={addBlock} onClose={() => setShowSelector(false)} />
          </div>
        )}
      </div>
    </div>
  );
}

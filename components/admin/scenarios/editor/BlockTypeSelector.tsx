"use client";

import type { BlockType } from "@/types/admin";
import { useEffect, useRef } from "react";

const BLOCK_TYPES: { type: BlockType; label: string; desc: string }[] = [
  { type: "email", label: "E-posta", desc: "Bir kişiden gelen e-posta" },
  { type: "slack_message", label: "Slack Mesajı", desc: "Anlık mesaj bildirimi" },
  { type: "meeting_request", label: "Toplantı Talebi", desc: "Toplantı daveti" },
  { type: "document", label: "Doküman / Ek", desc: "Paylaşılan belge" },
  { type: "system_alert", label: "Sistem Uyarısı", desc: "Platform bildirimi" },
  { type: "task", label: "Görev Atama", desc: "Atanan görev" },
];

interface Props {
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

export function BlockTypeSelector({ onSelect, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="z-30 w-64 overflow-hidden rounded-md border border-[#CBD3D3] bg-white shadow-lg"
    >
      {BLOCK_TYPES.map((b) => (
        <button
          key={b.type}
          type="button"
          onClick={() => onSelect(b.type)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#E9EDEC]"
        >
          <div>
            <p className="text-sm font-medium text-[#1C2426]">{b.label}</p>
            <p className="text-xs text-[#5F6C6E]">{b.desc}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

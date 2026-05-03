"use client";

import type { BlockType } from "@/types/admin";
import { useEffect, useRef } from "react";

const BLOCK_TYPES: { type: BlockType; emoji: string; label: string; desc: string }[] = [
  { type: "email", emoji: "📧", label: "E-posta", desc: "NPC'den gelen e-posta" },
  { type: "slack_message", emoji: "💬", label: "Slack Mesajı", desc: "Anlık mesaj bildirimi" },
  { type: "meeting_request", emoji: "📅", label: "Toplantı Talebi", desc: "Toplantı daveti" },
  { type: "document", emoji: "📄", label: "Doküman / Ek", desc: "Paylaşılan belge" },
  { type: "system_alert", emoji: "🚨", label: "Sistem Uyarısı", desc: "Platform bildirimi" },
  { type: "task", emoji: "📋", label: "Görev Atama", desc: "Atanan görev" },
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
      className="z-30 w-64 overflow-hidden rounded-xl border border-[#E8E2D4] bg-white shadow-lg"
    >
      {BLOCK_TYPES.map((b) => (
        <button
          key={b.type}
          type="button"
          onClick={() => onSelect(b.type)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF8F3]"
        >
          <span className="text-lg">{b.emoji}</span>
          <div>
            <p className="text-sm font-medium text-[#1A1A1A]">{b.label}</p>
            <p className="text-xs text-[#A0A0A0]">{b.desc}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

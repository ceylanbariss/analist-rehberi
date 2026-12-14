import type { Channel, Priority } from "@/lib/simulation/types";

export const CHANNEL_META: Record<Channel, { label: string; icon: string; tone: string }> = {
  email: { label: "Mail", icon: "✉", tone: "bg-primary/10 text-primary" },
  slack: { label: "Slack", icon: "#", tone: "bg-[#4A154B]/10 text-[#4A154B]" },
  meeting: { label: "Toplantı", icon: "◷", tone: "bg-[#0B6E99]/10 text-[#0B6E99]" },
  alert: { label: "Uyarı", icon: "!", tone: "bg-amber-100 text-amber-800" },
  task: { label: "Görev", icon: "✓", tone: "bg-primary/10 text-primary" },
  document: { label: "Doküman", icon: "▤", tone: "bg-border-soft text-on-surface-variant" },
};

export const PRIORITY_META: Record<Priority, { label: string; tone: string }> = {
  low: { label: "Düşük", tone: "text-on-surface-variant" },
  medium: { label: "Orta", tone: "text-on-surface-variant" },
  high: { label: "Yüksek", tone: "text-secondary" },
  urgent: { label: "Acil", tone: "text-red-700" },
};

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

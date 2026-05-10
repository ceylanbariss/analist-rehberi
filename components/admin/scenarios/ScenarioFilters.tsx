"use client";

import type { ScenarioStatus } from "@/types/admin";
import { Search } from "lucide-react";

type StatusFilter = ScenarioStatus | "all";

interface Props {
  search: string;
  status: StatusFilter;
  onSearchChange: (v: string) => void;
  onStatusChange: (v: StatusFilter) => void;
}

const statuses: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "draft", label: "Taslak" },
  { value: "review", label: "İnceleniyor" },
  { value: "published", label: "Yayınlandı" },
  { value: "archived", label: "Arşiv" },
];

export function ScenarioFilters({ search, status, onSearchChange, onStatusChange }: Props) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0A0A0]" />
        <input
          type="text"
          placeholder="Senaryo ara..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="rounded-lg border border-[#E8E2D4] bg-white py-2 pl-8 pr-3 text-sm text-[#1A1A1A] placeholder-[#A0A0A0] outline-none focus:border-[#32533B]"
        />
      </div>
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
        className="rounded-lg border border-[#E8E2D4] bg-white px-3 py-2 text-sm text-[#1A1A1A] outline-none focus:border-[#32533B]"
      >
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}

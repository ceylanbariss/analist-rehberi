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
    <>
      <div className="relative col-span-2">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5F6C6E]" />
        <input
          type="text"
          placeholder="Senaryo ara"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Senaryo ara"
          className="h-11 w-full rounded border border-[#CBD3D3] bg-white pl-8 pr-3 text-sm text-[#1C2426] placeholder-[#5F6C6E] outline-none focus:border-[#2C5A66]"
        />
      </div>
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
        aria-label="Duruma göre süz"
        className="col-span-2 h-11 rounded border border-[#CBD3D3] bg-white px-3 text-sm text-[#1C2426] outline-none focus:border-[#2C5A66]"
      >
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </>
  );
}

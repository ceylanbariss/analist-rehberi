"use client";

import { ScenarioFilters } from "@/components/admin/scenarios/ScenarioFilters";
import { ScenarioTable } from "@/components/admin/scenarios/ScenarioTable";
import { db } from "@/lib/firebase";
import type { AdminScenario, ScenarioStatus } from "@/types/admin";
import { ImportScenarioModal } from "@/components/admin/scenarios/ImportScenarioModal";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { FileJson, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type StatusFilter = ScenarioStatus | "all";

const PAGE_SIZE = 10;

export default function SenaryolarPage() {
  const [scenarios, setScenarios] = useState<AdminScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [importOpen, setImportOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, "scenarios"), orderBy("updatedAt", "desc")));
      setScenarios(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminScenario));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return scenarios.filter((s) => {
      const matchSearch =
        !search ||
        s.title?.toLowerCase().includes(search.toLowerCase()) ||
        s.sector?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || s.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [scenarios, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="font-newsreader text-2xl font-semibold text-[#1A1A1A]">Senaryolar</h1>
          <span className="rounded-full bg-[#F2EEE6] px-2.5 py-1 text-xs font-medium text-[#767676]">
            {scenarios.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <ScenarioFilters
            search={search}
            status={statusFilter}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            onStatusChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          />
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-[#E8E2D4] bg-white px-4 py-2.5 text-sm font-medium text-[#1A1A1A] hover:bg-[#F9F6F0]"
          >
            <FileJson size={15} />
            JSON İçe Aktar
          </button>
          <Link
            href="/admin/senaryolar/yeni"
            className="flex items-center gap-2 rounded-lg bg-[#4A6B52] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            <Plus size={15} />
            Yeni Senaryo
          </Link>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#E8E2D4] bg-white" />
      ) : (
        <ScenarioTable scenarios={paginated} onRefresh={load} />
      )}

      <ImportScenarioModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={load}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`h-8 w-8 rounded text-sm font-medium transition-colors ${
                page === i + 1 ? "bg-[#32533B] text-white" : "text-[#767676] hover:bg-[#F2EEE6]"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

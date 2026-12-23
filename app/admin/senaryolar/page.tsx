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
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [importOpen, setImportOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, "scenarios"), orderBy("updatedAt", "desc")));
      setScenarios(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminScenario));
      setFailed(false);
    } catch {
      setFailed(true);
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
        s.title?.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr")) ||
        s.sector?.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr"));
      const matchStatus = statusFilter === "all" || s.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [scenarios, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-[#1C2426]">Senaryolar</h1>
          <span className="rounded-full bg-[#DCE2E1] px-2.5 py-1 text-xs font-medium text-[#4B585A]">
            {scenarios.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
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
            className="flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded border border-[#CBD3D3] bg-white px-4 py-2.5 text-sm font-medium text-[#1C2426] hover:bg-[#EEF1F0]"
          >
            <FileJson size={15} />
            JSON İçe Aktar
          </button>
          <Link
            href="/admin/senaryolar/yeni"
            className="flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded bg-[#1C2426] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            <Plus size={15} />
            Yeni Senaryo
          </Link>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <p className="rounded-md bg-white px-5 py-16 text-center text-sm text-[#4B585A]">
          Senaryolar yükleniyor
        </p>
      ) : failed ? (
        <div className="rounded-md bg-white px-5 py-14 text-center">
          <p className="font-medium">Senaryolar yüklenemedi</p>
          <p className="mt-1 text-sm text-[#4B585A]">Bağlantını kontrol edip tekrar dene.</p>
          <button
            type="button"
            onClick={load}
            className="mt-5 min-h-11 rounded bg-[#1C2426] px-5 text-sm font-medium text-white"
          >
            Tekrar dene
          </button>
        </div>
      ) : (
        <ScenarioTable scenarios={paginated} filtered={scenarios.length > 0} onRefresh={load} />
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
              className={`h-11 w-11 rounded text-sm font-medium transition-colors ${
                page === i + 1 ? "bg-[#2C5A66] text-white" : "text-[#4B585A] hover:bg-[#DCE2E1]"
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

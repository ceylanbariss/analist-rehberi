"use client";

import type { AdminScenario, ScenarioStatus } from "@/types/admin";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import Link from "next/link";

const statusConfig: Record<ScenarioStatus, { label: string; className: string }> = {
  draft: { label: "Taslak", className: "bg-[#F2EEE6] text-[#767676]" },
  review: { label: "İnceleniyor", className: "bg-yellow-50 text-yellow-700" },
  published: { label: "Yayında", className: "bg-green-50 text-green-700" },
  archived: { label: "Arşiv", className: "bg-red-50 text-red-600" },
};

interface Props {
  scenarios: AdminScenario[];
}

export function RecentScenarios({ scenarios }: Props) {
  return (
    <div className="rounded-xl border border-[#E8E2D4] bg-white">
      <div className="flex items-center justify-between border-b border-[#E8E2D4] px-6 py-4">
        <h2 className="font-newsreader text-lg font-semibold text-[#1A1A1A]">Son Senaryolar</h2>
        <Link href="/admin/senaryolar" className="text-sm text-[#32533B] hover:underline">
          Tümünü gör
        </Link>
      </div>
      {scenarios.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-[#767676]">Henüz senaryo oluşturulmadı.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#F2EEE6]">
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]">
                Başlık
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]">
                Sektör
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]">
                Durum
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]">
                Güncelleme
              </th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s, i) => {
              const sc = statusConfig[s.status];
              return (
                <tr
                  key={s.id}
                  className={`border-b border-[#E8E2D4] hover:bg-[#FAF8F3] ${
                    i === scenarios.length - 1 ? "border-b-0" : ""
                  }`}
                >
                  <td className="px-6 py-3">
                    <Link
                      href={`/admin/senaryolar/${s.id}`}
                      className="font-medium text-[#1A1A1A] hover:text-[#32533B]"
                    >
                      {s.title || "(başlıksız)"}
                    </Link>
                  </td>
                  <td className="px-6 py-3 text-[#4A4A4A]">{s.sector}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${sc.className}`}
                    >
                      {sc.label}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-[#767676]">
                    {formatDistanceToNow(s.updatedAt.toDate(), {
                      addSuffix: true,
                      locale: tr,
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

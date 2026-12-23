"use client";

import type { AdminScenario, ScenarioStatus } from "@/types/admin";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import Link from "next/link";

const statusConfig: Record<ScenarioStatus, { label: string; className: string }> = {
  draft: { label: "Taslak", className: "bg-[#DCE2E1] text-[#4B585A]" },
  review: { label: "İnceleniyor", className: "bg-yellow-50 text-yellow-700" },
  published: { label: "Yayında", className: "bg-green-50 text-green-700" },
  archived: { label: "Arşiv", className: "bg-red-50 text-red-600" },
};

interface Props {
  scenarios: AdminScenario[];
}

export function RecentScenarios({ scenarios }: Props) {
  return (
    <div className="rounded-md border border-[#CBD3D3] bg-white">
      <div className="flex items-center justify-between border-b border-[#CBD3D3] px-5 py-4 md:px-6">
        <h2 className="text-lg font-semibold text-[#1C2426]">Son senaryolar</h2>
        <Link href="/admin/senaryolar" className="text-sm text-[#2C5A66] hover:underline">
          Tümünü gör
        </Link>
      </div>
      {scenarios.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-[#4B585A]">Henüz senaryo oluşturulmadı.</p>
      ) : (
        <>
          <ul className="divide-y divide-[#CBD3D3] md:hidden">
            {scenarios.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/senaryolar/${s.id}`} className="block px-5 py-4">
                  <span className="block font-medium leading-snug">{s.title || "(başlıksız)"}</span>
                  <span className="mt-1 block text-sm text-[#4B585A]">
                    {statusConfig[s.status].label}
                    {s.updatedAt &&
                      `, ${formatDistanceToNow(s.updatedAt.toDate(), { addSuffix: true, locale: tr })}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <table className="hidden w-full text-sm md:table">
            <thead>
              <tr className="bg-[#DCE2E1]">
                <th className="px-6 py-3 text-left text-xs font-medium text-[#4B585A]">Başlık</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#4B585A]">Sektör</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#4B585A]">Durum</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#4B585A]">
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
                    className={`border-b border-[#CBD3D3] hover:bg-[#E9EDEC] ${
                      i === scenarios.length - 1 ? "border-b-0" : ""
                    }`}
                  >
                    <td className="px-6 py-3">
                      <Link
                        href={`/admin/senaryolar/${s.id}`}
                        className="font-medium text-[#1C2426] hover:text-[#2C5A66]"
                      >
                        {s.title || "(başlıksız)"}
                      </Link>
                    </td>
                    <td className="px-6 py-3 text-[#4B585A]">{s.sector}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${sc.className}`}
                      >
                        {sc.label}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-[#4B585A]">
                      {s.updatedAt &&
                        formatDistanceToNow(s.updatedAt.toDate(), { addSuffix: true, locale: tr })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

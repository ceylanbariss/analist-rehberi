"use client";

import { RoleBadge } from "@/components/admin/users/RoleBadge";
import { auth } from "@/lib/firebase";
import type { AdminRole, AdminUser } from "@/types/admin";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useState } from "react";

interface Props {
  users: AdminUser[];
  onRoleChange: (uid: string, role: AdminRole) => Promise<void>;
}

const ROLES: AdminRole[] = ["admin", "contributor", "viewer"];

export function UserTable({ users, onRoleChange }: Props) {
  const [loading, setLoading] = useState<string | null>(null);
  const currentUid = auth.currentUser?.uid;

  async function handleRoleChange(uid: string, role: AdminRole) {
    if (uid === currentUid) return; // kendi rolünü değiştiremesin
    setLoading(uid);
    try {
      await onRoleChange(uid, role);
    } finally {
      setLoading(null);
    }
  }

  if (users.length === 0) {
    return <p className="py-10 text-center text-sm text-[#767676]">Henüz kayıtlı kullanıcı yok.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E8E2D4] bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#F2EEE6]">
            {["Kullanıcı", "E-posta", "Rol", "Kayıt Tarihi", "Son Giriş"].map((h) => (
              <th
                key={h}
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((u, i) => (
            <tr
              key={u.uid}
              className={`border-b border-[#E8E2D4] hover:bg-[#FAF8F3] ${i === users.length - 1 ? "border-b-0" : ""}`}
            >
              <td className="px-6 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#32533B] text-xs font-semibold text-white">
                    {u.displayName
                      ?.split(" ")
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2) ?? "?"}
                  </div>
                  <div>
                    <p className="font-medium text-[#1A1A1A]">{u.displayName || "(isimsiz)"}</p>
                    {u.uid === currentUid && <p className="text-[10px] text-[#A0A0A0]">Sen</p>}
                  </div>
                </div>
              </td>
              <td className="px-6 py-3 text-[#4A4A4A]">{u.email}</td>
              <td className="px-6 py-3">
                {u.uid === currentUid ? (
                  <RoleBadge role={u.role} />
                ) : (
                  <select
                    value={u.role}
                    disabled={loading === u.uid}
                    onChange={(e) => handleRoleChange(u.uid, e.target.value as AdminRole)}
                    className="rounded-lg border border-[#E8E2D4] bg-white px-2 py-1 text-xs outline-none focus:border-[#32533B] disabled:opacity-50"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                )}
              </td>
              <td className="px-6 py-3 text-[#767676]">
                {u.createdAt
                  ? formatDistanceToNow(u.createdAt.toDate(), { addSuffix: true, locale: tr })
                  : "—"}
              </td>
              <td className="px-6 py-3 text-[#767676]">
                {u.lastLogin
                  ? formatDistanceToNow(u.lastLogin.toDate(), { addSuffix: true, locale: tr })
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

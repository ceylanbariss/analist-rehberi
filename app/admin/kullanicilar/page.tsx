"use client";

import { AdminGuard, useAdminAuth } from "@/components/admin/AdminGuard";
import { UserTable } from "@/components/admin/users/UserTable";
import type { AdminRole, AdminUser } from "@/types/admin";
import { useCallback, useEffect, useState } from "react";

export default function KullanicilarPage() {
  return (
    <AdminGuard requireRole={["admin", "super_admin"]}>
      <KullanicilarContent />
    </AdminGuard>
  );
}

function KullanicilarContent() {
  const { user, role } = useAdminAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setUsers((data.users ?? []).map((u: any) => ({ ...u, uid: u.id ?? u.uid })));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleRoleChange(uid: string, newRole: AdminRole) {
    if (!user) throw new Error("Oturum bulunamadı");
    const token = await user.getIdToken();
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ uid, role: newRole }),
    });
    if (!res.ok) throw new Error("Güncelleme başarısız");
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role: newRole } : u)));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="font-newsreader text-2xl font-semibold text-[#1A1A1A]">
          Kullanıcı Yönetimi
        </h1>
        <span className="rounded-full bg-[#F2EEE6] px-2.5 py-1 text-xs font-medium text-[#767676]">
          {users.length}
        </span>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#E8E2D4] bg-white" />
      ) : (
        <UserTable
          users={users}
          currentUserRole={role}
          currentUserEmail={user?.email ?? null}
          onRoleChange={handleRoleChange}
        />
      )}
    </div>
  );
}

"use client";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { UserTable } from "@/components/admin/users/UserTable";
import { auth, db } from "@/lib/firebase";
import type { AdminRole, AdminUser } from "@/types/admin";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";

export default function KullanicilarPage() {
  return (
    <AdminGuard requireRole={["admin"]}>
      <KullanicilarContent />
    </AdminGuard>
  );
}

function KullanicilarContent() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
      setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as AdminUser));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleRoleChange(uid: string, role: AdminRole) {
    const token = await auth.currentUser?.getIdToken();
    await fetch("/api/admin/users", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ uid, role }),
    });
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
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
        <UserTable users={users} onRoleChange={handleRoleChange} />
      )}
    </div>
  );
}

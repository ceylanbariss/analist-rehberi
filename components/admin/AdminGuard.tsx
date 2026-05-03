"use client";

import { auth, db } from "@/lib/firebase";
import type { AdminRole } from "@/types/admin";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

interface AdminAuthContext {
  user: User | null;
  role: AdminRole | null;
  loading: boolean;
}

const AdminAuthCtx = createContext<AdminAuthContext>({
  user: null,
  role: null,
  loading: true,
});

export function useAdminAuth() {
  return useContext(AdminAuthCtx);
}

interface Props {
  children: ReactNode;
  requireRole?: AdminRole[];
}

export function AdminGuard({ children, requireRole }: Props) {
  const router = useRouter();
  const [state, setState] = useState<AdminAuthContext>({
    user: null,
    role: null,
    loading: true,
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/admin/login");
        return;
      }
      const snap = await getDoc(doc(db, "users", user.uid));
      const role = (snap.data()?.role as AdminRole) ?? null;
      if (!snap.exists() || !role || role === "viewer") {
        router.replace("/");
        return;
      }
      setState({ user, role, loading: false });
    });
    return unsub;
  }, [router]);

  if (state.loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#FAF8F3]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#32533B] border-t-transparent" />
      </div>
    );
  }

  if (requireRole && state.role && !requireRole.includes(state.role)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#FAF8F3]">
        <p className="text-lg font-medium text-[#32533B]">Yetkisiz erişim</p>
        <p className="mt-1 text-sm text-[#767676]">
          Bu sayfayı görüntülemek için yeterli yetkiniz yok.
        </p>
      </div>
    );
  }

  return <AdminAuthCtx.Provider value={state}>{children}</AdminAuthCtx.Provider>;
}

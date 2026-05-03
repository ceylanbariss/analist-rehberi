"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import type { AdminRole } from "@/types/admin";
import { User } from "firebase/auth";
import { useRouter } from "next/navigation";
import { createContext, ReactNode, useContext, useEffect } from "react";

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
  const { user, role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/admin/login");
      return;
    }
    if (!role || role === "member") {
      router.replace("/");
    }
  }, [user, role, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#FAF8F3]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#32533B] border-t-transparent" />
      </div>
    );
  }

  if (!user || !role || role === "member") return null;

  if (requireRole && !requireRole.includes(role)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#FAF8F3]">
        <p className="text-lg font-medium text-[#32533B]">Yetkisiz erişim</p>
        <p className="mt-1 text-sm text-[#767676]">
          Bu sayfayı görüntülemek için yeterli yetkiniz yok.
        </p>
      </div>
    );
  }

  return (
    <AdminAuthCtx.Provider value={{ user, role, loading: false }}>{children}</AdminAuthCtx.Provider>
  );
}

"use client";

import { useAuth } from "@/components/auth/AuthProvider";

export function useUserRole() {
  const { role } = useAuth();
  return {
    role,
    isSuperAdmin: role === "super_admin",
    isAdmin: role === "admin" || role === "super_admin",
    canManageRoles: role === "super_admin",
  };
}

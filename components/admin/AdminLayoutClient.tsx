"use client";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ReactNode } from "react";

export function AdminLayoutClient({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-[#E9EDEC] text-[#1C2426] lg:flex">
        <AdminSidebar />
        <main className="min-w-0 flex-1 px-4 pb-16 pt-6 sm:px-6 lg:p-8">{children}</main>
      </div>
    </AdminGuard>
  );
}

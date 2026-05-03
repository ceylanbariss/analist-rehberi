import { AdminLayoutClient } from "@/components/admin/AdminLayoutClient";
import { ReactNode } from "react";

export const metadata = { title: "Admin — AnalistAkademi" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}

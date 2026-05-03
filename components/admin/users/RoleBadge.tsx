import type { AdminRole } from "@/types/admin";

const config: Record<AdminRole, { label: string; className: string }> = {
  admin: { label: "Admin", className: "bg-[#E8F5E9] text-[#2E7D32]" },
  contributor: { label: "Contributor", className: "bg-[#E3F2FD] text-[#1565C0]" },
  viewer: { label: "Viewer", className: "bg-[#F2EEE6] text-[#767676]" },
};

export function RoleBadge({ role }: { role: AdminRole }) {
  const { label, className } = config[role];
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${className}`}>{label}</span>
  );
}

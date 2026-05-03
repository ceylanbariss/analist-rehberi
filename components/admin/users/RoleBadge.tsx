import type { AdminRole } from "@/types/admin";

const config: Record<AdminRole, { label: string; className: string }> = {
  super_admin: { label: "Admin", className: "bg-[#F3E8FF] text-[#7C3AED]" },
  admin: { label: "Writer", className: "bg-[#E0F7FA] text-[#0097A7]" },
  member: { label: "Member", className: "bg-[#F2EEE6] text-[#767676]" },
};

export function RoleBadge({ role }: { role: AdminRole }) {
  const cfg = config[role] ?? config.member;
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

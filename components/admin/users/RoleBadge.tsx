import type { AdminRole } from "@/types/admin";

const config: Record<AdminRole, { label: string; className: string }> = {
  super_admin: { label: "Yönetici", className: "bg-[#E6E4EC] text-[#5D5478]" },
  admin: { label: "Editör", className: "bg-[#E3EBED] text-[#35707E]" },
  member: { label: "Üye", className: "bg-[#DCE2E1] text-[#4B585A]" },
};

export function RoleBadge({ role }: { role: AdminRole }) {
  const cfg = config[role] ?? config.member;
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

import type { ScenarioStatus } from "@/types/admin";

const config: Record<ScenarioStatus, { label: string; className: string }> = {
  draft: { label: "Taslak", className: "bg-[#F2EEE6] text-[#767676]" },
  review: { label: "İnceleniyor", className: "bg-yellow-50 text-yellow-700" },
  published: { label: "Yayınlandı", className: "bg-green-50 text-green-700" },
  archived: { label: "Arşiv", className: "bg-red-50 text-red-600" },
};

export function StatusBadge({ status }: { status: ScenarioStatus }) {
  const { label, className } = config[status];
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${className}`}>{label}</span>
  );
}

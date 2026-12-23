import { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  label: string;
  value: number | string;
  description?: string;
}

export function StatCard({ icon: Icon, label, value, description }: Props) {
  return (
    <div className="rounded-md border border-[#CBD3D3] bg-white p-4 sm:p-6">
      <Icon size={20} className="mb-4 text-[#2C5A66]" />
      <p className="text-3xl font-bold text-[#1C2426]">{value}</p>
      <p className="mt-1 text-sm text-[#4B585A]">{label}</p>
      {description && <p className="mt-0.5 text-xs text-[#5F6C6E]">{description}</p>}
    </div>
  );
}

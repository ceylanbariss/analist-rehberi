import { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  label: string;
  value: number | string;
  description?: string;
}

export function StatCard({ icon: Icon, label, value, description }: Props) {
  return (
    <div className="rounded-xl border border-[#E8E2D4] bg-white p-6">
      <Icon size={20} className="mb-4 text-[#32533B]" />
      <p className="font-newsreader text-3xl font-bold text-[#1A1A1A]">{value}</p>
      <p className="mt-1 text-sm text-[#767676]">{label}</p>
      {description && <p className="mt-0.5 text-xs text-[#A0A0A0]">{description}</p>}
    </div>
  );
}

import { WindowLight } from "@/components/site/WindowLight";
import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(170deg,#E8EBEA,#C9D0D0)] px-4 py-10">
      <WindowLight className="is-page" />
      <div className="relative z-10 flex w-full justify-center">{children}</div>
    </div>
  );
}

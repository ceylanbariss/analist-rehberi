import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(#A9D6EA,#F3F7F6_70%)] px-4 py-10">
      {children}
    </div>
  );
}

"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { BarChart2, FileText, Home, LogOut, Menu, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: BarChart2 },
  { href: "/admin/senaryolar", label: "Senaryolar", icon: FileText },
];

const adminOnlyItems = [{ href: "/admin/kullanicilar", label: "Kullanıcılar", icon: Users }];

export function AdminSidebar() {
  const { user, role } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.displayName
    ? user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  async function handleSignOut() {
    await signOut(auth);
    router.push("/");
  }

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  const SidebarContent = () => (
    <div className="flex h-full w-64 flex-col border-r border-[#E8E2D4] bg-white">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b border-[#E8E2D4] px-6 py-5">
        <span className="font-newsreader text-lg font-semibold text-[#32533B]">
          Analist Rehberi
        </span>
        <span className="rounded bg-[#C77B5C] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive(href)
                    ? "border-l-2 border-[#C77B5C] bg-[#FAF8F3] text-[#32533B]"
                    : "text-[#4A4A4A] hover:bg-[#FAF8F3] hover:text-[#32533B]"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            </li>
          ))}

          {(role === "admin" || role === "super_admin") &&
            adminOnlyItems.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive(href)
                      ? "border-l-2 border-[#C77B5C] bg-[#FAF8F3] text-[#32533B]"
                      : "text-[#4A4A4A] hover:bg-[#FAF8F3] hover:text-[#32533B]"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              </li>
            ))}

          <li className="mt-4 border-t border-[#E8E2D4] pt-4">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#767676] transition-colors hover:bg-[#FAF8F3] hover:text-[#32533B]"
            >
              <Home size={16} />
              Ana Siteye Dön
            </Link>
          </li>
        </ul>
      </nav>

      {/* User */}
      <div className="border-t border-[#E8E2D4] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#32533B] text-xs font-semibold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#1A1A1A]">
              {user?.displayName ?? user?.email}
            </p>
            <span className="inline-block rounded bg-[#F2EEE6] px-1.5 py-0.5 text-[10px] font-medium capitalize text-[#32533B]">
              {role}
            </span>
          </div>
          <button
            onClick={handleSignOut}
            title="Çıkış"
            className="rounded p-1 text-[#767676] transition-colors hover:bg-[#FAF8F3] hover:text-[#C77B5C]"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed left-4 top-4 z-50 rounded-lg border border-[#E8E2D4] bg-white p-2 shadow-sm lg:hidden"
        onClick={() => setMobileOpen((v) => !v)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <SidebarContent />
      </div>
    </>
  );
}

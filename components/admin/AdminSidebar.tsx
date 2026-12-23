"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import { Logo } from "@/components/ui/Logo";
import { ROLE_LABELS } from "@/components/admin/users/UserTable";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { BarChart2, FileText, Home, LogOut, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/admin", label: "Özet", icon: BarChart2 },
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
    <div className="flex h-full w-64 flex-col border-r border-[#CBD3D3] bg-white">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b border-[#CBD3D3] px-6 py-5">
        <Logo variant="icon" className="h-6 w-6" />
        <span className="font-semibold">Yönetim paneli</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded px-3 py-3 text-sm font-medium transition-colors ${
                  isActive(href)
                    ? "bg-[#DCE2E1] text-[#2C5A66]"
                    : "text-[#4B585A] hover:bg-[#E9EDEC] hover:text-[#2C5A66]"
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
                  className={`flex items-center gap-3 rounded px-3 py-3 text-sm font-medium transition-colors ${
                    isActive(href)
                      ? "bg-[#DCE2E1] text-[#2C5A66]"
                      : "text-[#4B585A] hover:bg-[#E9EDEC] hover:text-[#2C5A66]"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              </li>
            ))}

          <li className="mt-4 border-t border-[#CBD3D3] pt-4">
            <Link
              href="/"
              className="flex items-center gap-3 rounded px-3 py-3 text-sm font-medium text-[#4B585A] transition-colors hover:bg-[#E9EDEC] hover:text-[#2C5A66]"
            >
              <Home size={16} />
              Siteye dön
            </Link>
          </li>
        </ul>
      </nav>

      {/* User */}
      <div className="border-t border-[#CBD3D3] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2C5A66] text-xs font-semibold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#1C2426]">
              {user?.displayName ?? user?.email}
            </p>
            <span className="inline-block rounded bg-[#DCE2E1] px-1.5 py-0.5 text-xs font-medium text-[#2C5A66]">
              {role ? ROLE_LABELS[role] : ""}
            </span>
          </div>
          <button
            onClick={handleSignOut}
            title="Çıkış yap"
            aria-label="Çıkış yap"
            className="grid h-11 w-11 place-items-center rounded text-[#4B585A] transition-colors hover:bg-[#E9EDEC] hover:text-[#1C2426]"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Telefon üst çubuğu */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#CBD3D3] bg-white px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-semibold">
          <Logo variant="icon" className="h-6 w-6" />
          Yönetim paneli
        </Link>
        <button
          type="button"
          aria-expanded={mobileOpen}
          className="min-h-11 px-2 font-semibold"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? "Kapat" : "Menü"}
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-screen lg:flex">
        <SidebarContent />
      </div>
    </>
  );
}

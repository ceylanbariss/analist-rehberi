"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeToggle } from "@/components/ui/curtain-theme-toggle";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/simulasyon", label: "Senaryolar" },
  { href: "/#sss", label: "SSS" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const initials = user?.displayName
    ? user.displayName
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : (user?.email?.[0]?.toUpperCase() ?? "?");

  return (
    <header className="sticky top-0 z-50 border-b border-border-soft bg-background-warm/90 backdrop-blur-md dark:border-dark-surface dark:bg-dark-bg/90">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-serif text-xl font-black italic tracking-tight text-primary dark:text-[#abcfb1]"
        >
          Analist Rehberi
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`text-sm font-medium transition-colors duration-300 hover:text-primary dark:hover:text-[#abcfb1] ${
                  pathname === link.href
                    ? "border-b-2 border-primary pb-1 font-semibold text-primary dark:border-[#abcfb1] dark:text-[#abcfb1]"
                    : "text-on-surface-variant dark:text-dark-text/70"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          {/* Dark mode toggle */}
          <ThemeToggle variant="icon" defaultTheme="light" duration={550} buttonSize={32} />

          {loading ? (
            <div className="h-8 w-20 animate-pulse rounded-lg bg-border-soft dark:bg-dark-surface" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-lg border border-border-soft px-3 py-1.5 text-sm font-medium text-on-surface transition-colors hover:border-primary hover:text-primary dark:border-dark-surface dark:text-dark-text dark:hover:border-[#abcfb1] dark:hover:text-[#abcfb1]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white dark:bg-[#2e4e37]">
                  {initials}
                </span>
                <span className="max-w-[120px] truncate">{user.displayName ?? user.email}</span>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border-soft bg-white py-1 shadow-lg dark:border-dark-surface dark:bg-dark-surface">
                  <div className="border-b border-border-soft px-4 py-2 dark:border-dark-bg">
                    <p className="truncate text-sm font-medium text-on-surface dark:text-dark-text">
                      {user.displayName ?? "Kullanıcı"}
                    </p>
                    <p className="truncate text-xs text-on-surface-variant dark:text-dark-text/60">
                      {user.email}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-on-surface-variant transition-colors hover:bg-background-warm hover:text-primary dark:text-dark-text/70 dark:hover:bg-dark-bg dark:hover:text-[#abcfb1]"
                  >
                    <LogOut size={14} />
                    Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/giris"
                className="rounded-lg border border-border-soft px-4 py-2 text-sm font-medium text-on-surface transition-colors hover:border-primary hover:text-primary dark:border-dark-surface dark:text-dark-text dark:hover:border-[#abcfb1] dark:hover:text-[#abcfb1]"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#2e4e37]"
              >
                Kayıt Ol
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {/* Dark mode toggle (mobile) */}
          <ThemeToggle variant="icon" defaultTheme="light" duration={550} buttonSize={30} />
          <button
            className="p-2 text-on-surface-variant transition-colors hover:text-primary dark:text-dark-text/70 dark:hover:text-[#abcfb1]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menüyü aç/kapat"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="space-y-4 border-t border-border-soft bg-background-warm px-6 py-4 dark:border-dark-surface dark:bg-dark-bg md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-on-surface-variant transition-colors hover:text-primary dark:text-dark-text/70 dark:hover:text-[#abcfb1]"
            >
              {link.label}
            </Link>
          ))}
          <div className="border-t border-border-soft pt-4 dark:border-dark-surface">
            {user ? (
              <>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white dark:bg-[#2e4e37]">
                    {initials}
                  </span>
                  <span className="text-sm font-medium text-on-surface dark:text-dark-text">
                    {user.displayName ?? user.email}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-primary dark:text-dark-text/70 dark:hover:text-[#abcfb1]"
                >
                  <LogOut size={14} />
                  Çıkış Yap
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/giris"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg border border-border-soft px-4 py-2.5 text-center text-sm font-medium text-on-surface dark:border-dark-surface dark:text-dark-text"
                >
                  Giriş Yap
                </Link>
                <Link
                  href="/kayit"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white dark:bg-[#2e4e37]"
                >
                  Kayıt Ol
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

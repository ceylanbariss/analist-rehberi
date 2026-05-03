"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/simulasyon", label: "Senaryolar" },
  { href: "/#sss", label: "SSS" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border-soft bg-background-warm/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="font-serif text-xl font-black italic tracking-tight text-primary">
          Analistin İş Günü
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`text-sm font-medium transition-colors duration-300 hover:text-primary ${
                  pathname === link.href
                    ? "border-b-2 border-primary pb-1 font-semibold text-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <Link
            href="/simulasyon"
            className="hidden rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-light md:inline-flex"
          >
            Simülasyona Başla
          </Link>
          <button
            className="p-2 text-on-surface-variant transition-colors hover:text-primary md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menüyü aç/kapat"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="space-y-4 border-t border-border-soft bg-background-warm px-6 py-4 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/simulasyon"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg bg-primary px-5 py-2.5 text-center text-sm font-semibold text-white"
          >
            Simülasyona Başla
          </Link>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Anasayfa" },
  { href: "/simulasyon", label: "Simülasyon" },
  { href: "/hakkimizda", label: "Hakkımızda" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-sm">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-amber-500">Analistin</span>
          <span className="text-xl font-bold text-foreground">İş Günü</span>
        </Link>

        <ul className="flex items-center gap-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-amber-400 ${
                  pathname === link.href ? "text-amber-400" : "text-slate-400"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/simulasyon"
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-amber-400"
        >
          Başla
        </Link>
      </nav>
    </header>
  );
}

"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  { href: "/simulasyon", label: "Senaryolar" },
  { href: "/#seviyeler", label: "Seviyeler" },
  { href: "/#sss", label: "Sorular" },
  { href: "/hakkimizda", label: "Hakkımızda" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);

  // Ana sayfada menü, film bitene kadar gökyüzünün üstünde saydam durur
  useEffect(() => {
    const onScroll = () => {
      const film = document.querySelector(".film");
      setSolid(film ? film.getBoundingClientRect().bottom < 72 : true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
    menu.current?.removeAttribute("open");
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  const canManage = role === "admin" || role === "super_admin";
  const name = user?.displayName?.split(" ")[0] ?? "Hesabım";

  return (
    <header className={`site-nav ${solid || open ? "is-solid" : ""}`}>
      <div className="site-wrap">
        <Link href="/" className="site-brand">
          <Logo variant="icon" className="h-8 w-8" />
          Analist Rehberi
        </Link>
        <nav className="site-nav-links" aria-label="Ana menü">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="site-nav-side">
          {loading ? null : user ? (
            <details ref={menu} className="site-account">
              <summary>{name}</summary>
              <div>
                <p>{user.email}</p>
                <Link href="/gecmis">Geçmişim</Link>
                {canManage && <Link href="/admin/senaryolar">Yönetim paneli</Link>}
                <button type="button" onClick={handleLogout}>
                  Çıkış yap
                </button>
              </div>
            </details>
          ) : (
            <Link href="/giris" className="site-login">
              Giriş yap
            </Link>
          )}
          <button
            type="button"
            className="site-burger"
            aria-expanded={open}
            aria-controls="mobil-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Kapat" : "Menü"}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobil-menu" className="site-sheet" aria-label="Mobil menü">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/gecmis" onClick={() => setOpen(false)}>
                Geçmişim
              </Link>
              {canManage && (
                <Link href="/admin/senaryolar" onClick={() => setOpen(false)}>
                  Yönetim paneli
                </Link>
              )}
              <button type="button" onClick={handleLogout}>
                Çıkış yap
              </button>
            </>
          ) : (
            <Link href="/giris" onClick={() => setOpen(false)}>
              Giriş yap
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}

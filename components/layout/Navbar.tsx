"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { Logo } from "@/components/ui/Logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/simulasyon", label: "Senaryolar" },
  { href: "/#karakterler", label: "Karakterler" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    <>
      <header
        className={["top-chrome", scrolled && "top-chrome--scrolled"].filter(Boolean).join(" ")}
      >
        <Link href="/" className="tc-logo" style={{ alignItems: "center", gap: "10px" }}>
          <Logo variant="icon" className="h-9 w-9 shrink-0" />
          <span
            className="hidden md:inline"
            style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.02em" }}
          >
            Analist{" "}
            <span
              style={{
                fontWeight: 400,
                fontStyle: "italic",
                color: "rgba(242, 239, 233, 0.55)",
              }}
            >
              Rehberi
            </span>
          </span>
        </Link>

        <nav className="tc-nav hidden md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}

          {loading ? null : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2"
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "rgba(242, 238, 230, 0.85)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "var(--terracotta-300)",
                    color: "#14181a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9,
                    fontWeight: 700,
                  }}
                >
                  {initials}
                </span>
                {user.displayName?.split(" ")[0] ?? "Hesap"}
              </button>
              {dropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 12px)",
                    background: "#FAF8F3",
                    border: "1px solid rgba(26,26,26,0.1)",
                    minWidth: 180,
                    zIndex: 100,
                  }}
                >
                  <div
                    style={{ padding: "12px 16px", borderBottom: "1px solid rgba(26,26,26,0.08)" }}
                  >
                    <p
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#1A1A1A",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.displayName ?? "Kullanıcı"}
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: "rgba(26,26,26,0.5)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.email}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: "100%",
                      padding: "12px 16px",
                      background: "transparent",
                      border: "none",
                      fontSize: 12,
                      color: "rgba(26,26,26,0.7)",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = "#F2EEE6";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    }}
                  >
                    <LogOut size={13} />
                    Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/giris"
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase" as const,
                color: "var(--terracotta-300)",
                textDecoration: "none",
              }}
            >
              Giriş Yap →
            </Link>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menüyü aç/kapat"
          style={{
            background: "transparent",
            border: "none",
            color: "rgba(242,238,230,0.85)",
            cursor: "pointer",
            padding: 4,
          }}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            top: 72,
            left: 0,
            right: 0,
            zIndex: 49,
            background: "#0b0f0d",
            borderBottom: "1px solid rgba(242,238,230,0.08)",
            padding: "24px 24px 32px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: pathname === link.href ? "var(--terracotta-300)" : "rgba(242,238,230,0.75)",
                textDecoration: "none",
              }}
            >
              {link.label}
            </Link>
          ))}
          <div style={{ borderTop: "1px solid rgba(242,238,230,0.08)", paddingTop: 20 }}>
            {user ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "rgba(242,238,230,0.6)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <LogOut size={13} />
                Çıkış Yap
              </button>
            ) : (
              <Link
                href="/giris"
                onClick={() => setMobileOpen(false)}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--terracotta-300)",
                  textDecoration: "none",
                }}
              >
                Giriş Yap →
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}

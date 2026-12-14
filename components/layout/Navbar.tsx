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
  { href: "/#sss", label: "SSS" },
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
        </Link>

        {/* Centered brand */}
        <Link
          href="/"
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            textDecoration: "none",
            pointerEvents: "auto",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-fraunces), serif",
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              color: "#F2EDE4",
              whiteSpace: "nowrap",
            }}
          >
            Analist{" "}
            <em
              style={{
                fontStyle: "italic",
                fontWeight: 400,
                color: "rgba(242,237,228,0.45)",
              }}
            >
              Rehberi
            </em>
          </span>
        </Link>

        <nav className="tc-nav hidden lg:flex">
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
                  <Link
                    href="/gecmis"
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      display: "block",
                      padding: "12px 16px",
                      fontSize: 12,
                      color: "rgba(26,26,26,0.8)",
                      textDecoration: "none",
                      borderBottom: "1px solid rgba(26,26,26,0.08)",
                    }}
                  >
                    Simülasyon Geçmişim
                  </Link>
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
          className="lg:hidden"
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

      {/* Mobile / tablet full-screen overlay menu */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 49,
            background: "rgba(6,10,8,0.78)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Top bar replica — keeps layout consistent */}
          <div
            style={{
              flexShrink: 0,
              height: 72,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
            }}
          >
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="tc-logo"
              style={{ alignItems: "center", gap: 10 }}
            >
              <Logo variant="icon" className="h-9 w-9 shrink-0" />
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Menüyü kapat"
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(242,238,230,0.85)",
                cursor: "pointer",
                padding: 4,
              }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Nav links — editorial numbered */}
          <nav
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 32px",
            }}
          >
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "block",
                  padding: "20px 0",
                  borderBottom: "1px solid rgba(242,238,230,0.06)",
                  textDecoration: "none",
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontFamily: "monospace",
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.2em",
                    color: "rgba(242,238,230,0.28)",
                    marginBottom: 6,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-fraunces), serif",
                    fontSize: "clamp(28px, 8vw, 44px)",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                    lineHeight: 1,
                    color: pathname === link.href ? "var(--terracotta-300)" : "#FAF8F3",
                  }}
                >
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>

          {/* Auth — bottom */}
          <div
            style={{
              flexShrink: 0,
              padding: "24px 32px 48px",
              borderTop: "1px solid rgba(242,238,230,0.06)",
            }}
          >
            {user && (
              <Link
                href="/gecmis"
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "block",
                  marginBottom: 18,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "rgba(242,238,230,0.75)",
                  textDecoration: "none",
                }}
              >
                Simülasyon Geçmişim
              </Link>
            )}
            {user ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "rgba(242,238,230,0.45)",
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
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "var(--terracotta-300)",
                  textDecoration: "none",
                }}
              >
                Giriş Yap
                <span
                  style={{
                    width: 40,
                    height: 1,
                    background: "currentColor",
                    display: "inline-block",
                  }}
                />
                →
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-navy-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="text-lg font-bold text-amber-500">Analistin</span>
              <span className="text-lg font-bold text-foreground">İş Günü</span>
            </Link>
            <p className="mt-3 text-sm text-slate-400">
              İş analisti mesleğine gerçekçi simülasyonla hazırlan.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Platform</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/simulasyon" className="text-sm text-slate-400 hover:text-amber-400">
                  Simülasyon
                </Link>
              </li>
              <li>
                <Link href="/hakkimizda" className="text-sm text-slate-400 hover:text-amber-400">
                  Hakkımızda
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Ekosistem</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <a
                  href="https://mulakatsorulari.com.tr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-slate-400 hover:text-amber-400"
                >
                  mulakatsorulari.com.tr
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border/40 pt-8 text-center">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Analistin İş Günü. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
}

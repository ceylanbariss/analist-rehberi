import Link from "next/link";

const pageLinks = [
  { href: "/", label: "Anasayfa" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/simulasyon", label: "Senaryolar" },
  { href: "/#sss", label: "SSS" },
];

export function Footer() {
  return (
    <footer className="bg-primary text-on-primary dark:bg-dark-surface dark:text-dark-text">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <Link
              href="/"
              className="font-serif text-xl font-black italic text-on-primary dark:text-dark-text"
            >
              Analistin İş Günü
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-on-primary/70 dark:text-dark-text/60">
              İş analisti mesleğini hikaye gibi anlatan editorial bir simülasyon platformu.
            </p>
            <div className="mt-6 rounded-xl border border-on-primary/20 p-4 dark:border-dark-bg">
              <p className="mb-2 font-label-caps text-xs tracking-widest text-on-primary/50 dark:text-dark-text/40">
                EKOSİSTEM
              </p>
              <a
                href="https://mulakatsorulari.com.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-on-primary/80 transition-colors hover:text-on-primary dark:text-dark-text/70 dark:hover:text-dark-text"
              >
                mulakatsorulari.com.tr →
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-label-caps text-xs tracking-widest text-on-primary/50 dark:text-dark-text/40">
              SAYFALAR
            </h3>
            <ul className="space-y-3">
              {pageLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-on-primary/70 transition-colors hover:text-on-primary dark:text-dark-text/60 dark:hover:text-dark-text"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-label-caps text-xs tracking-widest text-on-primary/50 dark:text-dark-text/40">
              İLETİŞİM
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:merhaba@analistinisgunu.com"
                  className="text-sm text-on-primary/70 transition-colors hover:text-on-primary dark:text-dark-text/60 dark:hover:text-dark-text"
                >
                  merhaba@analistinisgunu.com
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-on-primary/70 transition-colors hover:text-on-primary dark:text-dark-text/60 dark:hover:text-dark-text"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-on-primary/70 transition-colors hover:text-on-primary dark:text-dark-text/60 dark:hover:text-dark-text"
                >
                  Twitter / X
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-on-primary/20 pt-8 dark:border-dark-bg md:flex-row">
          <p className="text-xs text-on-primary/40 dark:text-dark-text/30">
            © 2026 Analistin İş Günü. Tüm hakları saklıdır.
          </p>
          <p className="text-xs text-on-primary/40 dark:text-dark-text/30">
            AnalistAkademi ekosistemi
          </p>
        </div>
      </div>
    </footer>
  );
}

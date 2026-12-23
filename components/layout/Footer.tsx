import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-wrap">
        <p className="site-footer-brand">Analist Rehberi</p>
        <nav aria-label="Alt menü">
          <Link href="/simulasyon">Senaryolar</Link>
          <Link href="/hakkimizda">Hakkımızda</Link>
          <a href="https://mulakatsorulari.com.tr" target="_blank" rel="noopener noreferrer">
            mulakatsorulari.com.tr
          </a>
          <a href="mailto:merhaba@analistrehberi.com">merhaba@analistrehberi.com</a>
        </nav>
        <p>© {new Date().getFullYear()} Analist Rehberi</p>
      </div>
    </footer>
  );
}

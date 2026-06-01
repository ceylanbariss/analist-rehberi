import Link from "next/link";

const pageLinks = [
  { href: "/", label: "Anasayfa" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/simulasyon", label: "Senaryolar" },
];

export function Footer() {
  return (
    <footer className="ed-footer">
      <div className="ed-footer-inner">
        <div>
          <Link href="/" className="ed-footer-brand">
            Analist<em>Rehberi</em>
          </Link>
          <p>
            İş analisti mesleğini hikâye gibi anlatan editorial bir simülasyon platformu.
            AnalistAkademi ekosisteminin bir parçası.
          </p>
        </div>

        <div>
          <div className="ed-footer-col-title">Sayfalar</div>
          <ul>
            {pageLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="ed-footer-col-title">Ekosistem</div>
          <ul>
            <li>
              <a href="https://mulakatsorulari.com.tr" target="_blank" rel="noopener noreferrer">
                mulakatsorulari.com.tr
              </a>
            </li>
            <li>
              <a href="#">AnalistAkademi</a>
            </li>
          </ul>
        </div>

        <div>
          <div className="ed-footer-col-title">İletişim</div>
          <ul>
            <li>
              <a href="mailto:merhaba@analistrehberi.com">merhaba@analistrehberi.com</a>
            </li>
            <li>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                X / Twitter
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="ed-footer-bottom">
        <span>© 2026 Analist Rehberi</span>
        <span>Made with care · İstanbul</span>
      </div>
    </footer>
  );
}

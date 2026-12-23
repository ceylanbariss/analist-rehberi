import { WindowLight } from "@/components/site/WindowLight";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site flex min-h-screen items-center overflow-hidden">
      <WindowLight className="is-page" />
      <div className="site-wrap relative z-10">
        <h1 className="site-h1">Bu sayfa yok</h1>
        <p className="site-lead">
          Adres değişmiş ya da senaryo yayından kalkmış olabilir. Güncel senaryoların tamamı
          listede.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Link href="/simulasyon" className="site-btn">
            Senaryolara git
          </Link>
          <Link href="/" className="site-link">
            Anasayfa
          </Link>
        </div>
      </div>
    </main>
  );
}

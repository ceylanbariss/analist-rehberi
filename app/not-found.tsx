import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background-tint px-6">
      <div className="max-w-xl text-center">
        <p className="mb-6 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-secondary">
          404 — Sayfa Bulunamadı
        </p>
        <h1 className="mb-6 font-serif text-display-lg font-semibold leading-tight text-on-surface">
          Bu sayfayı kaybettiniz.
        </h1>
        <p className="mx-auto mb-12 max-w-md font-serif text-body-lg italic text-on-surface-variant">
          Aradığınız sayfa taşınmış, silinmiş ya da hiç var olmamış olabilir. Analiz etmek yerine
          geri dönelim.
        </p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 font-serif text-lg font-semibold italic text-white transition-colors duration-200 hover:bg-primary-light"
          >
            Anasayfaya Dön
            <ArrowRight size={20} />
          </Link>
          <Link
            href="/simulasyon"
            className="flex items-center justify-center gap-2 rounded-lg border border-border-soft px-8 py-4 font-sans text-sm font-semibold text-on-surface transition-colors duration-200 hover:border-primary hover:text-primary"
          >
            Simülasyona Git
          </Link>
        </div>

        <div className="pointer-events-none mt-20 select-none opacity-5">
          <span className="font-serif text-[120px] font-black italic leading-none text-on-surface">
            404
          </span>
        </div>
      </div>
    </div>
  );
}

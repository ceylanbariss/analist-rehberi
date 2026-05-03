import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { scenarios } from "@/lib/scenarios";

export const metadata: Metadata = {
  title: "Simülasyon",
  description:
    "Fintech, e-ticaret ve sağlık tech senaryolarından birini seç. İş analisti olarak gerçek bir iş gününü yaşa, paydaşlarla çalış, analiz sun.",
  openGraph: {
    title: "Simülasyon | Analistin İş Günü",
    description: "3 farklı sektör, 3 zorluk seviyesi. İş analisti simülasyonuna hemen başla.",
    url: "https://analistinisgunu.com/simulasyon",
  },
};

const difficultyColors: Record<string, string> = {
  BAŞLANGIÇ: "bg-primary/10 text-primary border-primary/20",
  "ORTA SEVİYE": "bg-primary/10 text-primary border-primary/20",
  ZOR: "bg-secondary/10 text-secondary border-secondary/20",
};

export default function SimulasyonPage() {
  return (
    <div className="min-h-screen bg-background-warm">
      <div className="mx-auto max-w-5xl px-6 py-12 lg:py-20">
        {/* Breadcrumb + Header */}
        <div className="mb-16">
          <nav className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
            <span>Simülasyon</span>
            <ChevronRight size={14} />
            <span className="font-bold text-secondary">Senaryo Seç</span>
          </nav>

          <span className="mb-4 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            ADIM 1 / 3
          </span>
          <h1 className="mb-4 max-w-2xl font-serif text-h1 font-semibold text-on-surface">
            Hangi senaryoda kendini test etmek istiyorsun?
          </h1>
          <p className="max-w-xl font-sans text-body-lg text-on-surface-variant">
            Analiz yeteneklerini kanıtlamak için gerçek dünya iş problemlerinden esinlenilmiş bir
            sektör seç.
          </p>
        </div>

        {/* Scenario Cards */}
        <div className="flex flex-col gap-8">
          {scenarios.map((scenario) => (
            <Link
              key={scenario.id}
              href={`/simulasyon/${scenario.id}/seviye`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border-soft bg-white transition-all duration-500 hover:shadow-xl hover:shadow-primary/5 md:flex-row"
            >
              {/* Left: gradient visual */}
              <div
                className={`min-h-[200px] w-full bg-gradient-to-br md:min-h-0 md:w-[38%] ${scenario.gradient} relative flex flex-col justify-between overflow-hidden p-8`}
              >
                <span className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
                  {scenario.label}
                </span>
                <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center opacity-5">
                  <span className="font-serif text-[120px] font-black italic leading-none text-white">
                    {scenario.sector.charAt(0)}
                  </span>
                </div>
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                  {scenario.sector}
                </p>
              </div>

              {/* Right: content */}
              <div className="flex w-full flex-col justify-between p-8 md:w-[62%] lg:p-10">
                <div>
                  <span className="mb-3 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                    {scenario.sector}
                  </span>
                  <h2 className="mb-4 font-serif text-h2 font-semibold text-on-surface transition-colors duration-300 group-hover:text-primary">
                    {scenario.title}
                  </h2>
                  <p className="mb-6 font-sans text-sm leading-relaxed text-on-surface-variant">
                    {scenario.description}
                  </p>
                  <div className="mb-8 flex flex-wrap gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${difficultyColors[scenario.difficulty]}`}
                    >
                      {scenario.difficulty}
                    </span>
                    <span className="rounded-full border border-border-soft bg-background-tint px-3 py-1 text-xs font-bold text-on-surface-variant">
                      {scenario.duration}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm font-semibold text-primary transition-all duration-300 group-hover:gap-4">
                  Bu Senaryoyu Seç
                  <ArrowRight size={16} />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-20 text-center">
          <p className="font-sans text-sm italic text-on-surface-variant/60">
            Yeni senaryolar her hafta güncellenmektedir.{" "}
            <a
              href="mailto:merhaba@analistinisgunu.com"
              className="border-b border-secondary/30 text-secondary transition-colors hover:border-secondary"
            >
              Sektörünüz burada yok mu?
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

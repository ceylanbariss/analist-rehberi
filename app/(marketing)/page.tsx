import { WindowLight } from "@/components/site/WindowLight";
import type { Metadata } from "next";
import Link from "next/link";
import { getScenarioCards } from "@/lib/scenarios/cards";
import { DayFilm } from "@/components/site/DayFilm";
import { ScenarioList } from "@/components/site/ScenarioList";
import { LevelTable } from "@/components/site/LevelTable";
import { AskDemo } from "@/components/site/AskDemo";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Analist Rehberi | İş analistinin bir gününü yaşa" },
  description:
    "Tarayıcında geçen iş analisti simülasyonu: mesajları yanıtla, raporları oku, paydaşlarla yazış, analizini teslim et ve notunu gör. Ücretsiz.",
};

const FAQ = [
  {
    q: "Bu bir kurs mu?",
    a: "Hayır, ders anlatımı ya da video yok. Bir iş gününün içine girersin, karar verir ve bir çıktı teslim edersin. Neyi iyi yaptığını, neyi kaçırdığını gün sonunda okursun.",
  },
  {
    q: "Teknik bilgi gerekiyor mu?",
    a: "Kod bilgisi gerekmez. Gereksinim çıkarma, önceliklendirme, paydaşlarla iletişim ve yazılı anlatım ölçülür. Terimlerin açıklaması simülasyonun içindeki araçlar bölümünde durur.",
  },
  {
    q: "Ne kadar sürer?",
    a: "Senaryoya ve seviyeye göre değişir, süreyi senaryo sayfasında görürsün. Yarıda bırakırsan aynı tarayıcıda kaldığın yerden devam edersin.",
  },
  {
    q: "Puanım nasıl hesaplanıyor?",
    a: "Analitik düşünme, paydaş yönetimi, önceliklendirme, iletişim ve zaman yönetimi ayrı ayrı puanlanır. Kararların senaryo kurallarına göre, yazdığın rapor ya da BRD yapay zekâyla değerlendirilir. Yapay zekâya ulaşılamazsa kural tabanlı değerlendirme devreye girer ve bu sonuç sayfasında yazar.",
  },
  {
    q: "Ücretli mi?",
    a: "Hayır, şu anda ücretsiz. İlerlemeni saklayabilmek için hesap açman gerekir.",
  },
];

export default async function HomePage() {
  const scenarios = await getScenarioCards();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <DayFilm />

      <section className="site-section">
        <div className="site-wrap">
          <h2 className="site-h2">Her senaryo cevabı belli olmayan bir soruyla başlar</h2>
          <ScenarioList items={scenarios} />
        </div>
      </section>

      <section id="kisiler" className="site-section site-section-pine">
        <div className="site-wrap ask-grid">
          <div>
            <h2 className="site-h2">Nasıl sorarsan öyle cevap alırsın</h2>
            <p className="site-lead">
              Paydaşların hepsi aynı ağızla konuşmaz. Lojistik senaryosundan üç kişiye aynı konuyu
              iki farklı biçimde sor, farkı gör.
            </p>
          </div>
          <AskDemo />
        </div>
      </section>

      <section id="seviyeler" className="site-section">
        <div className="site-wrap">
          <h2 className="site-h2">Aynı gün, üç farklı sorumluluk</h2>
          <LevelTable />
        </div>
      </section>

      <section id="sss" className="site-section site-section-rule">
        <div className="site-wrap faq-grid">
          <h2 className="site-h2">Sık sorulanlar</h2>
          <div>
            {FAQ.map((f) => (
              <details key={f.q} className="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="site-dusk">
        <WindowLight className="is-amber" />
        <div className="site-wrap">
          <h2>Yarın 08:45&apos;te masanda ol</h2>
          <p>Ya da şimdi. Senaryonu seç, ilk mesaj seni bekliyor.</p>
          <Link href="/simulasyon" className="site-btn site-btn-light">
            Bir senaryo seç
          </Link>
        </div>
      </section>
    </>
  );
}

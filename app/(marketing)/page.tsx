"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, Check, Zap } from "lucide-react";
import * as Accordion from "@radix-ui/react-accordion";
import { useState } from "react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] as number[] },
};

const stagger = {
  whileInView: { transition: { staggerChildren: 0.1 } },
  viewport: { once: true },
};

// ── DATA ──────────────────────────────────────────────────────────────────────

const scenarios = [
  {
    id: "fintech-reporting",
    sector: "FİNTECH",
    title: "TechCorp A.Ş.: Kriz Sabahı",
    description:
      "Canlıya çıkacak dashboard hatalı. PM bekliyor, yönetici soruyor, kullanıcılar şikâyet ediyor. Öncelikleri doğru sıralayabilecek misin?",
    tags: ["3 paydaş", "20–40 dk", "Orta–Yüksek baskı"],
    gradient: "from-[#1B3A2D] to-[#2D5A3D]",
    label: "fintech / dashboard",
  },
  {
    id: "ecommerce-returns",
    sector: "E-TİCARET",
    title: "ShopWave: Kampanya Gecesi",
    description:
      "Black Friday öncesi conversion rate düşüyor. Veri yorumla, stakeholder'lara sunum yap, aksiyon öner. Saatler sayıyor.",
    tags: ["4 paydaş", "25–45 dk", "Yüksek baskı"],
    gradient: "from-[#5C3A1E] to-[#8B5E3C]",
    label: "e-ticaret / conversion",
  },
  {
    id: "health-appointment",
    sector: "SAĞLIK",
    title: "MedTrack: Süreç Optimizasyonu",
    description:
      "Hasta randevu sistemi süreç aksıyor. Hem klinisyenlerle hem IT ile koordinasyon kur, hem de çözüm belgele. Hassas bir denge.",
    tags: ["5 paydaş", "30–70 dk", "Çok paydaşlı"],
    gradient: "from-[#1E3A5C] to-[#2D5A8B]",
    label: "sağlık / süreç analizi",
  },
];

const npcs = [
  {
    id: "ahmet-pm",
    initials: "AK",
    color: "bg-primary",
    name: "Ahmet Karahan",
    role: "Product Manager",
    quote: '"Sprint\'e ne giriyor, ne çıkıyor — listeni görelim."',
    traits: ["Sonuç odaklı", "Hızlı karar bekler", "Kısa mesaj atar", "Deadline baskısı"],
  },
  {
    id: "selin-dev",
    initials: "EY",
    color: "bg-[#5A7A96]",
    name: "Elif Yıldız",
    role: "Kıdemli Geliştirici",
    quote: '"Requirement belirsizse kod yazamam, nokta."',
    traits: [
      "Teknik detaycı",
      "Scope creep'e karşı",
      "Güven kazanınca müttefik",
      "Gereksiz toplantıdan nefret eder",
    ],
  },
  {
    id: "mert-data",
    initials: "HB",
    color: "bg-[#2E4A3E]",
    name: "Hakan Bey",
    role: "Üst Düzey Yönetici",
    quote: '"Sabah 9\'da masa başındayım, sende ne var?"',
    traits: [
      "Kısa, net cevap bekler",
      "Detaydan kaçınır",
      "Sabırsız ama adil",
      "Executive summary sever",
    ],
  },
  {
    id: "hakan-musteri",
    initials: "MÖ",
    color: "bg-[#8A7A3A]",
    name: "Melis Öztürk",
    role: "Müşteri Temsilcisi",
    quote: '"Müşteri 5 dakika içinde cevap bekliyor hâlâ."',
    traits: [
      "Duygusal tepkiler",
      "Yöneticisine bildirir",
      "Sözleşmeye odaklı",
      "Sabırsız ama iyi niyetli",
    ],
  },
];

const levels = [
  {
    badge: "★ STAJYER",
    badgeStyle: "bg-primary-fixed text-primary",
    title: "Rehberli Deneyim",
    description:
      "Adım adım yönlendirme, çoktan seçmeli kararlar, anlık feedback. İlk kez deneyen için ideal.",
    features: [
      "Yapılandırılmış görevler",
      "Çoktan seçmeli karar noktaları",
      "Anlık ipuçları",
      "Örnek deliverable şablonları",
    ],
    duration: "~20 dakika",
    highlight: false,
  },
  {
    badge: "●● MID-LEVEL",
    badgeStyle: "bg-secondary/10 text-secondary-dark",
    title: "Serbest Bırakılmış",
    description:
      "Görevler net, kararlar sana kalmış. Açık uçlu sorular, gerçek yazma alanı. Asıl deneyim burada başlar.",
    features: [
      "Açık uçlu yazma görevleri",
      "Kelime sayacı + kalite metrikleri",
      "Yorum sonrası feedback",
      "Zaman baskısı aktif",
    ],
    duration: "~40 dakika",
    highlight: true,
    recommended: true,
  },
  {
    badge: "◆◆◆ SENİOR",
    badgeStyle: "bg-inverse-surface text-inverse-on-surface",
    title: "Tam Simülasyon",
    description:
      "Pressure event'ler, çelişen paydaş beklentileri, eksik bilgi. Kariyer değerlendirmesine hazır deneyim.",
    features: [
      "Rich text editor",
      "Çelişen görev öncelikleri",
      "Beklenmedik pressure event'ler",
      "Radar chart + detaylı analiz",
    ],
    duration: "~75 dakika",
    highlight: false,
  },
];

const personas = [
  {
    tag: "KARİYER DEĞİŞTİRENLER",
    name: "Selin",
    description:
      '5 yıl muhasebe yaptı, iş analistliğe geçmek istiyor. "Teoride biliyorum ama pratikte nasıl bir şey?" sorusunun cevabını arıyor.',
  },
  {
    tag: "YENİ MEZUNLAR",
    name: "Burak",
    description:
      "Endüstri mühendisliği mezunu, ilk işe başvuruyor. CV'sinde proje yok ama bu simülasyonla bir senaryo tamamladığını kanıtlayabilir.",
  },
  {
    tag: "DENEYİMLİ ADAYLAR",
    name: "Derya",
    description:
      "3 yıllık BA deneyimi var, ama mülakat soruları kafasını karıştırıyor. Senior seviye simülasyon sezgiselliğini taze tutar.",
  },
];

const faqs = [
  {
    q: "Bu bir eğitim kursu mu?",
    a: "Hayır. Anlatım yok, video yok, ders yok. Sadece yaparak öğrenme — gerçek iş günü senaryoları üzerinden karar verme ve deliverable üretme deneyimi.",
  },
  {
    q: "Teknik bilgi gerekiyor mu?",
    a: "Hayır. Simülasyon iş analizi yetkinliklerini test eder: gereksinim toplama, paydaş yönetimi, önceliklendirme, yazılı iletişim. Kod bilgisi gerekmez.",
  },
  {
    q: "Bir simülasyon ne kadar sürüyor?",
    a: "Seviyeye göre 20 ila 75 dakika. Stajyer hızlı ve rehberli, Mid-Level orta süre serbest, Senior tam gün simülasyonu.",
  },
  {
    q: "Cevaplarım nasıl değerlendiriliyor?",
    a: "Yapay zeka (Gemini) dört boyutta analiz eder: analitik düşünme, paydaş yönetimi, önceliklendirme, iletişim kalitesi. Her metrik için ayrı açıklama ve öneri gelir.",
  },
  {
    q: "Ücretli mi?",
    a: "MVP sürecinde tamamen ücretsiz. Önce dene, beğenirsen ekip ve kurumsal paketlerini değerlendiririz.",
  },
  {
    q: "mulakatsorulari.com.tr ile nasıl ilişkili?",
    a: "Analistin İş Günü, mulakatsorulari.com.tr ekosisteminin bir parçasıdır. Mülakat soruları teorik hazırlık, bu platform ise pratik simülasyon alanıdır.",
  },
];

// ── COMPONENTS ────────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: string }) {
  return (
    <span className="mb-4 block font-label-caps text-label-caps uppercase tracking-widest text-secondary">
      {children}
    </span>
  );
}

function SimulationMockup() {
  return (
    <div className="editorial-shadow relative rotate-1 transform overflow-hidden rounded-2xl border border-border-soft bg-white">
      {/* Top bar */}
      <div className="flex h-8 items-center gap-1.5 border-b border-border-soft bg-surface-container-low px-3">
        <div className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <div className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
        <div className="h-2.5 w-2.5 rounded-full bg-[#28CA41]" />
        <span className="ml-3 font-mono text-[10px] text-on-surface-variant">
          simulasyon — TechCorp A.Ş.
        </span>
      </div>
      {/* 3 panel layout preview */}
      <div className="flex h-64">
        {/* Inbox */}
        <div className="w-28 space-y-1.5 border-r border-border-soft bg-background-tint p-2">
          {[
            { name: "Hakan Bey", sub: "Dashboard sorusu", active: false },
            { name: "Elif H.", sub: "Analiz raporu", active: true },
            { name: "Ahmet (PM)", sub: "Sprint review", active: false },
            { name: "Sistem", sub: "⚡ Acil uyarı", active: false },
          ].map((item, i) => (
            <div
              key={i}
              className={`cursor-pointer rounded p-1.5 text-[9px] transition-colors ${
                item.active ? "border-l-2 border-secondary bg-secondary/10" : "hover:bg-white"
              }`}
            >
              <p className="truncate font-semibold text-on-surface">{item.name}</p>
              <p className="truncate text-on-surface-variant">{item.sub}</p>
            </div>
          ))}
        </div>
        {/* Task */}
        <div className="flex-1 bg-white p-3">
          <div className="mb-2">
            <span className="rounded bg-secondary/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-secondary-dark">
              Ana Görev
            </span>
          </div>
          <p className="mb-2 font-serif text-xs font-semibold text-on-surface">
            Fintech Dashboard Analizi
          </p>
          <div className="space-y-1">
            {[85, 60, 72].map((w, i) => (
              <div
                key={i}
                className="h-1.5 rounded-full bg-surface-container"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
          <div className="mt-3 rounded bg-background-tint p-2 text-[9px] leading-relaxed text-on-surface-variant">
            Kullanıcı ihtiyacı: dashboard_
            <br />
            metrikleri günlük B2B için...
          </div>
        </div>
        {/* Score */}
        <div className="w-20 border-l border-border-soft bg-background-tint p-2">
          <p className="mb-2 font-label-caps text-[8px] text-on-surface-variant">SKOR</p>
          {[
            { label: "Analitik", val: 82, color: "stroke-primary" },
            { label: "Paydaş", val: 65, color: "stroke-secondary" },
          ].map((m) => (
            <div key={m.label} className="mb-2 flex flex-col items-center">
              <svg className="h-10 w-10 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#E8E2D4" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  className={m.color}
                  strokeWidth="3"
                  strokeDasharray={`${(m.val / 100) * 88} 88`}
                />
              </svg>
              <span className="mt-0.5 text-[8px] text-on-surface-variant">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── PAGE ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<string>("");

  return (
    <div className="bg-background-warm">
      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="mx-auto grid min-h-[90vh] max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:py-32">
        <motion.div className="space-y-8" {...fadeUp}>
          <SectionLabel>BİR İŞ ANALİSTİNİN GÜNLÜĞÜ</SectionLabel>
          <h1 className="font-serif text-display-xl font-semibold leading-tight text-on-surface">
            İş analistinin bir gününü, <span className="italic text-primary">bir gün</span> olarak
            yaşa.
          </h1>
          <p className="max-w-xl font-sans text-body-lg leading-relaxed text-on-surface-variant">
            Gerçek senaryolar, gerçek karakterler, gerçek kararlar. Sınav sorusu çözmek değil — iş
            analisti olmak nasıl bir şey, bizzat hisset.
          </p>
          <div className="flex flex-col gap-4 pt-2 sm:flex-row">
            <Link
              href="/simulasyon"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 font-sans text-base font-semibold text-white shadow-warm transition-colors duration-200 hover:bg-primary-light"
            >
              Simülasyona Başla
              <ArrowRight size={18} />
            </Link>
            <Link
              href="#nasil-calisir"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-on-surface/20 px-8 py-4 font-sans text-base font-semibold text-on-surface transition-colors duration-200 hover:bg-background-tint"
            >
              Konsepti Anla
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <div className="flex -space-x-2">
              {["B", "A", "S", "M"].map((l, i) => (
                <div
                  key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background-warm text-xs font-bold text-white"
                  style={{
                    backgroundColor: ["#32533B", "#C77B5C", "#5A7A96", "#8A7A3A"][i],
                  }}
                >
                  {l}
                </div>
              ))}
            </div>
            <p className="text-sm text-on-surface-variant">
              Halihazırda <span className="font-semibold text-on-surface">400+</span> aday denedi
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="relative hidden lg:block"
        >
          <SimulationMockup />
          {/* Floating notification */}
          <div className="editorial-shadow absolute -left-8 -top-6 w-52 rounded-xl border border-border-soft bg-white p-3">
            <div className="mb-1 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              <span className="font-label-caps text-[10px] text-on-surface-variant">
                YENİ BİLDİRİM
              </span>
            </div>
            <p className="text-xs font-semibold text-primary">Hakan Bey: Dashboard hazır mı?</p>
          </div>
          <div className="absolute -bottom-4 -right-4 flex items-center gap-2 rounded-xl bg-secondary p-3 text-white">
            <Zap size={14} />
            <span className="text-xs font-semibold">Pressure Event</span>
          </div>
        </motion.div>
      </section>

      {/* ── NASIL ÇALIŞIR ───────────────────────────────────────────────── */}
      <section id="nasil-calisir" className="border-y border-border-soft bg-white py-24">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div className="mb-16" {...fadeUp}>
            <SectionLabel>DENEYİM</SectionLabel>
            <h2 className="font-serif text-h1 font-semibold text-on-surface">
              Üç adımda gerçek bir iş günü
            </h2>
          </motion.div>
          <motion.div className="grid gap-12 md:grid-cols-3" {...stagger}>
            {[
              {
                n: "01",
                title: "Senaryonu Seç",
                body: "Fintech, e-ticaret ya da sağlık — üç farklı sektör, üç farklı bağlam. Her senaryo gerçek bir şirket gündemine dayanır.",
              },
              {
                n: "02",
                title: "Bir Gün Yaşa",
                body: "Inbox'ını yönet, paydaşlara cevap ver, deliverable'lar teslim et. NPC karakterler bekler — zaman ilerler, baskı gerçektir.",
              },
              {
                n: "03",
                title: "Performansını Gör",
                body: "Kararların 4 boyutta analiz edilir: önceliklendirme, iletişim, analitik kalite ve zaman yönetimi. Radar chart ve detaylı feedback.",
              },
            ].map((step) => (
              <motion.div key={step.n} className="space-y-4" {...fadeUp}>
                <span className="block font-serif text-display-lg italic leading-none text-secondary/20">
                  {step.n}
                </span>
                <h3 className="font-serif text-h2 font-semibold text-on-surface">{step.title}</h3>
                <p className="font-sans text-body-md leading-relaxed text-on-surface-variant">
                  {step.body}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SENARYOLAR ──────────────────────────────────────────────────── */}
      <section className="bg-background-tint py-32">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div className="mb-14" {...fadeUp}>
            <SectionLabel>SENARYOLAR</SectionLabel>
            <h2 className="font-serif text-display-lg font-semibold text-on-surface">
              Üç farklı sektör. Üç farklı kriz.
              <br />
              Bir aday — sen.
            </h2>
          </motion.div>

          <div className="space-y-6">
            {scenarios.map((s, i) => (
              <motion.div
                key={s.id}
                className="group overflow-hidden rounded-2xl border border-border-soft bg-white transition-shadow duration-300 hover:shadow-card-hover"
                {...fadeUp}
                transition={{
                  ...fadeUp.transition,
                  delay: i * 0.1,
                }}
              >
                <div className="grid md:grid-cols-[2fr_3fr]">
                  <div
                    className={`bg-gradient-to-br ${s.gradient} flex h-48 items-end p-5 md:h-auto`}
                  >
                    <span className="font-mono text-[11px] text-white/50">[ {s.label} ]</span>
                  </div>
                  <div className="flex flex-col justify-between p-8">
                    <div>
                      <span className="font-label-caps text-label-caps uppercase tracking-widest text-secondary">
                        {s.sector}
                      </span>
                      <h3 className="mb-3 mt-2 font-serif text-h2 font-semibold text-on-surface">
                        {s.title}
                      </h3>
                      <p className="mb-4 font-sans text-body-md leading-relaxed text-on-surface-variant">
                        {s.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {s.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-surface-container px-3 py-1 text-[11px] font-medium text-on-surface-variant"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <Link
                      href={`/simulasyon?scenario=${s.id}`}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-all duration-200 hover:gap-4"
                    >
                      Senaryoyu İncele
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NPC KARAKTERLERİ ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <motion.div className="mb-14" {...fadeUp}>
          <SectionLabel>KARAKTERLER</SectionLabel>
          <h2 className="font-serif text-display-lg font-semibold text-on-surface">
            Gerçek karakterler, gerçek baskı
          </h2>
          <p className="mt-4 max-w-2xl font-sans text-body-lg text-on-surface-variant">
            Her NPC&apos;nin farklı beklentisi, farklı iletişim tarzı ve farklı bir sabırsızlık
            eşiği var. Kartları çevir, tanı.
          </p>
        </motion.div>

        <motion.div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" {...stagger}>
          {npcs.map((npc) => (
            <motion.div key={npc.id} className="flip-card h-64" {...fadeUp}>
              <div className="flip-card-inner h-full">
                {/* Front */}
                <div className="flip-card-front flex h-full flex-col items-center justify-center rounded-2xl border border-border-soft bg-white p-8 text-center">
                  <div
                    className={`h-16 w-16 rounded-full ${npc.color} mb-4 flex items-center justify-center text-lg font-bold text-white`}
                  >
                    {npc.initials}
                  </div>
                  <h4 className="mb-1 font-serif text-h2 font-semibold text-on-surface">
                    {npc.name}
                  </h4>
                  <span className="mb-3 font-label-caps text-label-caps uppercase tracking-widest text-secondary">
                    {npc.role}
                  </span>
                  <p className="font-sans text-sm italic leading-relaxed text-on-surface-variant">
                    {npc.quote}
                  </p>
                </div>
                {/* Back */}
                <div
                  className={`flip-card-back h-full ${npc.color} flex flex-col justify-between rounded-2xl p-6 text-white`}
                >
                  <div>
                    <p className="mb-4 font-serif text-lg font-semibold italic">
                      {npc.name}&apos;i Tanı
                    </p>
                    <ul className="space-y-2">
                      {npc.traits.map((t) => (
                        <li key={t} className="flex items-center gap-2 text-sm text-white/90">
                          <Check size={13} className="shrink-0" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── SEVİYE SİSTEMİ ──────────────────────────────────────────────── */}
      <section className="border-y border-border-soft bg-background-tint py-32">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div className="mb-14" {...fadeUp}>
            <SectionLabel>SEVİYELER</SectionLabel>
            <h2 className="font-serif text-display-lg font-semibold text-on-surface">
              Hangi seviyedesin?
            </h2>
          </motion.div>

          <motion.div className="grid gap-6 md:grid-cols-3" {...stagger}>
            {levels.map((level) => (
              <motion.div
                key={level.title}
                className={`rounded-2xl border bg-white p-8 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover ${
                  level.highlight
                    ? "border-secondary/30 ring-1 ring-secondary/20"
                    : "border-border-soft"
                }`}
                {...fadeUp}
              >
                <div className="mb-6 flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 font-label-caps text-xs tracking-widest ${level.badgeStyle}`}
                  >
                    {level.badge}
                  </span>
                  {level.recommended && (
                    <span className="rounded-full bg-secondary/10 px-2 py-1 text-xs font-medium text-secondary-dark">
                      Önerilen
                    </span>
                  )}
                </div>
                <h3 className="mb-2 font-serif text-h2 font-semibold text-on-surface">
                  {level.title}
                </h3>
                <p className="mb-6 font-sans text-sm leading-relaxed text-on-surface-variant">
                  {level.description}
                </p>
                <ul className="mb-8 space-y-2">
                  {level.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-on-surface-variant">
                      <ArrowRight size={13} className="shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between border-t border-border-soft pt-4">
                  <span className="text-xs text-on-surface-variant">{level.duration}</span>
                  <Link
                    href="/simulasyon"
                    className="text-sm font-semibold text-primary transition-colors hover:text-primary-light"
                  >
                    Bir seviye seç →
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FELSEFİ ALINTI ──────────────────────────────────────────────── */}
      <section className="border-b border-border-soft py-32">
        <motion.div className="reading-column px-6 text-center" {...fadeUp}>
          <blockquote className="mb-6 font-serif text-display-lg font-semibold italic leading-tight text-on-surface">
            &ldquo;Doğru cevabı buldurmak değil,{" "}
            <span className="text-primary">düşünme biçimini ortaya çıkarmak.</span>
            &rdquo;
          </blockquote>
          <p className="font-label-caps text-label-caps uppercase tracking-widest text-on-surface-variant">
            — Platform felsefemiz
          </p>
        </motion.div>
      </section>

      {/* ── KİMLER İÇİN ─────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <motion.div className="mb-14" {...fadeUp}>
          <SectionLabel>KİMLER İÇİN</SectionLabel>
          <h2 className="font-serif text-display-lg font-semibold text-on-surface">
            Senin için mi?
          </h2>
        </motion.div>

        <motion.div className="grid gap-6 md:grid-cols-3" {...stagger}>
          {personas.map((p) => (
            <motion.div
              key={p.name}
              className="rounded-2xl border border-border-soft bg-white p-8 transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover"
              {...fadeUp}
            >
              <span className="mb-4 block font-label-caps text-label-caps uppercase tracking-widest text-secondary">
                {p.tag}
              </span>
              <h3 className="mb-3 font-serif text-h2 font-semibold text-on-surface">{p.name}</h3>
              <p className="mb-6 font-sans text-body-md leading-relaxed text-on-surface-variant">
                {p.description}
              </p>
              <Link
                href="/simulasyon"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-all duration-200 hover:gap-3"
              >
                Sen de mi böylesin?
                <ArrowRight size={14} />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── SSS ─────────────────────────────────────────────────────────── */}
      <section id="sss" className="border-y border-border-soft bg-background-tint py-32">
        <div className="mx-auto max-w-4xl px-6">
          <motion.div className="mb-14" {...fadeUp}>
            <SectionLabel>SIKÇA SORULAN</SectionLabel>
            <h2 className="font-serif text-display-lg font-semibold text-on-surface">
              Soru işaretlerin varsa
            </h2>
          </motion.div>

          <Accordion.Root
            type="single"
            collapsible
            value={openFaq}
            onValueChange={setOpenFaq}
            className="space-y-0"
          >
            {faqs.map((faq, i) => (
              <Accordion.Item key={i} value={`faq-${i}`} className="border-b border-border-soft">
                <Accordion.Trigger className="group flex w-full items-center justify-between py-6 text-left">
                  <span className="font-sans text-base font-semibold text-on-surface transition-colors group-hover:text-primary">
                    {faq.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-on-surface-variant transition-transform duration-200 ${
                      openFaq === `faq-${i}` ? "rotate-180" : ""
                    }`}
                  />
                </Accordion.Trigger>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <p className="pb-6 font-sans text-body-md leading-relaxed text-on-surface-variant">
                    {faq.a}
                  </p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>

      {/* ── FINAL CTA ───────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 py-32">
        <motion.div className="grid items-center gap-12 md:grid-cols-[1fr_1.2fr]" {...fadeUp}>
          {/* Sol: karanlık panel mockup */}
          <div className="flex h-64 items-end rounded-2xl bg-primary p-6">
            <div className="w-full space-y-2">
              {[90, 70, 55, 40, 80].map((w, i) => (
                <div
                  key={i}
                  className="h-1.5 rounded-full"
                  style={{
                    width: `${w}%`,
                    backgroundColor: i % 2 === 0 ? "#4A6B52" : "#C77B5C",
                    opacity: 0.6,
                  }}
                />
              ))}
            </div>
          </div>
          {/* Sağ: CTA */}
          <div>
            <h2 className="mb-4 font-serif text-display-lg font-semibold text-on-surface">
              Hazır olduğunu sanıyorsun. <span className="italic text-primary">Kanıtla.</span>
            </h2>
            <p className="mb-8 font-sans text-body-lg leading-relaxed text-on-surface-variant">
              İş analisti olmak soru sormayı bilmekle başlar. Simülasyona gir, bir gün geçir,
              sonuçları gör.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/simulasyon"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 font-sans font-semibold text-white transition-colors duration-200 hover:bg-primary-light"
              >
                Simülasyona Başla
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/hakkimizda"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-on-surface/20 px-8 py-4 font-sans font-semibold text-on-surface transition-colors duration-200 hover:bg-background-tint"
              >
                Bizi Tanı
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

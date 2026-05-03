"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { useState } from "react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] as number[] },
};

const timeline = [
  {
    date: "MART 2025",
    title: "Fikir Doğuyor",
    desc: "Eğitimde ezberci yaklaşımı yıkmak adına ilk simülasyon motorumuzun temellerini attık.",
    align: "left" as const,
  },
  {
    date: "EYLÜL 2025",
    title: "Pilot Sektörler",
    desc: "Bankacılık ve Teknoloji sektörleri için ilk 10 senaryo yayınlandı ve 1.000 analist adayıyla test edildi.",
    align: "right" as const,
  },
  {
    date: "OCAK 2026",
    title: "Yapay Zeka Entegrasyonu",
    desc: "Geri bildirim sistemimiz, adayların kararlarını etik ve stratejik açılardan değerlendiren bir yapay zeka ile güçlendi.",
    align: "left" as const,
  },
  {
    date: "MART 2026",
    title: "Küresel Erişim",
    desc: "Analistin İş Günü platformu, 5 dilde tüm dünyaya açılarak analist adaylarının global standardı haline geldi.",
    align: "right" as const,
  },
];

const team = [
  {
    name: "Barış Ceylan",
    role: "KURUCU VE ÜRETİM LİDERİ",
    bio: "15 yıllık strateji ve analiz tecrübesini platformun kalbine yerleştiriyor.",
    initials: "BC",
    gradient: "from-[#1B3A2D] to-[#2D5A3D]",
  },
  {
    name: "İsmail Tayşi",
    role: "TEKNOLOJİ DİREKTÖRÜ",
    bio: "Simülasyon motorunun arkasındaki kompleks algoritmaların mimarı.",
    initials: "İT",
    gradient: "from-[#232924] to-[#32533B]",
  },
  {
    name: "Yaren Yurdakul",
    role: "DENEYİM TASARIMCISI",
    bio: "Adayların simülasyonda geçirdiği her dakikanın akıcı ve anlamlı olmasını sağlıyor.",
    initials: "YY",
    gradient: "from-[#2D3A2E] to-[#4A6B52]",
  },
];

export default function HakkimizdaPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="bg-background-warm">
      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <header className="mx-auto max-w-7xl px-6 pb-24 pt-20 text-center">
        <motion.div {...fadeUp}>
          <span className="mb-6 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            HİKAYEMİZ
          </span>
          <h1 className="mx-auto mb-16 max-w-4xl font-serif text-display-lg font-semibold italic leading-tight text-on-surface">
            İş analisti olmak, sınava girmek değil.
            <br />
            Bir gün geçirmek.
          </h1>
        </motion.div>

        <motion.div
          className="relative mx-auto h-[360px] w-full max-w-5xl select-none overflow-hidden rounded-xl md:h-[480px]"
          style={{
            background: "linear-gradient(135deg, #1B3A2D 0%, #32533B 55%, #232924 100%)",
          }}
          {...fadeUp}
        >
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-10 font-sans text-[10px] uppercase tracking-[0.25em] text-white/15">
            <div className="flex flex-wrap gap-8">
              <span>Requirements Doc</span>
              <span>Stakeholder Interview</span>
              <span>User Story Mapping</span>
            </div>
            <div className="flex flex-wrap justify-end gap-8">
              <span>Sprint Retrospective</span>
              <span>Gap Analysis</span>
              <span>Process Flow</span>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <p className="mb-3 font-serif text-3xl font-semibold italic md:text-5xl">
                Bir günün içinde
              </p>
              <p className="font-sans text-xs uppercase tracking-[0.35em] text-white/50">
                iş analistinin gerçek dünyası
              </p>
            </div>
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/20 to-transparent" />
        </motion.div>
      </header>

      {/* ── MİSYON ────────────────────────────────────────────────────── */}
      <section className="reading-column mb-32 px-6">
        <motion.div className="space-y-7" {...fadeUp}>
          <p className="font-sans text-body-lg leading-relaxed text-on-surface">
            İş analistliği dünyasına adım atmak isteyen herkes için en büyük engel, teorik bilginin
            pratik hayatla buluşamamasıydı. Biz, Analistin İş Günü olarak, bu boşluğu kapatmak için
            yola çıktık. Amacımız sadece öğretmek değil, yaşatmak.
          </p>
          <p className="font-sans text-body-lg leading-relaxed text-on-surface">
            Gerçek senaryolar, kriz anları ve belirsizliklerle dolu simülasyonlarımızla, adayların
            sadece yetkinliklerini değil, bir günün stresini ve heyecanını da deneyimlemelerini
            sağlıyoruz.
          </p>
          <p className="font-sans text-body-lg leading-relaxed text-on-surface">
            Çünkü iyi bir iş analisti; doğru cevabı ezberleyen değil, doğru soruyu soran,
            belirsizlikte yön bulan, paydaşlarla köprü kuran kişidir. Bu beceri ancak deneyimle
            kazanılır.
          </p>
        </motion.div>
      </section>

      {/* ── ALINTI ────────────────────────────────────────────────────── */}
      <section className="mb-32 bg-background-tint py-24">
        <motion.div className="reading-column px-6 text-center" {...fadeUp}>
          <Quote size={40} className="mx-auto mb-6 text-primary opacity-25" />
          <blockquote className="font-serif text-h1 font-semibold italic leading-tight text-primary">
            &ldquo;Doğru cevabı buldurmak değil, düşünme biçimini ortaya çıkarmak.&rdquo;
          </blockquote>
        </motion.div>
      </section>

      {/* ── TİMELİNE ──────────────────────────────────────────────────── */}
      <section className="mx-auto mb-32 max-w-3xl px-6">
        <motion.h2
          className="mb-16 text-center font-serif text-h2 font-semibold italic"
          {...fadeUp}
        >
          Yolculuğumuz
        </motion.h2>

        <div className="relative">
          {/* center line — desktop */}
          <div className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-border-soft md:block" />
          {/* left line — mobile */}
          <div className="absolute bottom-0 left-3 top-0 w-px bg-border-soft md:hidden" />

          <div className="space-y-16">
            {timeline.map((item, i) => (
              <motion.div
                key={item.date}
                className="relative md:grid md:grid-cols-2 md:gap-16"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.05,
                  ease: [0.32, 0.72, 0, 1] as number[],
                }}
              >
                {/* dot */}
                <div className="absolute left-3 top-2 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-primary ring-4 ring-background-warm md:left-1/2" />

                {item.align === "left" ? (
                  <>
                    <div className="pl-10 md:pl-0 md:text-right">
                      <time className="mb-2 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                        {item.date}
                      </time>
                      <h3 className="mb-2 font-serif text-h2 font-semibold italic text-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                        {item.desc}
                      </p>
                    </div>
                    <div className="hidden md:block" />
                  </>
                ) : (
                  <>
                    <div className="hidden md:block" />
                    <div className="pl-10 md:pl-0">
                      <time className="mb-2 block font-sans text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
                        {item.date}
                      </time>
                      <h3 className="mb-2 font-serif text-h2 font-semibold italic text-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                        {item.desc}
                      </p>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EKİP ──────────────────────────────────────────────────────── */}
      <section className="mx-auto mb-32 max-w-7xl px-6">
        <motion.h2
          className="mb-16 text-center font-serif text-h2 font-semibold italic"
          {...fadeUp}
        >
          Ekibimiz
        </motion.h2>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          {team.map((member, i) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.5,
                delay: i * 0.1,
                ease: [0.32, 0.72, 0, 1] as number[],
              }}
            >
              <div
                className={`mb-6 aspect-[3/4] overflow-hidden rounded-lg bg-gradient-to-br ${member.gradient} flex items-center justify-center`}
              >
                <span className="select-none font-serif text-7xl font-black italic text-white/15">
                  {member.initials}
                </span>
              </div>
              <h3 className="mb-1 font-serif text-h2 font-semibold italic text-on-surface">
                {member.name}
              </h3>
              <p className="mb-4 font-sans text-xs font-semibold tracking-[0.15em] text-secondary">
                {member.role}
              </p>
              <p className="font-sans text-sm leading-relaxed text-on-surface-variant">
                {member.bio}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── İLETİŞİM ──────────────────────────────────────────────────── */}
      <section className="bg-background-tint py-32">
        <div className="reading-column px-6">
          <motion.div className="mb-12 text-center" {...fadeUp}>
            <h2 className="mb-4 font-serif text-h1 font-semibold italic text-on-surface">
              Bizimle İletişime Geçin
            </h2>
            <p className="font-sans text-on-surface-variant">
              Sorularınız veya iş birliği önerileriniz için formumuzu doldurun.
            </p>
          </motion.div>

          <motion.div {...fadeUp}>
            {sent ? (
              <div className="py-16 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <svg
                    className="h-8 w-8 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <p className="font-serif text-xl italic text-on-surface">
                  Mesajınız alındı, en kısa sürede döneceğiz.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block font-sans text-xs font-semibold tracking-[0.15em] text-on-surface-variant">
                      İSİM
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-border-soft bg-background-warm px-4 py-3 text-sm text-on-surface outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block font-sans text-xs font-semibold tracking-[0.15em] text-on-surface-variant">
                      E-POSTA
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-lg border border-border-soft bg-background-warm px-4 py-3 text-sm text-on-surface outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block font-sans text-xs font-semibold tracking-[0.15em] text-on-surface-variant">
                    MESAJINIZ
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full resize-none rounded-lg border border-border-soft bg-background-warm px-4 py-3 text-sm text-on-surface outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-primary py-4 font-sans text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-light"
                >
                  Gönder
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}

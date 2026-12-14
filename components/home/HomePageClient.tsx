"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export interface HomeScenario {
  id: string;
  slug: string;
  title: string;
  sector: string;
  thumbnailUrl?: string | null;
  thumbnailColor?: string | null;
}

const SECTOR_GRADIENTS: Record<string, string> = {
  FİNTECH:
    "radial-gradient(ellipse at 40% 30%, rgba(141,171,148,.45) 0%, transparent 60%), linear-gradient(135deg, #1F2D24 0%, #3D5B44 70%, #4A6B52 100%)",
  "E-TİCARET":
    "radial-gradient(ellipse at 60% 40%, rgba(127,195,172,.45) 0%, transparent 60%), linear-gradient(135deg, #0F2A22 0%, #1A3D2B 70%, #2E5D4B 100%)",
  SAĞLIK:
    "radial-gradient(ellipse at 50% 50%, rgba(107,138,170,.4) 0%, transparent 60%), linear-gradient(135deg, #162028 0%, #2A3D50 70%, #4A5560 100%)",
  "SAĞLIK TECH":
    "radial-gradient(ellipse at 50% 50%, rgba(107,138,170,.4) 0%, transparent 60%), linear-gradient(135deg, #162028 0%, #2A3D50 70%, #4A5560 100%)",
  ÜRETİM:
    "radial-gradient(ellipse at 30% 60%, rgba(122,155,130,.5) 0%, transparent 60%), linear-gradient(135deg, #2F4636 0%, #4A6B52 70%, #7A9B82 100%)",
  LOJİSTİK:
    "radial-gradient(ellipse at 70% 40%, rgba(127,195,172,.35) 0%, transparent 60%), linear-gradient(135deg, #1F2D24 0%, #3D4836 70%, #6B7338 100%)",
  EĞİTİM:
    "radial-gradient(ellipse at 50% 40%, rgba(107,138,170,.45) 0%, transparent 60%), linear-gradient(135deg, #1a2030 0%, #2D5564 70%, #5A8590 100%)",
};

const SECTOR_LABELS: Record<string, string> = {
  FİNTECH: "— Fintech",
  "E-TİCARET": "— E-Ticaret",
  SAĞLIK: "— Sağlık",
  "SAĞLIK TECH": "— Sağlık",
  ÜRETİM: "— Üretim",
  LOJİSTİK: "— Lojistik",
  EĞİTİM: "— Eğitim",
};

const npcs = [
  {
    initials: "HB",
    num: "01",
    name: "Hakan Bey",
    role: "Üst Düzey Yönetici",
    quote: '"Sabah 9\'da masa başındayım. Sende ne var?"',
  },
  {
    initials: "AK",
    num: "02",
    name: "Ahmet K.",
    role: "Product Manager",
    quote: '"Sprint\'e ne giriyor, ne çıkıyor — listeni görelim."',
  },
  {
    initials: "EY",
    num: "03",
    name: "Elif Y.",
    role: "Kıdemli Geliştirici",
    quote: '"Requirement belirsizse kod yazamam. Nokta."',
  },
  {
    initials: "MÖ",
    num: "04",
    name: "Melis Ö.",
    role: "Müşteri Temsilcisi",
    quote: '"Müşteri beş dakikadır cevap bekliyor hâlâ."',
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
    a: "Yapay zeka dört boyutta analiz eder: analitik düşünme, paydaş yönetimi, önceliklendirme, iletişim kalitesi. Her metrik için ayrı açıklama ve öneri gelir.",
  },
  {
    q: "Ücretli mi?",
    a: "MVP sürecinde tamamen ücretsiz. Önce dene, beğenirsen ekip ve kurumsal paketlerini değerlendiririz.",
  },
  {
    q: "mulakatsorulari.com.tr ile nasıl ilişkili?",
    a: "Analist Rehberi, mulakatsorulari.com.tr ekosisteminin bir parçasıdır. Mülakat soruları teorik hazırlık, bu platform ise pratik simülasyon alanıdır.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] as number[] },
};

export function HomePageClient({ initialScenarios }: { initialScenarios: HomeScenario[] }) {
  const [openFaq, setOpenFaq] = useState<string>("");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {/* ── HERO STAGE ─────────────────────────────────────────────────── */}
      <section
        className="hero-stage"
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
          className="hero-card"
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 1320,
            borderRadius: 6,
            overflow: "hidden",
            boxShadow: "0 60px 120px rgba(0,0,0,0.55), 0 20px 40px rgba(0,0,0,0.35)",
          }}
        >
          {/* LEFT PANE */}
          <div
            style={{
              background: "#F5F0E8",
              padding: "56px 56px 48px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* Main content */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              {/* Platform label */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 36 }}>
                <span style={{ width: 36, height: 2, background: "#1a221d", flexShrink: 0 }} />
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                    color: "#1a221d",
                  }}
                >
                  İş Analisti Simülasyon Platformu
                </span>
              </div>

              {/* H1 */}
              <h1
                style={{
                  fontFamily: "var(--font-fraunces), serif",
                  fontSize: "clamp(34px, 3.6vw, 58px)",
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.06,
                  color: "#1A1A1A",
                  marginBottom: 22,
                }}
              >
                İş analistliğini
                <br />
                okumadan önce,
                <br />
                <em style={{ fontStyle: "italic", color: "#1a221d" }}>bir gün yaşa.</em>
              </h1>

              {/* Body */}
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.75,
                  color: "rgba(26,26,26,0.58)",
                  maxWidth: 400,
                  marginBottom: 36,
                }}
              >
                İş analisti olmak isteyenler için gerçek bir prova. Kriz senaryolarında paydaşlarla
                çalış, kararlar al, analiz yaz — teoriyi değil, mesleğin kendisini deneyimle.
              </p>

              {/* Buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
                <Link
                  href="/simulasyon"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 14,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "#FAF8F3",
                    textDecoration: "none",
                    background: "#1A1A1A",
                    padding: "15px 30px",
                  }}
                >
                  Simülasyona Başla →
                </Link>
                <Link
                  href="#konsept"
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "rgba(26,26,26,0.5)",
                    textDecoration: "none",
                  }}
                >
                  Nasıl Çalışır?
                </Link>
              </div>
            </div>

            {/* Bottom steps */}
            <div style={{ marginTop: 48 }}>
              <div
                style={{
                  width: "100%",
                  height: 1,
                  background: "rgba(26,26,26,0.12)",
                  marginBottom: 24,
                }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                {[
                  { num: "01", label: "Senaryo & seviye seç" },
                  { num: "02", label: "Bir iş gününü yaşa" },
                  { num: "03", label: "Performansını gör" },
                ].map((step) => (
                  <div key={step.num}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#1a221d",
                        marginBottom: 5,
                        letterSpacing: "0.04em",
                      }}
                    >
                      {step.num}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "rgba(26,26,26,0.5)",
                        lineHeight: 1.4,
                      }}
                    >
                      {step.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT PANE — cinematic photo */}
          <div
            style={{
              position: "relative",
              background: "#090e0c",
              overflow: "hidden",
            }}
          >
            {/* Photo */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "url('/hero-office.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: "brightness(0.65) saturate(0.75)",
              }}
            />

            {/* Vignette overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(135deg, rgba(9,14,12,0.35) 0%, rgba(9,14,12,0.1) 50%, rgba(9,14,12,0.45) 100%)",
                zIndex: 1,
              }}
            />

            {/* Vertical text */}
            <div
              style={{
                position: "absolute",
                right: 20,
                top: "50%",
                transform: "translateY(-50%) rotate(90deg)",
                transformOrigin: "center",
                zIndex: 10,
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.4em",
                textTransform: "uppercase",
                color: "rgba(242,238,230,0.28)",
                whiteSpace: "nowrap",
              }}
            >
              SİMÜLASYON · 2026
            </div>

            {/* Bottom badge */}
            <div
              style={{
                position: "absolute",
                bottom: 28,
                left: 28,
                zIndex: 10,
                display: "flex",
                alignItems: "center",
                gap: 9,
                background: "rgba(9,14,12,0.65)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 100,
                padding: "9px 18px",
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#E05C44",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  color: "rgba(242,238,230,0.85)",
                }}
              >
                Simülasyon · 09:00 Pazartesi
              </span>
            </div>
          </div>
        </motion.div>

        <div
          className="hero-scroll-hint"
          style={{
            position: "fixed",
            left: 48,
            bottom: 32,
            zIndex: 30,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(242,238,230,0.55)",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          Aşağı Kaydır
          <span
            style={{
              width: 1,
              height: 28,
              background: "linear-gradient(180deg, rgba(242,238,230,0.55), transparent)",
            }}
          />
        </div>
        <div className="page-indicator">
          <span className="now">01</span>
          <span>—</span>
          <span>06</span>
        </div>
      </section>

      {/* ── SECTION 02 — KONSEPT ────────────────────────────────────────── */}
      <section className="ed-section" id="konsept">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">02 · Konsept</div>
            <h2 className="ed-h2">
              Soru çözmek değil.
              <br />
              Bir <em>gün</em> yaşamak.
            </h2>
            <p className="ed-lede">
              Anlatım yok, video yok, ders yok. Inbox açılır, paydaşlar yazar, saat ilerler. Sen
              kararı verirsin, simülasyon sonucu çıkartır. Sahada öğrenmeye en yakın hâliyle:
              yaparak.
            </p>
          </motion.div>

          {[
            {
              num: "— 01 / Paydaşlar",
              title: "Inbox açılır,\ngündem zaten dolu",
              meta: [] as string[],
              body: "Hakan Bey'den acil bir mesaj. Elif'ten cevap bekleyen bir requirement. Ahmet'in sprint sorusu. İlk yarım saatte ne yaparsın, neyi sonraya bırakırsın?",
              href: "/simulasyon",
              cta: "Devam Et",
            },
            {
              num: "— 02 / Deliverable",
              title: "Net cevap yok.\nSen üretirsin.",
              meta: [] as string[],
              body: "Çoktan seçmeli yok. Boş bir editör, bir paydaş, bir deadline. Yazdığın her satır skorlanır — netlik, önceliklendirme, analitik kalite, ton.",
              href: "/simulasyon",
              cta: "Devam Et",
            },
            {
              num: "— 03 / Değerlendirme",
              title: "Performans,\ndört boyutta",
              meta: [] as string[],
              body: "Radar chart, satır satır feedback, hangi NPC'nin neye nasıl tepki verdiği. Doğru cevap yerine düşünme biçimin değerlendirilir.",
              href: "/simulasyon",
              cta: "Devam Et",
            },
          ].map((row, i) => (
            <motion.div
              key={i}
              className="scn-row"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="scn-left">
                <div>
                  <div className="scn-num">{row.num}</div>
                  <h3 className="scn-title" style={{ whiteSpace: "pre-line" }}>
                    {row.title}
                  </h3>
                </div>
                {row.meta.length > 0 && (
                  <div className="scn-meta">
                    {row.meta.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="scn-right">
                <p className="scn-body">{row.body}</p>
                <Link href={row.href} className="scn-cta">
                  {row.cta} <span className="line" /> →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── MANİFESTO / FELSEFe ──────────────────────────────────────────── */}
      <section
        className="ed-section dark"
        style={{
          position: "relative",
          background:
            "radial-gradient(ellipse at 20% 30%, #2a3a2e 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, #1c2620 0%, transparent 50%), linear-gradient(180deg, #0e1311 0%, #1a221d 100%)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/app-preview.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(40px) brightness(0.42)",
            opacity: 0.6,
            zIndex: 0,
          }}
        />
        <div
          className="ed-inner"
          style={{ padding: "180px 48px", position: "relative", zIndex: 1 }}
        >
          <motion.div {...fadeUp}>
            <div className="ed-overline" style={{ color: "var(--terracotta-300)" }}>
              — Felsefe
            </div>
            <blockquote
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontStyle: "italic",
                fontSize: "clamp(36px, 5vw, 72px)",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                maxWidth: 1100,
                fontWeight: 500,
                color: "#FAF8F3",
              }}
            >
              &ldquo;Doğru cevabı buldurmak değil,
              <br />
              <em style={{ color: "var(--terracotta-300)" }}>düşünme biçimini ortaya çıkarmak.</em>
              &rdquo;
            </blockquote>
            <div
              style={{
                marginTop: 48,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "rgba(242,238,230,0.4)",
              }}
            >
              — Platform Manifestosu · 2026
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 03 — SEVİYELER ───────────────────────────────────────── */}
      <section className="ed-section" id="seviyeler">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">03 · Seviyeler</div>
            <h2 className="ed-h2">
              Hangi seviyedesin?
              <br />
              <em>Seç, başla.</em>
            </h2>
          </motion.div>

          <motion.div
            className="levels-grid"
            style={{ gap: 0 }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
          >
            {[
              {
                badge: "01 · Stajyer",
                title: "Rehberli Deneyim",
                desc: "Adım adım yönlendirme, çoktan seçmeli kararlar, anlık feedback. İlk kez deneyen için ideal.",
                time: "~20 dk",
                features: ["Yapılandırılmış görevler", "Çoktan seçmeli kararlar", "Anlık ipuçları"],
                accent: false,
              },
              {
                badge: "02 · Mid-Level",
                title: "Serbest Bırakılmış",
                desc: "Görevler net, kararlar sana kalmış. Açık uçlu sorular, gerçek yazma alanı. Asıl deneyim burada başlar.",
                time: "~40 dk",
                features: [
                  "Kısa rapor (200-500 kelime)",
                  "Zaman baskısı aktif",
                  "Yorum sonrası feedback",
                ],
                accent: true,
                recommended: true,
              },
              {
                badge: "03 · Senior",
                title: "Tam Simülasyon",
                desc: "Pressure event'ler, çelişen paydaş beklentileri, eksik bilgi. Kariyer değerlendirmesine hazır deneyim.",
                time: "~75 dk",
                features: [
                  "Bölümlü BRD editörü",
                  "Beklenmedik pressure event'ler",
                  "Radar chart analiz",
                ],
                accent: false,
              },
            ].map((lv, i) => (
              <div
                key={i}
                style={{
                  padding: "48px 40px",
                  borderTop: "1px solid rgba(26,26,26,0.1)",
                  borderRight: i < 2 ? "1px solid rgba(26,26,26,0.1)" : "none",
                  background: lv.accent ? "rgba(127,195,172,0.07)" : "transparent",
                  position: "relative",
                }}
              >
                {lv.recommended && (
                  <div
                    style={{
                      position: "absolute",
                      top: 20,
                      right: 24,
                      fontSize: 9,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      background: "var(--terracotta-500)",
                      color: "#FAF8F3",
                      padding: "3px 8px",
                    }}
                  >
                    Önerilen
                  </div>
                )}
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: lv.accent ? "var(--terracotta-500)" : "rgba(26,26,26,0.45)",
                    marginBottom: 20,
                  }}
                >
                  {lv.badge}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-fraunces), serif",
                    fontSize: 28,
                    fontWeight: 600,
                    letterSpacing: "-0.02em",
                    color: "#1A1A1A",
                    marginBottom: 16,
                  }}
                >
                  {lv.title}
                </div>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.65,
                    color: "rgba(26,26,26,0.6)",
                    marginBottom: 28,
                  }}
                >
                  {lv.desc}
                </p>
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    marginBottom: 32,
                  }}
                >
                  {lv.features.map((f) => (
                    <li
                      key={f}
                      style={{
                        fontSize: 13,
                        color: "rgba(26,26,26,0.55)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          width: 16,
                          height: 1,
                          background: "var(--terracotta-500)",
                          flexShrink: 0,
                        }}
                      />
                      {f}
                    </li>
                  ))}
                </ul>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderTop: "1px solid rgba(26,26,26,0.08)",
                    paddingTop: 20,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: 11,
                      color: "rgba(26,26,26,0.35)",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {lv.time}
                  </span>
                  <Link
                    href="/simulasyon"
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: lv.accent ? "var(--terracotta-500)" : "rgba(26,26,26,0.5)",
                      textDecoration: "none",
                    }}
                  >
                    Başla →
                  </Link>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 04 — SENARYOLAR ─────────────────────────────────────── */}
      <section
        className="ed-section dark"
        id="senaryolar"
        style={{
          position: "relative",
          background:
            "radial-gradient(ellipse at 20% 30%, #2a3a2e 0%, transparent 50%), radial-gradient(ellipse at 80% 70%, #1c2620 0%, transparent 50%), linear-gradient(180deg, #0e1311 0%, #1a221d 100%)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/app-preview.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(40px) brightness(0.42)",
            opacity: 0.6,
            zIndex: 0,
          }}
        />
        <div className="ed-inner" style={{ position: "relative", zIndex: 1 }}>
          <motion.div {...fadeUp}>
            <div className="ed-overline">04 · Senaryolar</div>
            <h2 className="ed-h2">
              Gerçek sektörler.
              <br />
              Gerçek <em>krizler</em>.
            </h2>
          </motion.div>

          {initialScenarios.map((scenario, i) => {
            const bg = SECTOR_GRADIENTS[scenario.sector] ?? SECTOR_GRADIENTS["FİNTECH"];
            const sectorLabel = SECTOR_LABELS[scenario.sector] ?? `— ${scenario.sector}`;
            return (
              <motion.div
                key={scenario.id}
                className="scn-row"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.32, 0.72, 0, 1] }}
              >
                <div className="scn-left">
                  <div>
                    <div className="scn-num" style={{ color: "rgba(242,238,230,0.45)" }}>
                      {sectorLabel}
                    </div>
                    <h3 className="scn-title" style={{ color: "#FAF8F3" }}>
                      {scenario.title}
                    </h3>
                  </div>
                </div>
                <div className="scn-right">
                  <div
                    style={{
                      flex: 1,
                      minHeight: 200,
                      borderRadius: 2,
                      position: "relative",
                      overflow: "hidden",
                      ...(scenario.thumbnailUrl
                        ? {
                            backgroundImage: `url(${scenario.thumbnailUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : { background: bg }),
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(180deg, transparent 30%, rgba(14,19,17,0.75) 100%)",
                      }}
                    />
                    <Link
                      href={`/simulasyon/${scenario.slug}/seviye`}
                      style={{
                        position: "absolute",
                        bottom: 20,
                        left: 20,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 12,
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#FAF8F3",
                        textDecoration: "none",
                        zIndex: 2,
                      }}
                    >
                      Senaryoyu Aç
                      <span
                        style={{
                          display: "inline-block",
                          width: 32,
                          height: 1,
                          background: "#FAF8F3",
                        }}
                      />
                      →
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 05 — KARAKTERLER ─────────────────────────────────────── */}
      <section className="ed-section" id="karakterler">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">05 · Karakterler</div>
            <h2 className="ed-h2">
              Gerçek beklentiler,
              <br />
              gerçek <em>baskı</em>.
            </h2>
            <p className="ed-lede" style={{ marginBottom: 64 }}>
              Her NPC&apos;nin farklı sabırsızlık eşiği var. Hakan Bey detaydan kaçınır, Elif
              belirsizliğe tahammül etmez. Onları doğru okumadan günü bitiremezsin.
            </p>
          </motion.div>

          <motion.div
            className="npc-strip"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
          >
            {npcs.map((npc) => (
              <div key={npc.num} className="npc-cell">
                <div className="npc-portrait">{npc.initials}</div>
                <div className="npc-num">{npc.num}</div>
                <div>
                  <div className="npc-name">{npc.name}</div>
                  <div className="npc-role">{npc.role}</div>
                </div>
                <div className="npc-quote">{npc.quote}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SSS ──────────────────────────────────────────────────────────── */}
      <section className="ed-section" id="sss">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">SSS</div>
            <h2 className="ed-h2">Soru işaretlerin varsa.</h2>
          </motion.div>

          <Accordion.Root
            type="single"
            collapsible
            value={openFaq}
            onValueChange={setOpenFaq}
            style={{ borderTop: "1px solid rgba(26,26,26,0.12)" }}
          >
            {faqs.map((faq, i) => (
              <Accordion.Item
                key={i}
                value={`faq-${i}`}
                style={{ borderBottom: "1px solid rgba(26,26,26,0.12)" }}
              >
                <Accordion.Trigger
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "28px 0",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-fraunces), serif",
                      fontSize: 22,
                      fontWeight: 600,
                      letterSpacing: "-0.01em",
                      color: "#1A1A1A",
                    }}
                  >
                    {faq.q}
                  </span>
                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      color: "rgba(26,26,26,0.5)",
                      transform: openFaq === `faq-${i}` ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}
                  />
                </Accordion.Trigger>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <p
                    style={{
                      paddingBottom: 28,
                      fontSize: 16,
                      lineHeight: 1.7,
                      color: "rgba(26,26,26,0.65)",
                    }}
                  >
                    {faq.a}
                  </p>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="ed-section">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">06 · Başla</div>
          </motion.div>
          <motion.div
            className="cta-grid"
            style={{ alignItems: "end" }}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
          >
            <h2
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: "clamp(48px, 6vw, 88px)",
                lineHeight: 0.95,
                letterSpacing: "-0.035em",
                fontWeight: 600,
                color: "#1A1A1A",
              }}
            >
              Hazır olduğunu
              <br />
              sanıyorsun.
              <br />
              <em style={{ fontStyle: "italic", color: "var(--terracotta-500)" }}>Kanıtla.</em>
            </h2>
            <div>
              <p
                style={{
                  fontSize: 16,
                  lineHeight: 1.7,
                  color: "rgba(26,26,26,0.65)",
                  maxWidth: 460,
                  marginBottom: 32,
                }}
              >
                İş analisti olmak soru sormayı bilmekle başlar. Simülasyona gir, bir gün geçir,
                sonuçları gör. İlk senaryo ücretsiz.
              </p>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
                <Link href="/simulasyon" className="btn-editorial">
                  Simülasyona Başla <span>→</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

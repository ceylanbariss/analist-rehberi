"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";

interface HomeScenario {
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
    "radial-gradient(ellipse at 60% 40%, rgba(224,168,146,.45) 0%, transparent 60%), linear-gradient(135deg, #2a1810 0%, #3D2A22 70%, #6B4838 100%)",
  SAĞLIK:
    "radial-gradient(ellipse at 50% 50%, rgba(107,138,170,.4) 0%, transparent 60%), linear-gradient(135deg, #162028 0%, #2A3D50 70%, #4A5560 100%)",
  "SAĞLIK TECH":
    "radial-gradient(ellipse at 50% 50%, rgba(107,138,170,.4) 0%, transparent 60%), linear-gradient(135deg, #162028 0%, #2A3D50 70%, #4A5560 100%)",
  ÜRETİM:
    "radial-gradient(ellipse at 30% 60%, rgba(122,155,130,.5) 0%, transparent 60%), linear-gradient(135deg, #2F4636 0%, #4A6B52 70%, #7A9B82 100%)",
  LOJİSTİK:
    "radial-gradient(ellipse at 70% 40%, rgba(199,123,92,.35) 0%, transparent 60%), linear-gradient(135deg, #1F2D24 0%, #3D4836 70%, #6B7338 100%)",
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

// ── DATA ──────────────────────────────────────────────────────────────────────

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

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] as number[] },
};

// ── PAGE ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<string>("");
  const [homeScenarios, setHomeScenarios] = useState<HomeScenario[]>([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);

  useEffect(() => {
    fetch("/api/scenarios")
      .then((r) => r.json())
      .then((data) => setHomeScenarios(data.scenarios ?? []))
      .catch(() => {})
      .finally(() => setScenariosLoading(false));
  }, []);

  return (
    <>
      {/* ── HERO STAGE ─────────────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          padding: "96px 48px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* The cinematic split card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 1320,
            aspectRatio: "16 / 9",
            maxHeight: "calc(100vh - 144px)",
            borderRadius: 6,
            overflow: "hidden",
            boxShadow: "0 60px 120px rgba(0,0,0,0.55), 0 20px 40px rgba(0,0,0,0.35)",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            background: "#0e1311",
          }}
        >
          {/* LEFT PANE — warm light */}
          <div
            style={{
              position: "relative",
              background:
                "radial-gradient(ellipse at 30% 40%, rgba(255,255,255,0.95) 0%, rgba(248,243,233,0.85) 40%, rgba(232,220,200,0.75) 100%)",
              overflow: "hidden",
            }}
          >
            {/* Subtle warm color blobs */}
            <div
              style={{
                position: "absolute",
                inset: "-10%",
                background:
                  "radial-gradient(circle at 20% 30%, rgba(199,123,92,0.18) 0%, transparent 35%), radial-gradient(circle at 70% 70%, rgba(122,155,130,0.22) 0%, transparent 45%)",
                filter: "blur(60px)",
              }}
            />

            {/* Follow / social strip (top-left of pane) */}
            <div
              style={{
                position: "absolute",
                top: 32,
                left: 40,
                zIndex: 20,
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "rgba(26,26,26,0.65)",
                  whiteSpace: "nowrap",
                }}
              >
                Bizi Takip Et
              </span>
              <div style={{ display: "flex", gap: 14 }}>
                {[
                  { label: "LinkedIn", href: "https://linkedin.com" },
                  { label: "X", href: "https://twitter.com" },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: "rgba(26,26,26,0.5)",
                      textDecoration: "none",
                    }}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Bottom-left meta block */}
            <div
              style={{
                position: "absolute",
                bottom: 48,
                left: 48,
                zIndex: 10,
                maxWidth: 320,
                color: "#1A1A1A",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 24, marginBottom: 16 }}>
                <span
                  style={{
                    fontFamily: "var(--font-fraunces), serif",
                    fontSize: 44,
                    fontWeight: 600,
                    letterSpacing: "-0.04em",
                    lineHeight: 1,
                    color: "#1A1A1A",
                  }}
                >
                  01
                </span>
                <div style={{ paddingTop: 8 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#1A1A1A",
                      marginBottom: 8,
                    }}
                  >
                    Senaryonu Seç
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[true, false, false].map((a, i) => (
                      <span
                        key={i}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: a ? "rgba(26,26,26,0.85)" : "transparent",
                          border: "1px solid rgba(26,26,26,0.4)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <p
                style={{
                  fontSize: 11,
                  lineHeight: 1.7,
                  color: "rgba(26,26,26,0.6)",
                  maxWidth: 280,
                  marginBottom: 24,
                }}
              >
                İş analistinin bir gününü, bir gün olarak yaşa. Fintech, e-ticaret ya da sağlık —
                gerçek senaryolar, gerçek karakterler, gerçek kararlar.
              </p>
              <Link
                href="/simulasyon"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#1A1A1A",
                  textDecoration: "none",
                }}
              >
                Tüm Senaryolar
                <span
                  style={{
                    display: "inline-block",
                    width: 64,
                    height: 1,
                    background: "#1A1A1A",
                  }}
                />
                →
              </Link>
            </div>
          </div>

          {/* RIGHT PANE — dark atmospheric */}
          <div
            style={{
              position: "relative",
              background: "#0e1311",
              overflow: "hidden",
            }}
          >
            {/* Hero background photo */}
            <img
              src="/hero-office.jpg"
              alt=""
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
              }}
            />
            {/* Atmospheric gradient overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(ellipse at 40% 50%, rgba(74,107,82,0.15) 0%, transparent 60%), linear-gradient(180deg, rgba(14,19,17,0.45) 0%, rgba(14,19,17,0.65) 100%)",
              }}
            />

            {/* Card-level nav (top-right) */}
            <nav
              style={{
                position: "absolute",
                top: 32,
                right: 40,
                zIndex: 20,
                display: "flex",
                gap: 32,
              }}
            >
              {[
                { label: "Senaryolar", href: "#senaryolar" },
                { label: "Seviyeler", href: "#seviyeler" },
                { label: "Karakterler", href: "#karakterler" },
                { label: "Hakkımızda", href: "/hakkimizda" },
              ].map((n) => (
                <Link
                  key={n.label}
                  href={n.href}
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "rgba(242,238,230,0.8)",
                    textDecoration: "none",
                  }}
                >
                  {n.label}
                </Link>
              ))}
            </nav>

            {/* Vertical right text */}
            <div
              style={{
                position: "absolute",
                right: 24,
                top: "50%",
                transform: "translateY(-50%) rotate(90deg)",
                transformOrigin: "center",
                zIndex: 10,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.4em",
                textTransform: "uppercase",
                color: "rgba(242,238,230,0.4)",
                whiteSpace: "nowrap",
              }}
            >
              SİMÜLASYON · 2026
            </div>
          </div>

          {/* MASSIVE WORD OVERLAY */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              alignItems: "center",
              pointerEvents: "none",
              zIndex: 5,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontWeight: 600,
                fontSize: "clamp(60px, 8vw, 140px)",
                lineHeight: 0.85,
                letterSpacing: "-0.05em",
                justifySelf: "end",
                color: "rgba(26,26,26,0.35)",
                filter: "brightness(0.6) contrast(1.1)",
              }}
            >
              analist
            </span>
            <span
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontWeight: 600,
                fontSize: "clamp(60px, 8vw, 140px)",
                lineHeight: 0.85,
                letterSpacing: "-0.05em",
                justifySelf: "start",
                color: "#FAF8F3",
              }}
            >
              rehberi
            </span>
          </div>
        </motion.div>

        {/* Fixed page chrome */}
        <div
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
              num: "— 01 / Inbox",
              title: "Sabah açılır,\ngündem zaten dolu",
              meta: ["~ 25 dk", "Stajyer Seviye"],
              body: "Hakan Bey'den acil bir mesaj. Elif'ten cevap bekleyen bir requirement. Ahmet'in sprint sorusu. İlk yarım saatte ne yaparsın, neyi sonraya bırakırsın?",
              href: "/simulasyon",
              cta: "Devam Et",
            },
            {
              num: "— 02 / Karar",
              title: "Net cevap yok.\nSen üretirsin.",
              meta: ["~ 45 dk", "Mid-Level"],
              body: "Çoktan seçmeli yok. Boş bir editör, bir paydaş, bir deadline. Yazdığın her satır skorlanır — netlik, önceliklendirme, analitik kalite, ton.",
              href: "/simulasyon",
              cta: "Devam Et",
            },
            {
              num: "— 03 / Geri Bildirim",
              title: "Performans,\ndört boyutta",
              meta: ["~ 60 dk", "Senior Tam"],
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
                <div className="scn-meta">
                  {row.meta.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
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

      {/* ── SECTION 03 — SENARYOLAR ─────────────────────────────────────── */}
      <section className="ed-section dark" id="senaryolar">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">03 · Senaryolar</div>
            <h2 className="ed-h2">
              Üç sektör.
              <br />
              Üç farklı <em>kriz</em>.
            </h2>
          </motion.div>

          {scenariosLoading
            ? [0, 1, 2].map((i) => (
                <div key={i} className="scn-row" style={{ opacity: 0.35, pointerEvents: "none" }}>
                  <div className="scn-left">
                    <div>
                      <div
                        className="scn-num"
                        style={{
                          color: "rgba(242,238,230,0.2)",
                          background: "rgba(242,238,230,0.08)",
                          borderRadius: 2,
                          width: 80,
                          height: 12,
                        }}
                      />
                      <div
                        className="scn-title"
                        style={{
                          background: "rgba(242,238,230,0.08)",
                          borderRadius: 2,
                          width: 200,
                          height: 40,
                          marginTop: 12,
                        }}
                      />
                    </div>
                  </div>
                  <div className="scn-right">
                    <div
                      style={{
                        flex: 1,
                        minHeight: 200,
                        background: "rgba(242,238,230,0.05)",
                        borderRadius: 2,
                      }}
                    />
                  </div>
                </div>
              ))
            : homeScenarios.map((scenario, i) => {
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
                              "linear-gradient(180deg, transparent 0%, rgba(14,19,17,0.5) 100%)",
                          }}
                        />
                      </div>
                      <Link
                        href={`/simulasyon/${scenario.slug}/seviye`}
                        className="scn-cta"
                        style={{ color: "#FAF8F3" }}
                      >
                        Senaryoyu Aç <span className="line" style={{ background: "#FAF8F3" }} /> →
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
        </div>
      </section>

      {/* ── SECTION 04 — KARAKTERLERNipc Strip ─────────────────────────── */}
      <section className="ed-section" id="karakterler">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">04 · Karakterler</div>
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

      {/* ── SECTION 05 — SEVİYELER ───────────────────────────────────────── */}
      <section className="ed-section dark" id="seviyeler">
        <div className="ed-inner">
          <motion.div {...fadeUp}>
            <div className="ed-overline">05 · Seviyeler</div>
            <h2 className="ed-h2">
              Hangi seviyedesin?
              <br />
              <em>Seç, başla.</em>
            </h2>
          </motion.div>

          <motion.div
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}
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
                  "Açık uçlu yazma görevleri",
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
                  "Rich text editor",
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
                  borderTop: "1px solid rgba(242,238,230,0.12)",
                  borderRight: i < 2 ? "1px solid rgba(242,238,230,0.12)" : "none",
                  background: lv.accent ? "rgba(199,123,92,0.06)" : "transparent",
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
                    color: lv.accent ? "var(--terracotta-300)" : "rgba(242,238,230,0.5)",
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
                    color: "#FAF8F3",
                    marginBottom: 16,
                  }}
                >
                  {lv.title}
                </div>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.65,
                    color: "rgba(242,238,230,0.65)",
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
                        color: "rgba(242,238,230,0.55)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          width: 16,
                          height: 1,
                          background: "var(--terracotta-300)",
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
                    borderTop: "1px solid rgba(242,238,230,0.08)",
                    paddingTop: 20,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: 11,
                      color: "rgba(242,238,230,0.4)",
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
                      color: lv.accent ? "var(--terracotta-300)" : "rgba(242,238,230,0.6)",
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

      {/* ── MANİFESTO ────────────────────────────────────────────────────── */}
      <section className="ed-section dark">
        <div className="ed-inner" style={{ padding: "180px 48px" }}>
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
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 80,
              alignItems: "end",
            }}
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
                <Link
                  href="/hakkimizda"
                  className="btn-editorial-ghost"
                  style={{ color: "#1A1A1A" }}
                >
                  Bizi Tanı
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

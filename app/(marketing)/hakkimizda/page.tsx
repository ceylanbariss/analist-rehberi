"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] as number[] },
};

export default function HakkimizdaPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <>
      {/* ── ARTICLE HERO ─────────────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "140px 48px 80px",
          maxWidth: 1320,
          margin: "0 auto",
          color: "#FAF8F3",
        }}
      >
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: "monospace",
            fontSize: 11,
            color: "rgba(242,238,230,0.5)",
            letterSpacing: "0.06em",
            marginBottom: 40,
          }}
        >
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
            Anasayfa
          </Link>
          <span style={{ color: "rgba(242,238,230,0.25)" }}>/</span>
          <span style={{ color: "#FAF8F3" }}>Hakkımızda</span>
        </div>

        {/* Hero: staggered full-width headline */}
        <div style={{ paddingTop: 8 }}>
          {/* Overline */}
          <motion.div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(242,238,230,0.35)",
              marginBottom: 52,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
          >
            <span
              style={{
                width: 32,
                height: 1,
                background: "rgba(242,238,230,0.2)",
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            03 · Hakkımızda
          </motion.div>

          {/* Line 1 — sol, dolgu */}
          <motion.h1
            style={{
              fontFamily: "var(--font-fraunces), serif",
              fontWeight: 600,
              fontSize: "clamp(42px, 5.8vw, 92px)",
              lineHeight: 1.0,
              letterSpacing: "-0.04em",
              color: "#FAF8F3",
              margin: 0,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.05, ease: [0.32, 0.72, 0, 1] }}
          >
            İş analisti olmak,
          </motion.h1>

          {/* Line 2 — sağ, kontur */}
          <motion.div
            style={{ textAlign: "right" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.32, 0.72, 0, 1] }}
          >
            <span
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontWeight: 600,
                fontSize: "clamp(42px, 5.8vw, 92px)",
                lineHeight: 1.0,
                letterSpacing: "-0.04em",
                color: "transparent",
                WebkitTextStroke: "1.5px rgba(242,238,230,0.55)",
              }}
            >
              sınava girmek değil.
            </span>
          </motion.div>

          {/* Line 3 — sol + açıklama sağda */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.19, ease: [0.32, 0.72, 0, 1] }}
          >
            <span
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontWeight: 600,
                fontSize: "clamp(42px, 5.8vw, 92px)",
                lineHeight: 1.0,
                letterSpacing: "-0.04em",
                color: "#FAF8F3",
              }}
            >
              Bir <em style={{ fontStyle: "italic", color: "var(--terracotta-300)" }}>gün</em>{" "}
              geçirmek.
            </span>
          </motion.div>
        </div>
      </section>

      {/* ── FEATURED IMAGE ──────────────────────────────────────────────── */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1320,
          margin: "0 auto",
          padding: "0 48px 100px",
        }}
      >
        <motion.div
          style={{
            width: "100%",
            aspectRatio: "16 / 7",
            background: "#0e1311",
            position: "relative",
            overflow: "hidden",
            borderRadius: 2,
          }}
          {...fadeUp}
        >
          <img
            src="/app-preview.jpg"
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(14,19,17,0.05) 0%, rgba(14,19,17,0.25) 100%)",
            }}
          />
          <span
            style={{
              position: "absolute",
              bottom: 16,
              left: 16,
              fontFamily: "monospace",
              fontSize: 10,
              color: "rgba(255,255,255,0.45)",
              letterSpacing: "0.06em",
              zIndex: 1,
            }}
          >
            [ kurucu masası · 2026 ]
          </span>
        </motion.div>
      </div>

      {/* ── SECTION 01 — MİSYON ─────────────────────────────────────────── */}
      <section className="ed-art-section">
        <div className="ed-art-inner">
          <div className="ed-art-num">01</div>
          <div className="ed-art-body">
            <motion.div className="ed-art-eyebrow" {...fadeUp}>
              Misyon
            </motion.div>
            <motion.h2 className="ed-art-h2" {...fadeUp}>
              Tohum, bir <em>mülakat dönüşünde</em> atıldı.
            </motion.h2>
            <motion.div {...fadeUp}>
              <p>
                Bir arkadaşım mülakattan döndü.{" "}
                <strong>&ldquo;Tüm kavramları biliyordum,&rdquo;</strong> dedi, &ldquo;ama o soru
                gelince donup kaldım: &lsquo;Bir iş gününüzü anlatın.&rsquo;&rdquo; Hazırlıksızdı —
                çünkü hiç yaşamamıştı.
              </p>
              <p>
                İşte o an bu platformun tohumu atıldı. İş analisti olmayı öğretmek için doğru soru
                şu değil: <em>&ldquo;Nedir bir iş analisti?&rdquo;</em> Doğru soru şu:{" "}
                <strong>&ldquo;Bir iş analistinin günü nasıl geçer?&rdquo;</strong>
              </p>
              <p>
                Ve bu soruya en doğru cevap, bir ders videosu ya da kitap değil — gerçek zamanlı bir
                simülasyon. Inbox&apos;ı yönet. Paydaşları dengele. Kriz altında karar ver.
              </p>
              <blockquote className="pull-quote">
                &ldquo;Doğru cevabı buldurmak değil,
                <br />
                <em>düşünme biçimini ortaya çıkarmak.</em>&rdquo;
              </blockquote>
              <p>
                Bu felsefe platformun her tasarım kararını şekillendiriyor. Senaryolar doğru/yanlış
                mantığıyla kurgulanmıyor. Kararlarının neden öyle olduğu, farklı bağlamlarda nasıl
                değişeceği — bunlar değerlendiriliyor.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SECTION 02 — FELSEFE ─────────────────────────────────────────── */}
      <section className="ed-art-section dark">
        <div className="ed-art-inner">
          <div className="ed-art-num">02</div>
          <div className="ed-art-body">
            <motion.div className="ed-art-eyebrow" {...fadeUp}>
              Felsefe
            </motion.div>
            <motion.h2 className="ed-art-h2" {...fadeUp}>
              Neden <em>böyle</em> yaptık?
            </motion.h2>
            <motion.div {...fadeUp}>
              <p>
                Mülakat hazırlık platformları genellikle iki yoldan birini seçer: soru–cevap arşivi
                ya da video ders serisi. Her ikisi de önemli. Ama ikisi de şunu kaçırıyor:{" "}
                <strong>bağlam içinde pratik.</strong>
              </p>
              <p>
                Bir iş analistinin değeri, bildiği kavramlardan değil, anlık karar verme biçiminden
                geliyor. Hangi paydaşı önce yanıtlarsın? Teknik belirsizliği kim netleştirir? PM ile
                geliştirici çelişince arabulucu mu olursun, yönlendirici mi? Bunlar sınav sorusu
                değil — bunlar bir <em>iş günü</em>.
              </p>
              <p>Biz bunu simüle etmeye çalıştık.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SECTION 03 — SÜREÇ / TIMELINE ───────────────────────────────── */}
      <section className="ed-art-section">
        <div className="ed-art-inner">
          <div className="ed-art-num">03</div>
          <div className="ed-art-body">
            <motion.div className="ed-art-eyebrow" {...fadeUp}>
              Süreç
            </motion.div>
            <motion.h2 className="ed-art-h2" {...fadeUp}>
              Nasıl <em>buraya</em> geldik?
            </motion.h2>
            <motion.div className="timeline" {...fadeUp}>
              {[
                {
                  date: "Mart · 2025",
                  title: "Konsept Doğdu",
                  body: 'Mülakat hazırlığında yaşanan "biliyorum ama yapamıyorum" paradoksunu çözmek için simülasyon fikri ortaya çıktı.',
                },
                {
                  date: "Haziran · 2025",
                  title: "İlk Prototip",
                  body: "Fintech senaryosu ilk kez 12 aday ile test edildi. Feedback'ler tasarımı köklü biçimde değiştirdi.",
                },
                {
                  date: "Ekim · 2025",
                  title: "Üç Senaryo, Üç Seviye",
                  body: "E-ticaret ve sağlık senaryoları eklendi. Stajyer / Mid / Senior seviye sistemi tasarlandı ve test edildi.",
                },
                {
                  date: "Mayıs · 2026",
                  title: "Lansman",
                  body: "Platform kamuya açıldı. İlk ayda 400+ aday simülasyonu tamamladı.",
                },
              ].map((item) => (
                <div key={item.date} className="timeline-item">
                  <div className="timeline-date">{item.date}</div>
                  <div>
                    <div className="timeline-title">{item.title}</div>
                    <div className="timeline-body">{item.body}</div>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SECTION 04 — EKOSİSTEM ──────────────────────────────────────── */}
      <section className="ed-art-section">
        <div className="ed-art-inner">
          <div className="ed-art-num">04</div>
          <div className="ed-art-body">
            <motion.div className="ed-art-eyebrow" {...fadeUp}>
              Ekosistem
            </motion.div>
            <motion.h2 className="ed-art-h2" {...fadeUp}>
              Daha geniş bir <em>resim</em>.
            </motion.h2>
            <motion.div {...fadeUp}>
              <p>
                Analist Rehberi, mulakatsorulari.com.tr ekosisteminin bir parçası. Aynı ekibin
                mulakatsorulari.com.tr&apos;si mülakat soruları ve model cevaplar sunarken, bu
                platform bütün bir iş günü deneyimini simüle eder.
              </p>
              <p>
                İki platform birbirini tamamlar: <strong>önce bilgi, sonra pratik.</strong>
              </p>

              <a
                href="https://mulakatsorulari.com.tr"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 48,
                  alignItems: "center",
                  marginTop: 32,
                  padding: 56,
                  background: "#14181a",
                  color: "#FAF8F3",
                  textDecoration: "none",
                  border: "1px solid rgba(242,238,230,0.08)",
                  transition: "background 0.3s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "#1c2a23";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "#14181a";
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.24em",
                      textTransform: "uppercase",
                      color: "var(--terracotta-300)",
                      marginBottom: 16,
                    }}
                  >
                    Ekosistem Ürünü
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-fraunces), serif",
                      fontSize: 32,
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                      marginBottom: 12,
                    }}
                  >
                    mulakatsorulari.com.tr
                  </div>
                  <p
                    style={{
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: "rgba(242,238,230,0.65)",
                      maxWidth: 480,
                      marginBottom: 24,
                    }}
                  >
                    İş analisti mülakat soruları, model cevaplar ve kariyer tavsiyeleri. Teori için
                    başlangıç noktası.
                  </p>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 14,
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      color: "var(--terracotta-300)",
                    }}
                  >
                    Siteyi Ziyaret Et{" "}
                    <span
                      style={{
                        width: 64,
                        height: 1,
                        background: "currentColor",
                        display: "inline-block",
                      }}
                    />
                    →
                  </span>
                </div>
                <div
                  style={{
                    width: 140,
                    height: 140,
                    background: "rgba(199,123,92,0.1)",
                    border: "1px solid rgba(199,123,92,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-fraunces), serif",
                      fontSize: 11,
                      fontWeight: 600,
                      color: "var(--terracotta-300)",
                      textAlign: "center",
                      lineHeight: 1.4,
                    }}
                  >
                    mulakat
                    <br />
                    sorulari
                    <br />
                    .com.tr
                  </span>
                </div>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SECTION 05 — İLETİŞİM ───────────────────────────────────────── */}
      <section className="ed-art-section dark">
        <div className="ed-art-inner">
          <div className="ed-art-num">05</div>
          <div className="ed-art-body">
            <motion.div className="ed-art-eyebrow" {...fadeUp}>
              İletişim
            </motion.div>
            <motion.h2 className="ed-art-h2" {...fadeUp}>
              Bize <em>ulaş</em>.
            </motion.h2>
            <motion.div {...fadeUp}>
              <p>
                Görüş, öneri ya da soru — yazmak istediğin neyse, bize ulaş. Çoğunlukla 48 saat
                içinde yanıt veriyoruz.
              </p>

              {sent ? (
                <div
                  style={{
                    marginTop: 32,
                    padding: 32,
                    border: "1px solid var(--terracotta-300)",
                    color: "var(--terracotta-300)",
                    fontSize: 15,
                    textAlign: "center",
                  }}
                >
                  Mesajın alındı. En kısa sürede geri döneceğiz.
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ maxWidth: 480, marginTop: 24 }}>
                  {[
                    { label: "İsim", id: "name", type: "text", placeholder: "Adın soyadın" },
                    { label: "E-posta", id: "email", type: "email", placeholder: "adin@email.com" },
                  ].map((field) => (
                    <div key={field.id} style={{ marginBottom: 24 }}>
                      <label
                        htmlFor={field.id}
                        style={{
                          display: "block",
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.2em",
                          textTransform: "uppercase",
                          color: "rgba(242,238,230,0.55)",
                          marginBottom: 12,
                        }}
                      >
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        type={field.type}
                        placeholder={field.placeholder}
                        required
                        value={(form as Record<string, string>)[field.id]}
                        onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                        style={{
                          width: "100%",
                          padding: "14px 0",
                          background: "transparent",
                          border: "none",
                          borderBottom: "1px solid rgba(242,238,230,0.2)",
                          fontFamily: "var(--font-inter), sans-serif",
                          fontSize: 16,
                          color: "#FAF8F3",
                          outline: "none",
                        }}
                      />
                    </div>
                  ))}
                  <div style={{ marginBottom: 32 }}>
                    <label
                      htmlFor="message"
                      style={{
                        display: "block",
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "rgba(242,238,230,0.55)",
                        marginBottom: 12,
                      }}
                    >
                      Mesaj
                    </label>
                    <textarea
                      id="message"
                      placeholder="Yazmaya başla..."
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "14px 0",
                        background: "transparent",
                        border: "none",
                        borderBottom: "1px solid rgba(242,238,230,0.2)",
                        fontFamily: "var(--font-inter), sans-serif",
                        fontSize: 16,
                        color: "#FAF8F3",
                        outline: "none",
                        resize: "vertical",
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "18px 32px",
                      background: "#FAF8F3",
                      color: "#1A1A1A",
                      border: "none",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Gönder →
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="ed-section" style={{ background: "#FAF8F3" }}>
        <div className="ed-inner" style={{ padding: "160px 48px" }}>
          <motion.div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr",
              gap: 64,
              alignItems: "end",
            }}
            {...fadeUp}
          >
            <h2
              style={{
                fontFamily: "var(--font-fraunces), serif",
                fontSize: "clamp(44px, 6vw, 88px)",
                lineHeight: 0.95,
                letterSpacing: "-0.035em",
                fontWeight: 600,
                color: "#1A1A1A",
              }}
            >
              Hazır mısın?
              <br />
              Bir <em style={{ fontStyle: "italic", color: "var(--terracotta-500)" }}>gün</em> yaşa.
              <br />
              Sonra karar ver.
            </h2>
            <div>
              <p
                style={{
                  fontSize: 16,
                  lineHeight: 1.65,
                  color: "rgba(26,26,26,0.65)",
                  marginBottom: 32,
                }}
              >
                Anlatım yok, video yok. Sadece bir Pazartesi sabahı, bir gelen kutusu ve sen.
              </p>
              <Link href="/simulasyon" className="btn-editorial">
                Simülasyona Başla <span>→</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Page chrome */}
      <div className="page-indicator">
        <span className="now">03</span>
        <span>—</span>
        <span>05</span>
      </div>
      <div className="vert-text-fixed">HAKKIMIZDA · 2026</div>
    </>
  );
}

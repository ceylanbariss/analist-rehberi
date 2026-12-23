"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { IREM_ANSWER, MESSAGES, REPLY, REPORT, SCENES, TIME_KEYS } from "./film-data";
import { WindowLight } from "./WindowLight";

const WORLD_W = 1200;
const WORLD_H = 750;
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

/** Kamera: [ilerleme, odak x, odak y, yakınlık] */
type Shot = [number, number, number, number];
const SHOTS_WIDE: Shot[] = [
  [0, 600, 375, 1],
  [0.09, 600, 375, 1],
  [0.14, 170, 250, 1.75],
  [0.23, 190, 260, 1.75],
  [0.29, 600, 360, 1.25],
  [0.38, 600, 420, 1.45],
  [0.43, 500, 272, 1.7],
  [0.53, 500, 300, 1.7],
  [0.58, 600, 375, 1.2],
  [0.66, 600, 390, 1.3],
  [0.71, 940, 300, 1.6],
  [0.81, 940, 380, 1.6],
  [0.87, 600, 375, 1],
  [1, 600, 375, 1],
];
const SHOTS_NARROW: Shot[] = [
  [0, 320, 0, 1.9],
  [0.09, 320, 0, 1.9],
  [0.14, 165, 0, 3.5],
  [0.23, 165, 175, 3.5],
  [0.29, 510, 330, 2],
  [0.38, 510, 370, 2],
  [0.43, 510, 230, 2.9],
  [0.53, 510, 340, 2.9],
  [0.58, 600, 375, 1.86],
  [0.66, 600, 395, 1.86],
  [0.71, 940, 230, 2.6],
  [0.81, 940, 380, 2.6],
  [0.87, 380, 330, 1.9],
  [0.94, 855, 400, 1.9],
  [1, 855, 400, 1.9],
];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function shotAt(shots: Shot[], p: number): [number, number, number] {
  let i = 0;
  while (i < shots.length - 2 && shots[i + 1][0] <= p) i++;
  const a = shots[i];
  const b = shots[i + 1];
  const t = smooth(p, a[0], b[0]);
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
}
function minuteAt(p: number): number {
  const [xs, ys] = TIME_KEYS;
  let i = 0;
  while (i < xs.length - 2 && xs[i + 1] <= p) i++;
  const t = clamp((p - xs[i]) / (xs[i + 1] - xs[i]), 0, 1);
  return ys[i] + (ys[i + 1] - ys[i]) * t;
}
const hhmm = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;

/** Metni ilerlemeye göre harf harf yazar */
function Typed({
  p,
  from,
  to,
  text,
}: {
  p: MotionValue<number>;
  from: number;
  to: number;
  text: string;
}) {
  const out = useTransform(p, (v) =>
    text.slice(0, Math.round(clamp((v - from) / (to - from), 0, 1) * text.length))
  );
  return <motion.span>{out}</motion.span>;
}

function Message({ p, index }: { p: MotionValue<number>; index: number }) {
  const m = MESSAGES[index];
  const y = useTransform(p, (v) =>
    MESSAGES.slice(index + 1).reduce(
      (sum, later) => sum + smooth(v, later.at, later.at + 0.02) * 112,
      0
    )
  );
  const opacity = useTransform(p, (v) => (index === 0 ? 1 : smooth(v, m.at, m.at + 0.02)));
  const x = useTransform(p, (v) => (index === 0 ? 0 : (1 - smooth(v, m.at, m.at + 0.02)) * -60));
  return (
    <motion.div style={{ y, x, opacity }} className="film-msg">
      <span className="film-avatar" style={{ background: m.color }}>
        {m.who
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)}
      </span>
      <span className="min-w-0">
        <span className="flex justify-between gap-2 text-[13px]">
          <b>{m.who}</b>
          <span>{m.time}</span>
        </span>
        <span className="block truncate text-[15px] font-semibold">{m.subject}</span>
        <span className="film-msg-body">{m.body}</span>
      </span>
    </motion.div>
  );
}

const RADAR = [0.82, 0.74, 0.86, 0.7, 0.78];
const RADAR_LABELS = [
  "Analitik düşünme",
  "Paydaş yönetimi",
  "Önceliklendirme",
  "İletişim",
  "Zaman",
];
const radarPoint = (i: number, r: number): [number, number] => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  return [150 + Math.cos(a) * r * 105, 140 + Math.sin(a) * r * 105];
};

function World({ p }: { p: MotionValue<number> }) {
  const docY = useTransform(
    p,
    (v) => (1 - smooth(v, 0.25, 0.29)) * 760 + smooth(v, 0.385, 0.415) * -820
  );
  const mark = useTransform(p, (v) => smooth(v, 0.315, 0.355));
  const mark2 = useTransform(p, (v) => smooth(v, 0.345, 0.38));
  const chat = useTransform(p, (v) => smooth(v, 0.38, 0.4));
  const mail = useTransform(chat, (v) => 1 - v);
  const sent = useTransform(p, (v) => smooth(v, 0.485, 0.5));
  const typing = useTransform(sent, (v) => 1 - v);
  const answer = useTransform(p, (v) => smooth(v, 0.51, 0.53));
  const alarm = useTransform(p, (v) => smooth(v, 0.555, 0.58) * (1 - smooth(v, 0.675, 0.69)));
  const alarmScale = useTransform(p, (v) => 1.25 - 0.25 * smooth(v, 0.555, 0.58));
  const choice = useTransform(p, (v) => (v > 0.635 ? "#2C5A66" : "rgba(15,107,82,0)"));
  const choiceColor = useTransform(p, (v) => (v > 0.635 ? "#ffffff" : "#1C2426"));
  const words = useTransform(p, (v) => {
    const typed = REPORT.slice(0, Math.round(clamp((v - 0.7) / 0.11, 0, 1) * REPORT.length));
    return `${typed.split(/\s+/).filter(Boolean).length} kelime`;
  });
  const wordBar = useTransform(p, (v) => clamp((v - 0.7) / 0.11, 0, 1));
  const result = useTransform(p, (v) => smooth(v, 0.835, 0.865));
  const resultY = useTransform(result, (v) => (1 - v) * 80);
  const score = useTransform(p, (v) => String(Math.round(smooth(v, 0.86, 0.94) * 79)));
  const radar = useTransform(p, (v) => {
    const k = smooth(v, 0.86, 0.94);
    return RADAR.map((r, i) => radarPoint(i, r * k).join(",")).join(" ");
  });
  const clock = useTransform(p, (v) => hhmm(minuteAt(v)));

  return (
    <div className="film-world" style={{ width: WORLD_W, height: WORLD_H }}>
      <div className="film-bar">
        <b>RouteLink Lojistik</b>
        <span>
          <motion.b className="tabular-nums">{clock}</motion.b>
          <span className="ml-3 opacity-70">Teslim 17:00</span>
        </span>
      </div>

      <div className="film-inbox">
        {MESSAGES.map((m, i) => (
          <Message key={m.subject} p={p} index={i} />
        ))}
      </div>

      <div className="film-reader">
        <motion.div style={{ opacity: mail }} className="absolute inset-0 p-7">
          <p className="text-[14px]">Deniz Arslan, Operasyon Direktörü</p>
          <p className="mt-1 text-[21px] font-semibold leading-tight">
            Operasyon Performans Raporu
          </p>
          <p className="mt-5 text-[16px] leading-relaxed">
            Üç deponun toplam kapasitesi günde 11.800, siparişimiz 11.200. Kâğıt üzerinde yetiyoruz.
            O zaman neden yetişemiyoruz?
          </p>
          <p className="mt-4 text-[16px] leading-relaxed">
            Kimin haklı olduğunu değil, neyi önce yapacağımızı yaz.
          </p>
          <div className="film-attach">
            <span />
            Performans raporu, son çeyrek
          </div>
        </motion.div>
        <motion.div style={{ opacity: chat }} className="absolute inset-0 flex flex-col p-6">
          <p className="text-[14px]">İrem Şahin, Depo Süreçleri Müdürü</p>
          <p className="film-bubble">
            Toplam kapasiteye bakıp &quot;yetiyor&quot; diyorlar ama Tuzla 4.400 alabiliyor, 4.600
            geliyor.
          </p>
          <motion.p style={{ opacity: sent }} className="film-bubble film-bubble-me">
            {REPLY}
          </motion.p>
          <motion.p style={{ opacity: answer }} className="film-bubble">
            {IREM_ANSWER}
          </motion.p>
          <motion.div style={{ opacity: typing }} className="film-input">
            <Typed p={p} from={0.415} to={0.48} text={REPLY} />
          </motion.div>
        </motion.div>
      </div>

      <div className="film-task">
        <p className="text-[21px] font-semibold leading-tight">Kaynak önceliklendirme analizi</p>
        <p className="mt-1 text-[14px]">Kısa rapor, gün sonunda teslim</p>
        <div className="film-paper">
          <Typed p={p} from={0.7} to={0.81} text={REPORT} />
        </div>
        <div className="film-count">
          <span>
            <motion.i style={{ scaleX: wordBar }} />
          </span>
          <motion.b>{words}</motion.b>
        </div>
      </div>

      <motion.div style={{ y: docY }} className="film-doc" aria-hidden>
        <p className="text-[24px] font-semibold">Depolara göre son ay</p>
        <p className="mt-1 text-[15px]">Hazırlayan Deniz Arslan</p>
        <table>
          <thead>
            <tr>
              <th>Depo</th>
              <th>Günlük sipariş</th>
              <th>Kapasite</th>
              <th>Zamanında</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <motion.i style={{ scaleX: mark }} />
                <span>Tuzla</span>
              </td>
              <td>4.600</td>
              <td>4.400</td>
              <td>%77</td>
            </tr>
            <tr>
              <td>
                <span>Esenyurt</span>
              </td>
              <td>3.900</td>
              <td>4.200</td>
              <td>%81</td>
            </tr>
            <tr>
              <td>
                <motion.i style={{ scaleX: mark2 }} />
                <span>Kemalpaşa</span>
              </td>
              <td>2.700</td>
              <td>3.200</td>
              <td>%88</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-6 text-[16px] leading-relaxed">
          Aynı gün siparişlerinin %62&apos;si, ayrıştırma hattının teke indiği saatlerde geliyor.
        </p>
      </motion.div>

      <motion.div style={{ opacity: alarm }} className="film-alarm" aria-hidden>
        <motion.div style={{ scale: alarmScale }}>
          <p className="film-alarm-head">Deniz Arslan arıyor, yanıt için 40 dakikan var</p>
          <div className="p-7">
            <p className="text-[24px] font-semibold leading-tight">
              ModaNet sözleşmeyi iptal etmekten söz ediyor
            </p>
            <p className="mt-3 text-[16px] leading-relaxed">
              Aynı gün hacmimizin %38&apos;i onlardan. Bu akşam cevap vermem lazım, ne söz
              verebilirim?
            </p>
            <motion.p style={{ background: choice, color: choiceColor }} className="film-choice">
              Üç hafta süreli öncelik öner, cuma günleri rapor ver
            </motion.p>
            <p className="film-choice">Mevcut dağılımı koru</p>
          </div>
        </motion.div>
      </motion.div>

      <motion.div style={{ opacity: result, y: resultY }} className="film-result" aria-hidden>
        <div>
          <p className="text-[18px]">Lojistik senaryosu, mid seviye</p>
          <p className="film-score">
            <span>B</span>
            <motion.b className="tabular-nums">{score}</motion.b>
          </p>
          <p className="mt-5 max-w-[430px] text-[20px] leading-relaxed">
            Dağılım sorununu rakamla gösterdin ve süreli bir söz verdin. Diğer müşterilere etkisini
            yazsaydın daha güçlü olurdu.
          </p>
          <p className="mt-6 text-[18px]">Teslim 16:40, süresinde</p>
        </div>
        <svg viewBox="-90 0 480 300" className="w-[600px]">
          {[0.33, 0.66, 1].map((r) => (
            <polygon
              key={r}
              points={RADAR.map((_, i) => radarPoint(i, r).join(",")).join(" ")}
              fill="none"
              stroke="#C4CDCD"
            />
          ))}
          <motion.polygon
            points={radar}
            fill="rgba(15,107,82,.22)"
            stroke="#2C5A66"
            strokeWidth={2.5}
          />
          {RADAR_LABELS.map((l, i) => {
            const [x, y] = radarPoint(i, 1.17);
            return (
              <text
                key={l}
                x={x}
                y={y + 4}
                fontSize={17}
                fill="#1C2426"
                textAnchor={i === 0 ? "middle" : i < 3 ? "start" : "end"}
              >
                {l}
              </text>
            );
          })}
        </svg>
      </motion.div>
    </div>
  );
}

function Caption({ p, index }: { p: MotionValue<number>; index: number }) {
  const s = SCENES[index];
  const last = index === SCENES.length - 1;
  const opacity = useTransform(
    p,
    (v) =>
      smooth(v, s.from + 0.005, s.from + 0.025) * (last ? 1 : 1 - smooth(v, s.to - 0.018, s.to))
  );
  const y = useTransform(p, (v) => (1 - smooth(v, s.from, s.from + 0.03)) * 26);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  return (
    <motion.div style={{ opacity, y, visibility }} className="film-caption">
      <h2>{s.title}</h2>
      <p>{s.text}</p>
      {last && (
        <Link href="/simulasyon" className="site-btn">
          Kendi gününe başla
        </Link>
      )}
    </motion.div>
  );
}

export function DayFilm() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [size, setSize] = useState({ w: 860, h: 538, narrow: false, short: false });
  const [playing, setPlaying] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35 });

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setSize({
        w: el.clientWidth,
        h: el.clientHeight,
        narrow: window.innerWidth < 900,
        short: window.innerWidth < 500 && window.innerHeight < 640,
      })
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const transform = useTransform(p, (v) => {
    const [fx, fy, z] = shotAt(size.narrow ? SHOTS_NARROW : SHOTS_WIDE, v);
    const s = (size.w / WORLD_W) * z;
    const x = clamp(size.w / 2 - fx * s, Math.min(0, size.w - WORLD_W * s), 0);
    const y = clamp(size.h / 2 - fy * s, Math.min(0, size.h - WORLD_H * s), 0);
    return `translate(${x}px, ${y}px) scale(${s})`;
  });

  // Sabahtan akşama duvar: ışığın açısı, rengi ve gölgelerin yönü saatle değişir
  const T = [0, 0.25, 0.5, 0.68, 0.85, 1];
  const wallTop = useTransform(p, T, [
    "#E8EBEA",
    "#EBEEED",
    "#ECEEEC",
    "#EADFD0",
    "#C9A58D",
    "#2B3A42",
  ]);
  const wallLow = useTransform(p, T, [
    "#B9C1C2",
    "#C6CDCD",
    "#CBD0CE",
    "#C6B39F",
    "#8C6C63",
    "#141C21",
  ]);
  const wall = useMotionTemplate`linear-gradient(160deg, ${wallTop} 0%, ${wallLow} 100%)`;
  const ink = useTransform(p, [0.8, 0.9], ["#1C2426", "#FFFFFF"]);
  const rot = useTransform(p, T, [20, 6, -5, -20, -31, -36]);
  const skew = useTransform(p, T, [-14, -8, 4, 14, 20, 22]);
  const lightX = useTransform(p, T, [24, 8, -6, -26, -42, -50]);
  const lightY = useTransform(p, T, [0, -14, -20, -4, 16, 26]);
  const beam = useMotionTemplate`translate(${lightX}vw, ${lightY}vh) rotate(${rot}deg) skewX(${skew}deg)`;
  const white = useTransform(p, (v) => 1 - smooth(v, 0.55, 0.74));
  const amber = useTransform(p, (v) => smooth(v, 0.55, 0.74) * (1 - 0.88 * smooth(v, 0.84, 0.97)));
  const lamp = useTransform(p, (v) => smooth(v, 0.84, 0.97));
  const shX = useTransform(p, T, [-26, -10, 4, 24, 40, 0]);
  const shY = useTransform(p, T, [44, 30, 24, 34, 46, 30]);
  const shA = useTransform(p, T, [0.4, 0.34, 0.3, 0.42, 0.5, 0.6]);
  const shadow = useMotionTemplate`0 1px 2px rgba(28, 38, 42, 0.22), ${shX}px ${shY}px 60px -14px rgba(28, 38, 42, ${shA})`;
  const heroOpacity = useTransform(p, (v) => 1 - smooth(v, 0.06, 0.095));
  // Küçük telefonlarda açılış metnine yer kalsın diye ekran, metin çekilince gelir
  const frameOpacity = useTransform(heroOpacity, (o) => (size.short ? 1 - o : 1));
  const heroVisibility = useTransform(heroOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const heroY = useTransform(p, [0, 0.1], [0, -60]);
  const clockOpacity = useTransform(p, (v) => smooth(v, 0.095, 0.115));
  const bigClock = useTransform(p, (v) => hhmm(minuteAt(v)));
  const cursor = useTransform(p, (v) => `${((minuteAt(v) - 525) / 495) * 100}%`);

  const goTo = useCallback((to: number, behavior: ScrollBehavior = "smooth") => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + to * (el.offsetHeight - window.innerHeight), behavior });
  }, []);

  // Oynat: filmi yaklaşık 38 saniyede kendiliğinden kaydırır
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let pos = scrollYProgress.get() > 0.985 ? 0 : scrollYProgress.get();
    const root = document.documentElement;
    root.style.scrollBehavior = "auto";
    const tick = (now: number) => {
      pos += (now - last) / 38000;
      last = now;
      goTo(Math.min(1, pos), "instant" as ScrollBehavior);
      if (pos >= 1) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => setPlaying(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      cancelAnimationFrame(raf);
      root.style.scrollBehavior = "";
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [playing, goTo, scrollYProgress]);

  // Menü rengi gökyüzüne uysun
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    document.documentElement.dataset.sky = v > 0.85 ? "gece" : "gunduz";
  });
  useEffect(
    () => () => {
      delete document.documentElement.dataset.sky;
    },
    []
  );

  if (reduced) return <StillDay />;

  return (
    <section ref={section} className="film" aria-label="Simülasyonda bir iş günü">
      <motion.div className="film-stage" style={{ background: wall, color: ink }}>
        <motion.div aria-hidden className="film-beam" style={{ transform: beam, opacity: white }}>
          <WindowLight />
        </motion.div>
        <motion.div aria-hidden className="film-beam" style={{ transform: beam, opacity: amber }}>
          <WindowLight className="is-amber" />
        </motion.div>
        <motion.div aria-hidden className="film-lamp" style={{ opacity: lamp }} />

        <motion.div
          style={{ opacity: heroOpacity, y: heroY, visibility: heroVisibility }}
          className="film-hero"
        >
          <h1>İş analistinin bir gününü, işe başlamadan yaşa</h1>
          <p>
            Tarayıcında geçen bir iş günü simülasyonu. Mesajlar gelir, raporları okur, paydaşlarla
            yazışır, akşam analizini teslim edersin.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/simulasyon" className="site-btn">
              Bir senaryo seç
            </Link>
            <button type="button" onClick={() => setPlaying(true)} className="site-link">
              Günü izle, 38 saniye
            </button>
          </div>
        </motion.div>

        <div className="film-captions">
          <motion.p aria-hidden style={{ opacity: clockOpacity }} className="film-clock">
            {bigClock}
          </motion.p>
          <div className="relative">
            {SCENES.map((s, i) => (
              <Caption key={s.id} p={p} index={i} />
            ))}
          </div>
        </div>

        <motion.div
          ref={frame}
          style={{ boxShadow: shadow, opacity: frameOpacity }}
          className="film-frame"
          aria-hidden
        >
          <motion.div style={{ transform }} className="film-camera">
            <World p={p} />
          </motion.div>
        </motion.div>

        <div className="film-ruler">
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? "Filmi durdur" : "Filmi oynat"}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                <path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
                <path d="M3 1.5 14 8 3 14.5z" fill="currentColor" />
              </svg>
            )}
          </button>
          <div className="film-ruler-line">
            {HOURS.map((hr) => (
              <span key={hr} style={{ left: `${((hr * 60 - 525) / 495) * 100}%` }}>
                {String(hr).padStart(2, "0")}
              </span>
            ))}
            {SCENES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={s.title}
                onClick={() => goTo(s.from + 0.06)}
                style={{ left: `${((minuteAt(s.from + 0.06) - 525) / 495) * 100}%` }}
              />
            ))}
            <motion.i style={{ left: cursor }} />
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/** Hareketi azalt tercihi açık olanlar için aynı hikâyenin durağan hâli */
function StillDay() {
  return (
    <section className="still">
      <WindowLight className="is-page" />
      <div className="site-wrap">
        <h1>İş analistinin bir gününü, işe başlamadan yaşa</h1>
        <p className="mt-5 max-w-[56ch] text-lg">
          Tarayıcında geçen bir iş günü simülasyonu. Mesajlar gelir, raporları okur, paydaşlarla
          yazışır, analizini teslim edersin.
        </p>
        <Link href="/simulasyon" className="site-btn mt-7">
          Bir senaryo seç
        </Link>
        <ol className="mt-14 grid gap-8 md:grid-cols-2">
          {SCENES.map((s) => (
            <li key={s.id}>
              <p className="text-3xl font-semibold tabular-nums">{hhmm(minuteAt(s.from + 0.06))}</p>
              <h2 className="mt-1 text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 max-w-[52ch]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

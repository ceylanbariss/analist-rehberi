"use client";

import "driver.js/dist/driver.css";
import { useEffect, useRef, useCallback } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

interface GuideStep {
  target: string;
  title: string;
  description: string;
  /** Telefonda bu adımda açılacak sekme */
  tab: "gelen" | "gorev" | "coach";
}

type Level = "stajyer" | "mid" | "senior";

const TASK_TEXT: Record<Level, string> = {
  stajyer:
    "Karar soruları burada açılır. Her soru, ilgili mesaj geldikten sonra görünür ve seçiminin sonucunu hemen okursun.",
  mid: "Gün sonunda teslim edeceğin kısa rapor burada. Sayaç, kelime hedefine ne kadar kaldığını gösterir.",
  senior: "BRD'nin bölümleri burada. Yıldızlı bölümler zorunlu, sırayla yazmak zorunda değilsin.",
};

function stepsFor(level: Level): GuideStep[] {
  const steps: GuideStep[] = [
    {
      target: "#guide-timer",
      tab: "gelen",
      title: "Gün bu saate göre akar",
      description:
        "Teslim saati altında yazar. Hızlandırabilir, duraklatabilir ya da sıradaki mesaja atlayabilirsin.",
    },
    {
      target: "#guide-inbox",
      tab: "gelen",
      title: "Mesajlar gün boyunca gelir",
      description:
        "Mail, Slack, toplantı daveti ve uyarılar buraya düşer. Hepsi aynı derecede acil değil.",
    },
    {
      target: "#guide-task",
      tab: "gorev",
      title: "Teslim edeceğin iş",
      description: TASK_TEXT[level],
    },
    {
      target: "#guide-task-tabs",
      tab: "gorev",
      title: "Belgeler ve araçlar",
      description:
        "Raporlar ve veri tabloları Dokümanlar'da. Not defteri, paydaş haritası ve önceliklendirme tablosu Araçlar'da.",
    },
    {
      target: "#guide-coach",
      tab: "coach",
      title: "Takıldığında coach'a sor",
      description:
        level === "stajyer"
          ? "Sınırsız soru hakkın var."
          : level === "mid"
            ? "Beş soru hakkın var."
            : "İki soru hakkın var, iyi zamanda kullan.",
    },
  ];
  return level === "senior" ? steps.slice(0, 1).concat(steps.slice(3)) : steps;
}

export default function OnboardingTour({ levelId, level }: { levelId: string; level: Level }) {
  const stepsRef = useRef<GuideStep[]>(stepsFor(level));
  const uidRef = useRef<string | null>(null);
  const driverRef = useRef<import("driver.js").Driver | null>(null);
  const tourKey = `arayuz-${levelId}`;

  const markCompleted = useCallback(async () => {
    if (!uidRef.current) return;
    try {
      await setDoc(doc(db, "users", uidRef.current, "tourCompleted", tourKey), {
        completedAt: serverTimestamp(),
      });
    } catch (e) {
      console.warn("[tour] tourCompleted yazılamadı:", e);
    }
  }, [tourKey]);

  const startTour = useCallback(async () => {
    const steps = stepsRef.current;
    if (!steps.length) return;

    const { driver } = await import("driver.js");
    driverRef.current?.destroy();

    // Sadece DOM'da gerçekten var olan elementlere step ekle
    const validSteps = steps.filter((s) => !!document.querySelector(s.target));
    if (!validSteps.length) return;

    const phone = window.innerWidth < 1024;
    const openTab = (i: number) => {
      const step = validSteps[i];
      if (phone && step) document.dispatchEvent(new CustomEvent("guide:tab", { detail: step.tab }));
    };
    // Önce sekmeyi aç, öğe görünür olunca adıma geç
    const go = (dir: 1 | -1) => {
      openTab((d.getActiveIndex() ?? 0) + dir);
      setTimeout(() => (dir === 1 ? d.moveNext() : d.movePrevious()), phone ? 60 : 0);
    };

    const d = driver({
      animate: true,
      smoothScroll: true,
      overlayColor: "rgba(16,38,31,0.35)",
      stagePadding: 10,
      stageRadius: 8,
      popoverClass: "guide-popover-dark",
      nextBtnText: "İleri",
      prevBtnText: "Geri",
      doneBtnText: "Güne başla",
      showProgress: true,
      progressText: "{{current}} / {{total}}",
      onNextClick: () => go(1),
      onPrevClick: () => go(-1),
      onDestroyed: () => {
        if (phone) document.dispatchEvent(new CustomEvent("guide:tab", { detail: "gelen" }));
        document.dispatchEvent(new CustomEvent("guide:end"));
        markCompleted();
      },
      steps: validSteps.map((s) => ({
        element: s.target,
        popover: {
          title: s.title,
          description: s.description,
          side: "bottom" as const,
          align: "center" as const,
        },
      })),
    });

    driverRef.current = d;
    document.dispatchEvent(new CustomEvent("guide:start"));
    openTab(0);
    d.drive();
  }, [markCompleted]);

  // guide:restart olayını dinle
  useEffect(() => {
    const handler = () => {
      if (stepsRef.current.length) startTour();
    };
    document.addEventListener("guide:restart", handler);
    return () => document.removeEventListener("guide:restart", handler);
  }, [startTour]);

  // İlk mount: auth → tourCompleted kontrol → guide fetch → tur
  useEffect(() => {
    let cancelled = false;

    async function init(uid: string | null) {
      // tourCompleted kontrol
      if (uid) {
        try {
          const snap = await getDoc(doc(db, "users", uid, "tourCompleted", tourKey));
          if (snap.exists()) return; // Daha önce tamamlanmış
        } catch {
          // ignore
        }
      }

      // Sayfa yerleşsin
      setTimeout(() => {
        // Kayıtlı taslağı olan kişi arayüzü zaten biliyor
        if (!cancelled && !document.querySelector("#taslak-sorusu")) startTour();
      }, 500);
    }

    const unsub = onAuthStateChanged(auth, (user) => {
      uidRef.current = user?.uid ?? null;
      unsub();
      init(user?.uid ?? null);
    });

    return () => {
      cancelled = true;
      unsub();
      driverRef.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {/* driver.js tema override */}
      <style>{`
        .guide-popover-dark {
          background: #ffffff !important;
          border: 1px solid #9CA8A9 !important;
          border-radius: 6px !important;
          box-shadow: 0 16px 40px rgba(16,38,31,.28) !important;
          color: #1C2426 !important;
          font-family: Hanken Grotesk Variable, Arial, sans-serif !important;
          max-width: 320px !important;
          padding: 20px !important;
        }
        .guide-popover-dark .driver-popover-title,
        .guide-popover-dark .driver-popover-description,
        .guide-popover-dark button {
          font-family: inherit !important;
        }
        .guide-popover-dark .driver-popover-title {
          font-size: 15px !important;
          font-weight: 700 !important;
          color: #1C2426 !important;
          margin-bottom: 8px !important;
          letter-spacing: -.01em !important;
        }
        .guide-popover-dark .driver-popover-description {
          font-size: 13px !important;
          line-height: 20px !important;
          color: #4B585A !important;
          margin-bottom: 16px !important;
        }
        .guide-popover-dark .driver-popover-footer {
          border-top: 1px solid #CBD3D3 !important;
          padding-top: 12px !important;
          margin-top: 0 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
        }
        .guide-popover-dark .driver-popover-progress-text {
          font-size: 11px !important;
          color: #4B585A !important;
          font-variant-numeric: tabular-nums !important;
        }
        .guide-popover-dark .driver-popover-btn-disabled {
          display: none !important;
        }
        .driver-popover-navigation-btns button {
          background: transparent !important;
          border: 1px solid #9CA8A9 !important;
          color: #1C2426 !important;
          border-radius: 6px !important;
          padding: 6px 14px !important;
          font-size: 12px !important;
          font-weight: 500 !important;
          cursor: pointer !important;
          transition: all .15s !important;
        }
        .driver-popover-navigation-btns button:hover {
          background: #DCE2E1 !important;
          border-color: #9CA8A9 !important;
          color: #1C2426 !important;
        }
        #driver-popover-btn-next,
        #driver-popover-done-btn {
          background: #1C2426 !important;
          border-color: #1C2426 !important;
          color: #fff !important;
        }
        #driver-popover-btn-next:hover,
        #driver-popover-done-btn:hover {
          background: #2C5A66 !important;
          border-color: #2C5A66 !important;
          color: #fff !important;
        }
        .driver-popover-close-btn {
          color: #4B585A !important;
          font-size: 18px !important;
          line-height: 1 !important;
          top: 14px !important;
          right: 14px !important;
        }
        .driver-popover-close-btn:hover {
          color: #1C2426 !important;
        }
        .driver-overlay {
          background: rgba(16,38,31,0.35) !important;
        }
      `}</style>
    </>
  );
}

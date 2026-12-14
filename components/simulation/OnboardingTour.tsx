"use client";

import "driver.js/dist/driver.css";
import { useEffect, useRef, useCallback, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

interface GuideStep {
  target: string;
  title: string;
  description: string;
}

interface Props {
  scenarioId: string;
  levelId: string;
  brief: string;
  objective: string;
  level: "stajyer" | "mid" | "senior";
}

const FALLBACK_STEPS: GuideStep[] = [
  {
    target: "#guide-timer",
    title: "Süren Başladı",
    description: "Saat işliyor. Zamanını akıllıca yönet, öncelikli işlere odaklan.",
  },
  {
    target: "#guide-inbox",
    title: "Gelen Kutusu",
    description: "Paydaşlardan gelen mailleri burada bulacaksın. Önce okunmamışları incele.",
  },
  {
    target: "#guide-task",
    title: "Görev Paneli",
    description: "Bugünkü hedefin ve teslim etmen gereken analiz burada tanımlanmış.",
  },
  {
    target: "#guide-coach",
    title: "Koçun Burada",
    description: "Takıldığında veya strateji danışmak istediğinde koçundan destek alabilirsin.",
  },
];

export default function OnboardingTour({ scenarioId, levelId, brief, objective, level }: Props) {
  const [loading, setLoading] = useState(false);
  const stepsRef = useRef<GuideStep[]>([]);
  const uidRef = useRef<string | null>(null);
  const driverRef = useRef<import("driver.js").Driver | null>(null);
  const tourKey = `${scenarioId}-${levelId}`;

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

    const d = driver({
      animate: true,
      smoothScroll: true,
      overlayColor: "rgba(5,10,7,0.85)",
      stagePadding: 10,
      stageRadius: 8,
      popoverClass: "guide-popover-dark",
      nextBtnText: "İleri →",
      prevBtnText: "← Geri",
      doneBtnText: "Başla ✓",
      showProgress: true,
      onDestroyed: () => {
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

      setLoading(true);
      try {
        const res = await fetch("/api/guide/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scenarioId, levelId, brief, objective, level }),
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = (await res.json()) as { steps?: GuideStep[] };
        if (!cancelled) {
          stepsRef.current =
            Array.isArray(data.steps) && data.steps.length ? data.steps : FALLBACK_STEPS;
        }
      } catch {
        if (!cancelled) stepsRef.current = FALLBACK_STEPS;
      } finally {
        if (!cancelled) {
          setLoading(false);
          // DOM render için kısa bekleme
          setTimeout(startTour, 500);
        }
      }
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
          background: #111814 !important;
          border: 1px solid rgba(242,237,228,.14) !important;
          border-radius: 12px !important;
          box-shadow: 0 20px 60px rgba(0,0,0,.6) !important;
          color: #F2EDE4 !important;
          font-family: inherit !important;
          max-width: 320px !important;
          padding: 20px !important;
        }
        .guide-popover-dark .driver-popover-title {
          font-size: 15px !important;
          font-weight: 700 !important;
          color: #F2EDE4 !important;
          margin-bottom: 8px !important;
          letter-spacing: -.01em !important;
        }
        .guide-popover-dark .driver-popover-description {
          font-size: 13px !important;
          line-height: 20px !important;
          color: rgba(242,237,228,.65) !important;
          margin-bottom: 16px !important;
        }
        .guide-popover-dark .driver-popover-footer {
          border-top: 1px solid rgba(242,237,228,.08) !important;
          padding-top: 12px !important;
          margin-top: 0 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 8px !important;
        }
        .guide-popover-dark .driver-popover-progress-text {
          font-size: 11px !important;
          color: rgba(242,237,228,.35) !important;
          font-family: monospace !important;
        }
        .guide-popover-dark .driver-popover-btn-disabled {
          display: none !important;
        }
        .driver-popover-navigation-btns button {
          background: transparent !important;
          border: 1px solid rgba(242,237,228,.14) !important;
          color: rgba(242,237,228,.7) !important;
          border-radius: 6px !important;
          padding: 6px 14px !important;
          font-size: 12px !important;
          font-weight: 500 !important;
          cursor: pointer !important;
          transition: all .15s !important;
        }
        .driver-popover-navigation-btns button:hover {
          background: rgba(127,195,172,.12) !important;
          border-color: rgba(127,195,172,.3) !important;
          color: #8dab94 !important;
        }
        #driver-popover-btn-next,
        #driver-popover-done-btn {
          background: #4A6B52 !important;
          border-color: #4A6B52 !important;
          color: #fff !important;
        }
        #driver-popover-btn-next:hover,
        #driver-popover-done-btn:hover {
          background: #3D5B44 !important;
          border-color: #3D5B44 !important;
          color: #fff !important;
        }
        .driver-popover-close-btn {
          color: rgba(242,237,228,.3) !important;
          font-size: 18px !important;
          line-height: 1 !important;
          top: 14px !important;
          right: 14px !important;
        }
        .driver-popover-close-btn:hover {
          color: rgba(242,237,228,.7) !important;
        }
        .driver-overlay {
          background: rgba(5,10,7,0.85) !important;
        }
        @keyframes guide-spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Loading overlay */}
      {loading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9998,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(5,10,7,.7)",
            backdropFilter: "blur(6px)",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "#111814",
              border: "1px solid rgba(242,237,228,.12)",
              borderRadius: 12,
              padding: "18px 28px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              color: "#F2EDE4",
              fontSize: 14,
              fontWeight: 500,
              boxShadow: "0 20px 60px rgba(0,0,0,.5)",
            }}
          >
            <span
              style={{
                width: 16,
                height: 16,
                border: "2px solid #4A6B52",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "guide-spin .8s linear infinite",
                display: "block",
                flexShrink: 0,
              }}
            />
            Rehberin hazırlanıyor...
          </div>
        </div>
      )}
    </>
  );
}

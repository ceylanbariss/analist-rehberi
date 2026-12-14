"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type Speed = 1 | 2 | 4;

/**
 * Simülasyon saati: gerçek zamanda ilerler, hız çarpanı ve duraklatma destekler.
 * Sekme arka plandayken otomatik durur (kullanıcı haksız yere süre kaybetmesin).
 */
export function useSimClock(initialSec = 0, maxSec = Infinity) {
  const [simSec, setSimSec] = useState(initialSec);
  const [speed, setSpeed] = useState<Speed>(1);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const last = useRef<number>(Date.now());
  const running = !paused && !hidden;

  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === "hidden");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    last.current = Date.now();
    if (!running) return;
    const t = setInterval(() => {
      const now = Date.now();
      const delta = (now - last.current) / 1000;
      last.current = now;
      setSimSec((s) => Math.min(maxSec, s + delta * speed));
    }, 250);
    return () => clearInterval(t);
  }, [running, speed, maxSec]);

  const jumpTo = useCallback(
    (sec: number) => setSimSec((s) => Math.min(maxSec, Math.max(s, sec))),
    [maxSec]
  );

  return { simSec, speed, setSpeed, paused, setPaused, hidden, jumpTo, setSimSec };
}

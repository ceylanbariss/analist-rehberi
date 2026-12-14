"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { getDocs, limit, query, where } from "firebase/firestore";
import { scenariosCollection } from "@/lib/firebase";
import { getScenario, levels } from "@/lib/scenarios";
import type { AdminScenario } from "@/types/admin";
import { buildStaticRuntime, hasStaticRuntime } from "@/lib/simulation/static-runtime";
import { buildFirestoreRuntime } from "@/lib/simulation/firestore-runtime";
import type { LevelKey, SimRuntime } from "@/lib/simulation/types";
import { Workspace } from "@/components/simulation/live/Workspace";

export default function CalisPage({ params }: { params: { scenarioId: string; levelId: string } }) {
  const { scenarioId, levelId } = params;
  const level = levels.find((l) => l.id === levelId);
  const levelKey: LevelKey = levelId === "mid-level" ? "mid" : (levelId as LevelKey);

  const [runtime, setRuntime] = useState<SimRuntime | null>(() => {
    if (!level || !hasStaticRuntime(scenarioId)) return null;
    const s = getScenario(scenarioId);
    return buildStaticRuntime(scenarioId, levelKey, {
      title: s?.title ?? scenarioId,
      company: s?.company ?? "",
      sector: s?.sector ?? "",
      objectives: s?.objectives ?? [],
    });
  });
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (runtime || !level) return;
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDocs(
          query(scenariosCollection, where("slug", "==", scenarioId), limit(1))
        );
        if (snap.empty) {
          if (!cancelled) setMissing(true);
          return;
        }
        const data = { ...snap.docs[0].data(), id: snap.docs[0].id } as AdminScenario;
        if (!cancelled) setRuntime(buildFirestoreRuntime(data, levelKey));
      } catch (e) {
        console.error("[calis] senaryo yüklenemedi:", e);
        if (!cancelled) setMissing(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [runtime, level, scenarioId, levelKey]);

  if (!level || missing) return notFound();
  if (!runtime) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-warm">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }
  return <Workspace rt={runtime} levelId={levelId} levelLabel={level.label} />;
}

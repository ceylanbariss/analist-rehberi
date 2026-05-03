"use client";

import { ScenarioEditor } from "@/components/admin/scenarios/editor/ScenarioEditor";
import { db } from "@/lib/firebase";
import type { AdminScenario } from "@/types/admin";
import { doc, getDoc } from "firebase/firestore";
import { use, useEffect, useState } from "react";

export default function EditSenaryoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [scenario, setScenario] = useState<AdminScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const snap = await getDoc(doc(db, "scenarios", id));
      if (!snap.exists()) {
        setNotFound(true);
      } else {
        setScenario({ id: snap.id, ...snap.data() } as AdminScenario);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#32533B] border-t-transparent" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex h-64 flex-col items-center justify-center">
        <p className="text-lg font-medium text-[#1A1A1A]">Senaryo bulunamadı</p>
        <p className="mt-1 text-sm text-[#767676]">ID: {id}</p>
      </div>
    );
  }

  return <ScenarioEditor initialScenario={scenario!} />;
}

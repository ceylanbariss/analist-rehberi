"use client";

import { ScenarioEditor } from "@/components/admin/scenarios/editor/ScenarioEditor";
import { db } from "@/lib/firebase";
import { exportScenarioToJSON, downloadJSON } from "@/lib/scenarios/import-utils";
import type { AdminScenario } from "@/types/admin";
import { doc, getDoc } from "firebase/firestore";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";

export default function EditSenaryoPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [scenario, setScenario] = useState<AdminScenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      let snap;
      try {
        snap = await getDoc(doc(db, "scenarios", id));
      } catch {
        setNotFound(true);
        setLoading(false);
        return;
      }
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
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2C5A66] border-t-transparent" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <p className="text-lg font-medium text-[#1C2426]">Senaryo açılamadı</p>
        <p className="mt-1 text-sm text-[#4B585A]">
          Silinmiş olabilir ya da bağlantı kurulamadı. Sayfayı yenileyip tekrar dene.
        </p>
      </div>
    );
  }

  function handleExport() {
    if (!scenario) return;
    const json = exportScenarioToJSON(scenario);
    const slug = scenario.slug || scenario.id;
    downloadJSON(json, `${slug}.json`);
  }

  return (
    <div className="space-y-0">
      {/* Export button — shown above the editor */}
      <div className="flex justify-end pb-2">
        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-1.5 rounded border border-[#CBD3D3] bg-white px-3 py-1.5 text-xs font-medium text-[#4B585A] hover:bg-[#EEF1F0] hover:text-[#1C2426]"
        >
          <Download size={13} />
          JSON Olarak İndir
        </button>
      </div>
      <ScenarioEditor initialScenario={scenario!} />
    </div>
  );
}

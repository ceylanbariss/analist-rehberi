"use client";

import { AIConfigSection } from "@/components/admin/scenarios/editor/AIConfigSection";
import { EditorSidebar } from "@/components/admin/scenarios/editor/EditorSidebar";
import { GeneralInfoSection } from "@/components/admin/scenarios/editor/GeneralInfoSection";
import { LevelEditor } from "@/components/admin/scenarios/editor/LevelEditor";
import { NPCSection } from "@/components/admin/scenarios/editor/NPCSection";
import { PreviewSection } from "@/components/admin/scenarios/editor/PreviewSection";
import { db } from "@/lib/firebase";
import type { AdminScenario } from "@/types/admin";
import { createEmptyScenario } from "@/types/admin";
import { addDoc, collection, doc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminAuth } from "@/components/admin/AdminGuard";

interface Props {
  initialScenario?: AdminScenario;
}

export function ScenarioEditor({ initialScenario }: Props) {
  const router = useRouter();
  const { user } = useAdminAuth();

  const [scenario, setScenario] = useState<AdminScenario>(() => {
    if (initialScenario) return initialScenario;
    return {
      ...createEmptyScenario(),
      id: "",
      createdBy: user?.uid ?? "",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      publishedAt: null,
    };
  });

  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [dirty, setDirty] = useState(false);
  const [activeSection, setActiveSection] = useState("genel-bilgiler");
  const autoSaveTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  function update(partial: Partial<AdminScenario>) {
    setScenario((prev) => ({ ...prev, ...partial }));
    setDirty(true);
  }

  async function saveToFirestore(s: AdminScenario): Promise<string> {
    const payload = {
      ...s,
      updatedAt: serverTimestamp(),
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...rest } = payload;
    if (s.id) {
      await updateDoc(doc(db, "scenarios", s.id), rest);
      return s.id;
    } else {
      const ref = await addDoc(collection(db, "scenarios"), {
        ...rest,
        createdAt: serverTimestamp(),
        createdBy: user?.uid ?? "",
      });
      return ref.id;
    }
  }

  const [saveError, setSaveError] = useState(false);

  const handleSave = useCallback(async () => {
    if (saving) return;
    setSaving(true);
    try {
      const newId = await saveToFirestore(scenario);
      if (!scenario.id && newId) {
        setScenario((prev) => ({ ...prev, id: newId }));
        router.replace(`/admin/senaryolar/${newId}`);
      }
      setLastSaved(new Date());
      setDirty(false);
      setSaveError(false);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving, scenario]);

  async function handlePublish() {
    await updateDoc(doc(db, "scenarios", scenario.id), {
      status: "published",
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setScenario((prev) => ({
      ...prev,
      status: "published",
      publishedAt: Timestamp.now(),
    }));
  }

  // Auto-save every 30s
  useEffect(() => {
    autoSaveTimer.current = setInterval(() => {
      if (dirty) handleSave();
    }, 30000);
    return () => {
      if (autoSaveTimer.current) clearInterval(autoSaveTimer.current);
    };
  }, [dirty, handleSave]);

  // Ctrl+S / Cmd+S
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSave]);

  // Warn on unload
  useEffect(() => {
    function handler(e: BeforeUnloadEvent) {
      if (dirty) e.preventDefault();
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // Intersection observer for active section
  useEffect(() => {
    const ids = [
      "genel-bilgiler",
      "npc-kadrosu",
      "seviye-stajyer",
      "seviye-mid",
      "seviye-senior",
      "ai-ayarlari",
      "onizleme-yayinla",
    ];
    const observers = ids.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#1C2426]">
            {scenario.title || "Yeni Senaryo"}
          </h1>
          <p className="mt-0.5 text-xs text-[#5F6C6E]">
            {saveError && !saving
              ? "Kaydedilemedi, tekrar dene"
              : saving
                ? "Kaydediliyor"
                : lastSaved
                  ? `Kaydedildi, ${lastSaved.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`
                  : dirty
                    ? "Kaydedilmemiş değişiklikler"
                    : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="hidden min-h-11 flex-shrink-0 rounded bg-[#2C5A66] px-4 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 lg:block"
        >
          {saving ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </div>

      {/* Main layout */}
      <div className="lg:flex lg:items-start lg:gap-8">
        <EditorSidebar
          scenario={scenario}
          activeSection={activeSection}
          saving={saving}
          onSave={handleSave}
        />

        <div className="min-w-0 flex-1 space-y-6 pt-4 lg:pt-0">
          <GeneralInfoSection
            scenarioId={scenario.id || undefined}
            data={scenario}
            onChange={update}
          />
          <NPCSection data={scenario} onChange={update} />

          {(["stajyer", "mid", "senior"] as const).map((level) => (
            <LevelEditor
              key={level}
              levelKey={level}
              content={scenario.levels[level]}
              npcs={scenario.npcs}
              onChange={(content) => update({ levels: { ...scenario.levels, [level]: content } })}
            />
          ))}

          <AIConfigSection data={scenario} onChange={update} />

          <PreviewSection
            scenario={scenario}
            saving={saving}
            onSave={handleSave}
            onPublish={handlePublish}
            onStatusChange={(status) => update({ status })}
          />
        </div>
      </div>
    </div>
  );
}

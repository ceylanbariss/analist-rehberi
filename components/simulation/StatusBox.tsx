"use client";

import { useEffect, useRef, useState } from "react";
import type { TimelineBlock } from "@/types/admin";

// ── Tipler (workspace ile aynı, tekrar import etmiyoruz) ──────────────────

interface InboxItem {
  npcId: string;
  name: string;
  subject: string;
  opening: string;
  time: string;
  isNew: boolean;
}

interface ChatMessage {
  role: "user" | "npc";
  content: string;
}

interface ActionEntry {
  id: string;
  type: string;
  mailId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

// ── Adım modeli ───────────────────────────────────────────────────────────

type StepKind = "mail" | "document" | "deliverable";

interface Step {
  id: string;
  kind: StepKind;
  icon: string;
  label: string;
  hint?: string; // "Neden?" — sadece stajyere gösterilir
  inboxIdx?: number; // mail adımı için inbox index'i
  blockId?: string; // document adımı için block id'si
}

// ── Adım hesaplama ────────────────────────────────────────────────────────

function buildSteps(blocks: TimelineBlock[], inbox: InboxItem[], deliverableTitle: string): Step[] {
  const steps: Step[] = [];

  if (blocks.length > 0) {
    // Firestore senaryosu: gerçek block sırası
    const sorted = [...blocks].sort((a, b) => a.order - b.order);
    for (const block of sorted) {
      if (block.type === "email" && block.content.requiresResponse !== false) {
        // Inbox'taki karşılığını bul
        const inboxIdx = inbox.findIndex((item) => item.npcId === block.content.npcId);
        const npcName =
          inboxIdx >= 0 ? inbox[inboxIdx].name : (block.content.npcId ?? "Ekip üyesi");
        steps.push({
          id: block.id,
          kind: "mail",
          icon: "📩",
          label: `${npcName}'nin mesajına yanıt ver`,
          hint: block.content.responsePrompt
            ? `Çünkü: ${block.content.responsePrompt.slice(0, 80)}`
            : block.content.subject
              ? `Konu: ${block.content.subject}`
              : undefined,
          inboxIdx: inboxIdx >= 0 ? inboxIdx : undefined,
          blockId: block.id,
        });
      } else if (block.type === "document") {
        steps.push({
          id: block.id,
          kind: "document",
          icon: "📄",
          label: `${block.content.subject ?? "Belgeyi"} incele`,
          hint: block.content.body ? block.content.body.slice(0, 80) : undefined,
          blockId: block.id,
        });
      }
    }
  } else {
    // Statik senaryo: inbox sırası
    inbox.forEach((item, i) => {
      steps.push({
        id: `inbox-${i}`,
        kind: "mail",
        icon: "📩",
        label: `${item.name}'nin mesajına yanıt ver`,
        hint: item.subject ? `Konu: ${item.subject}` : undefined,
        inboxIdx: i,
      });
    });
  }

  // Son adım: deliverable
  steps.push({
    id: "deliverable",
    kind: "deliverable",
    icon: "📝",
    label: deliverableTitle ? `${deliverableTitle}` : "Analizi yaz",
    hint: "Yazdıklarını gözden geçir ve tüm kararlarını açıkla.",
  });

  return steps;
}

function isStepDone(
  step: Step,
  histories: Record<number, ChatMessage[]>,
  actionLog: ActionEntry[],
  deliverable: string
): boolean {
  if (step.kind === "deliverable") {
    return deliverable.trim().length >= 30;
  }
  if (step.kind === "mail" && step.inboxIdx !== undefined) {
    return (histories[step.inboxIdx] ?? []).some((m) => m.role === "user");
  }
  if (step.kind === "document" && step.blockId) {
    return actionLog.some((a) => a.type === "view_document" && a.payload?.blockId === step.blockId);
  }
  return false;
}

// ── Renk yardımcıları ──────────────────────────────────────────────────────

function stepColors(kind: StepKind, done: boolean) {
  if (done)
    return {
      border: "border-green-500",
      bg: "bg-green-50",
      text: "text-green-700",
      bar: "bg-green-500",
    };
  if (kind === "deliverable")
    return {
      border: "border-blue-400",
      bg: "bg-blue-50",
      text: "text-blue-700",
      bar: "bg-blue-400",
    };
  return {
    border: "border-amber-400",
    bg: "bg-amber-50",
    text: "text-amber-700",
    bar: "bg-amber-400",
  };
}

// ── Bileşen ───────────────────────────────────────────────────────────────

interface Props {
  inbox: InboxItem[];
  histories: Record<number, ChatMessage[]>;
  actionLog: ActionEntry[];
  deliverable: string;
  levelKey: "stajyer" | "mid" | "senior";
  blocks: TimelineBlock[];
  deliverableTitle: string;
}

export default function StatusBox({
  inbox,
  histories,
  actionLog,
  deliverable,
  levelKey,
  blocks,
  deliverableTitle,
}: Props) {
  const steps = buildSteps(blocks, inbox, deliverableTitle);
  const doneMap = steps.map((s) => isStepDone(s, histories, actionLog, deliverable));
  const completedCount = doneMap.filter(Boolean).length;
  const totalCount = steps.length;
  const allDone = completedCount === totalCount;

  // Sıradaki tamamlanmamış adım
  const nextIdx = doneMap.findIndex((done) => !done);
  const nextStep = nextIdx >= 0 ? steps[nextIdx] : null;

  // Tamamlandı animasyonu: önceki "next" adımı izle
  const prevNextIdRef = useRef<string | null>(null);
  const [justDoneId, setJustDoneId] = useState<string | null>(null);

  useEffect(() => {
    const currentId = nextStep?.id ?? "__done__";
    if (prevNextIdRef.current !== null && prevNextIdRef.current !== currentId) {
      setJustDoneId(prevNextIdRef.current);
      const t = setTimeout(() => setJustDoneId(null), 1500);
      return () => clearTimeout(t);
    }
    prevNextIdRef.current = currentId;
  }, [nextStep?.id]);

  // ── Gösterilen içerik ────────────────────────────────────────────

  let displayIcon = nextStep?.icon ?? "✅";
  let displayLabel = "";
  let displayHint: string | undefined;
  const colors = allDone
    ? stepColors("mail", true)
    : nextStep
      ? stepColors(nextStep.kind, false)
      : stepColors("mail", true);

  if (justDoneId) {
    displayIcon = "✓";
    displayLabel = "Tamamlandı";
  } else if (allDone) {
    displayIcon = "✅";
    displayLabel = "Tüm adımlar tamam. Hazırsan 'Bitir'e bas";
  } else if (nextStep) {
    if (levelKey === "senior") {
      displayLabel = `${nextStep.label}`;
    } else if (levelKey === "mid") {
      displayLabel = `${nextStep.icon} ${nextStep.label}`;
      displayIcon = "";
    } else {
      // stajyer
      displayLabel = `${nextStep.label}`;
      displayHint = nextStep.hint;
    }
  }

  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <>
      <style>{`
        @keyframes statusFadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes statusDone {
          0%   { opacity:1; }
          70%  { opacity:1; }
          100% { opacity:0; transform: scale(.95); }
        }
        .status-box-enter { animation: statusFadeIn .3s ease forwards; }
        .status-box-done  { animation: statusDone 1.5s ease forwards; }
      `}</style>

      <div
        key={justDoneId ?? nextStep?.id ?? "done"}
        className={`status-box-enter flex-shrink-0 border-b border-border-soft px-5 py-3 md:px-8 ${justDoneId ? "status-box-done" : ""}`}
        style={{ background: "rgba(255,255,255,0.55)" }}
      >
        {/* Başlık satırı */}
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <span className="font-sans text-[9px] font-bold uppercase tracking-[0.18em] text-on-surface-variant">
            Şu an neredeyim
          </span>
          <span className="font-sans text-[9px] text-on-surface-variant">
            {levelKey === "senior"
              ? `Adım ${Math.min(completedCount + 1, totalCount)}/${totalCount}`
              : `${completedCount}/${totalCount} adım`}
          </span>
        </div>

        {/* Ana içerik */}
        <div
          className={`flex items-start gap-2 rounded-lg border-l-4 px-3 py-2 ${colors.border} ${colors.bg}`}
        >
          {displayIcon && (
            <span className="mt-0.5 flex-shrink-0 text-sm leading-none">{displayIcon}</span>
          )}
          <div className="min-w-0 flex-1">
            <p className={`font-sans text-xs font-semibold leading-snug ${colors.text}`}>
              {displayLabel}
            </p>
            {levelKey === "stajyer" && displayHint && !justDoneId && !allDone && (
              <p className="mt-0.5 font-sans text-[11px] leading-snug text-on-surface-variant">
                {displayHint}
              </p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border-soft">
          <div
            className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </>
  );
}

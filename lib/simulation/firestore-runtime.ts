// Admin panelden oluşturulan Firestore senaryolarını canlı iş günü modeline çevirir.
import type { AdminScenario, TimelineBlock } from "@/types/admin";
import { secondForVirtual, virtualPerSecond, type ClockSpec } from "./clock";
import { packFor } from "./content/packs";
import { placeDocs } from "./documents";
import { markBest } from "./choices";
import {
  DEFAULT_BRD_SECTIONS,
  defaultDeliverableTitle,
  genericQuestions,
  sectionsFromTemplate,
} from "./generic";
import type { Channel, ChoiceOption, LevelKey, LevelTask, SimEvent, SimRuntime } from "./types";

const CHANNEL: Record<TimelineBlock["type"], Channel> = {
  email: "email",
  slack_message: "slack",
  meeting_request: "meeting",
  system_alert: "alert",
  task: "task",
  document: "document",
};

const ZERO = { analitik: 0, paydas: 0, oncelik: 0, iletisim: 0 };

/** Etkisi tanımlı değilse hiçbir seçeneği "en iyi" diye işaretleme */
function pressureOptions(options: ChoiceOption[]): ChoiceOption[] {
  return options.some((o) => Object.values(o.impact).some((v) => v !== 0))
    ? markBest(options)
    : options;
}

const PEOPLE_COLORS = ["#1F5C8A", "#B0472F", "#6A4BA3", "#0F6B52", "#8A6A12"];

export function buildFirestoreRuntime(data: AdminScenario, levelKey: LevelKey): SimRuntime {
  const lc = data.levels?.[levelKey];
  const realDurationSec = Math.max(10, data.estimatedDuration?.[levelKey] ?? 40) * 60;
  const pack = packFor(data.slug);
  const lp = pack?.levels[levelKey];
  const dayStart = lp?.dayStart ?? "09:00";
  const deadline = lp?.deadline ?? (levelKey === "stajyer" ? "12:00" : "17:00");
  const clock: ClockSpec = { dayStart, deadline, realDurationSec };
  const vps = virtualPerSecond(clock);

  const npcs = (data.npcs ?? []).map((n, i) => ({
    id: n.id,
    name: n.name || "Ekip Üyesi",
    role: n.role || "",
    color: PEOPLE_COLORS[i % PEOPLE_COLORS.length],
    systemPrompt: n.systemPrompt,
    personality: n.personality,
    tone: n.tone,
    phrases: n.typicalPhrases ?? [],
  }));
  // Paketteki kimlik panelde farklıysa ("npc_irem") kişiyi adından bul
  const plain = (x: string) =>
    x
      .toLocaleLowerCase("tr")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const resolveNpc = (id?: string) =>
    !id || npcs.some((n) => n.id === id)
      ? id
      : (npcs.find((n) => plain(n.name).startsWith(plain(id.replace(/^npc_/, ""))))?.id ?? id);
  const npcName = (id?: string) => npcs.find((n) => n.id === id)?.name;

  const blocks = [...(lc?.blocks ?? [])].sort((a, b) => a.order - b.order);
  // Gecikmeler iki dakikaya sığıyorsa bütün gün aynı anda düşer; mesainin ilk %45'ine yay
  const delays = blocks.map((b) => b.triggerDelay ?? 0);
  const flat = blocks.length > 2 && Math.max(...delays) - Math.min(...delays) < 120;
  const spread = realDurationSec * 0.45;

  const events: SimEvent[] = blocks.map((b, i) => {
    const c = b.content;
    const channel = CHANNEL[b.type] ?? "email";
    const patch = lp?.blocks[c.subject || c.meetingTopic || ""];
    return {
      id: b.id,
      channel,
      atSecond: patch
        ? secondForVirtual(clock, patch.at)
        : flat
          ? Math.round((i / Math.max(1, blocks.length - 1)) * spread)
          : (b.triggerDelay ?? 0),
      npcId: c.npcId || undefined,
      senderLabel:
        !c.npcId && channel === "alert"
          ? "Sistem Uyarısı"
          : !c.npcId && channel === "document"
            ? "Doküman"
            : undefined,
      subject:
        c.subject ||
        (channel === "meeting"
          ? c.meetingTopic || "Toplantı daveti"
          : channel === "slack"
            ? "Slack"
            : "Mesaj"),
      body: patch?.body ?? c.body,
      priority: patch?.priority ?? c.priority,
      requiresResponse: patch?.requiresResponse ?? c.requiresResponse,
      meeting:
        channel === "meeting"
          ? {
              topic: c.meetingTopic || c.subject || "Toplantı",
              time: c.proposedTime || "",
              outcome: patch?.outcome,
            }
          : undefined,
      alertLevel: c.alertLevel,
    };
  });
  for (const e of lp?.events ?? []) {
    events.push({ ...e, npcId: resolveNpc(e.npcId), atSecond: secondForVirtual(clock, e.at) });
  }
  events.sort((a, b) => a.atSecond - b.atSecond);
  if (events.length > 0) events[0] = { ...events[0], atSecond: 0 };

  const pe = lc?.pressureEvent;
  const pressure =
    pe && (pe.title || pe.description)
      ? {
          id: "fs-pressure",
          type: "pressure",
          triggerPercent: Math.min(90, Math.max(10, pe.triggerAt || 50)),
          npcId: pe.npcId || undefined,
          senderLabel: pe.npcId ? undefined : "Acil Durum",
          subject: pe.title || "Acil durum",
          body: lp?.pressure?.body ?? pe.description,
          responseWindowVirtualMin:
            pe.timeLimit > 0 ? Math.max(10, Math.round(pe.timeLimit * vps)) : 45,
          options:
            pe.options?.length > 0
              ? pressureOptions(
                  pe.options.map<ChoiceOption>((o, i) => ({
                    id: `p${i}`,
                    text: o.label,
                    feedback: lp?.pressure?.options[o.label]?.feedback ?? o.action,
                    impact: lp?.pressure?.options[o.label]?.impact ?? ZERO,
                  }))
                )
              : undefined,
          allowFreeText: levelKey !== "stajyer" || !(pe.options?.length > 0),
        }
      : null;

  const d = lc?.deliverable;
  let task: LevelTask;
  if (levelKey === "stajyer") {
    const opts = d?.type === "multiple_choice" ? (d.options ?? []) : [];
    task = {
      kind: "multiple-choice",
      title: d?.title || defaultDeliverableTitle("stajyer"),
      description:
        "Gün içinde açılan karar sorularını yanıtla; her seçimin anında geri bildirim alırsın.",
      questions:
        opts.length >= 2
          ? [
              {
                id: "main",
                question: d?.description || d?.title || "Bu durumda en doğru adım hangisi?",
                unlockAfterEventId: events[Math.min(1, events.length - 1)]?.id,
                options: opts.map((o, i) => ({
                  id: `o${i}`,
                  text: o.text || o.label,
                  feedback:
                    lp?.mainFeedback?.[o.text] ??
                    (o.correct
                      ? "Doğru tercih: bağlama uygun ve gerekçeli bir adım."
                      : "Bu tercih bağlamın kritik noktasını kaçırıyor. Paydaşların gerçek ihtiyacını tekrar düşün."),
                  impact: o.correct
                    ? { analitik: 2, paydas: 2, oncelik: 2, iletisim: 1 }
                    : { analitik: -1, paydas: -1, oncelik: -1, iletisim: 0 },
                  best: o.correct,
                })),
              },
              ...(lp?.questions
                ? lp.questions.map((q) => ({
                    id: q.id,
                    question: q.question,
                    unlockAfterEventId: events.find(
                      (e) => e.id === q.unlockAfter || e.subject === q.unlockAfter
                    )?.id,
                    options: markBest(q.options),
                  }))
                : genericQuestions(undefined, npcName(pe?.npcId) ?? "Ekip").slice(1)),
            ]
          : genericQuestions(events[0]?.id, npcName(pe?.npcId) ?? "Ekip"),
    };
  } else if (levelKey === "mid") {
    task = {
      kind: "short-report",
      title: d?.title || defaultDeliverableTitle("mid"),
      description: "Gün içinde topladığın bilgilerle kısa ve yapılandırılmış bir rapor yaz.",
      prompt:
        lp?.taskPrompt ||
        d?.description ||
        lc?.objective ||
        "Durumu analiz et, önceliklendir ve önerini yaz.",
      minWords: d?.wordLimit?.min || 150,
      maxWords: d?.wordLimit?.max || 500,
    };
  } else {
    task = {
      kind: "brd",
      title: d?.title || defaultDeliverableTitle("senior"),
      description: d?.description || lc?.objective || "Bölümlü bir BRD hazırla.",
      sections: sectionsFromTemplate(d?.template) ?? DEFAULT_BRD_SECTIONS,
    };
  }

  return {
    scenarioId: data.slug || data.id,
    levelKey,
    title: data.title,
    company: data.company?.name ?? "",
    sector: data.sector ?? "",
    brief: lp?.brief || lc?.briefing || data.description || "",
    objectives: lp?.objectives ?? (lc?.objective ? [lc.objective] : []),
    deliverableTitle: task.title,
    dayStart,
    deadline,
    realDurationSec,
    npcs,
    events,
    pressure,
    task,
    evaluationCriteria: (data.aiConfig?.evaluationCriteria ?? []).map((c) =>
      c.description ? `${c.name}: ${c.description}` : c.name
    ),
    sampleSolution: lp?.sampleSolution,
    documents: [
      ...placeDocs(pack?.documents ?? [], levelKey, events, clock),
      ...(lc?.documents ?? []).map((a) => ({ id: a.id, title: a.title, artefact: a })),
    ],
    source: "firestore",
  };
}

// Admin panelden oluşturulan Firestore senaryolarını canlı iş günü modeline çevirir.
import type { AdminScenario, TimelineBlock } from "@/types/admin";
import { virtualPerSecond } from "./clock";
import { DEFAULT_BRD_SECTIONS, defaultDeliverableTitle, genericQuestions } from "./generic";
import type { Channel, ChoiceOption, LevelKey, LevelTask, SimEvent, SimRuntime } from "./types";

const CHANNEL: Record<TimelineBlock["type"], Channel> = {
  email: "email",
  slack_message: "slack",
  meeting_request: "meeting",
  system_alert: "alert",
  task: "task",
  document: "document",
};

export function buildFirestoreRuntime(data: AdminScenario, levelKey: LevelKey): SimRuntime {
  const lc = data.levels?.[levelKey];
  const realDurationSec = Math.max(10, data.estimatedDuration?.[levelKey] ?? 40) * 60;
  const dayStart = "09:00";
  const deadline = levelKey === "stajyer" ? "12:00" : "17:00";
  const vps = virtualPerSecond({ dayStart, deadline, realDurationSec });

  const npcs = (data.npcs ?? []).map((n) => ({
    id: n.id,
    name: n.name || "Ekip Üyesi",
    role: n.role || "",
    color: n.avatar?.color || "#32533B",
    systemPrompt: n.systemPrompt,
    personality: n.personality,
    tone: n.tone,
    phrases: n.typicalPhrases ?? [],
  }));
  const npcName = (id?: string) => npcs.find((n) => n.id === id)?.name;

  const blocks = [...(lc?.blocks ?? [])].sort((a, b) => a.order - b.order);
  // Gecikmeler hep aynıysa (ör. varsayılan 30 sn) olayları mesainin ilk %45'ine yay
  const delays = blocks.map((b) => b.triggerDelay ?? 0);
  const flat = blocks.length > 2 && Math.max(...delays) - Math.min(...delays) < 15;
  const spread = realDurationSec * 0.45;

  const events: SimEvent[] = blocks.map((b, i) => {
    const c = b.content;
    const channel = CHANNEL[b.type] ?? "email";
    return {
      id: b.id,
      channel,
      atSecond: flat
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
      body: c.body,
      priority: c.priority,
      requiresResponse: c.requiresResponse,
      meeting:
        channel === "meeting"
          ? { topic: c.meetingTopic || c.subject || "Toplantı", time: c.proposedTime || "" }
          : undefined,
      alertLevel: c.alertLevel,
    };
  });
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
          body: pe.description,
          responseWindowVirtualMin:
            pe.timeLimit > 0 ? Math.max(10, Math.round(pe.timeLimit * vps)) : 45,
          options:
            pe.options?.length > 0
              ? pe.options.map<ChoiceOption>((o, i) => ({
                  id: `p${i}`,
                  text: o.label,
                  feedback: o.action,
                  impact: { analitik: 0, paydas: 0, oncelik: 0, iletisim: 0 },
                }))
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
                  feedback: o.correct
                    ? "Doğru tercih: bağlama uygun ve gerekçeli bir adım."
                    : "Bu tercih bağlamın kritik noktasını kaçırıyor. Paydaşların gerçek ihtiyacını tekrar düşün.",
                  impact: o.correct
                    ? { analitik: 2, paydas: 2, oncelik: 2, iletisim: 1 }
                    : { analitik: -1, paydas: -1, oncelik: -1, iletisim: 0 },
                  best: o.correct,
                })),
              },
              ...genericQuestions(undefined, npcName(pe?.npcId) ?? "Ekip").slice(1),
            ]
          : genericQuestions(events[0]?.id, npcName(pe?.npcId) ?? "Ekip"),
    };
  } else if (levelKey === "mid") {
    task = {
      kind: "short-report",
      title: d?.title || defaultDeliverableTitle("mid"),
      description: "Gün içinde topladığın bilgilerle kısa ve yapılandırılmış bir rapor yaz.",
      prompt: d?.description || lc?.objective || "Durumu analiz et, önceliklendir ve önerini yaz.",
      minWords: d?.wordLimit?.min || 150,
      maxWords: d?.wordLimit?.max || 500,
    };
  } else {
    task = {
      kind: "brd",
      title: d?.title || defaultDeliverableTitle("senior"),
      description: d?.description || lc?.objective || "Bölümlü bir BRD hazırla.",
      sections: DEFAULT_BRD_SECTIONS,
    };
  }

  return {
    scenarioId: data.slug || data.id,
    levelKey,
    title: data.title,
    company: data.company?.name ?? "",
    sector: data.sector ?? "",
    brief: lc?.briefing || data.description || "",
    objectives: lc?.objective ? [lc.objective] : [],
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
    sampleSolution: d?.template || undefined,
    documents: (lc?.documents ?? []).map((a) => ({ id: a.id, artefact: a })),
    source: "firestore",
  };
}

// Repodaki ayrıntılı JSON senaryolarını + ek içerikleri canlı iş günü modeline çevirir.
import fintechJson from "@/scenarios/fintech-reporting.json";
import ecommerceJson from "@/scenarios/ecommerce-returns.json";
import healthJson from "@/scenarios/health-appointment.json";
import type { Scenario as JsonScenario, MultipleChoiceOption } from "@/types/scenario";
import { allNPCs } from "@/lib/npcs";
import { secondForVirtual, type ClockSpec } from "./clock";
import fintech from "./content/fintech";
import ecommerce from "./content/ecommerce";
import health from "./content/health";
import type { ScenarioExtras } from "./content/types";
import type {
  ChoiceOption,
  ChoiceQuestion,
  LevelKey,
  LevelTask,
  Priority,
  SimEvent,
  SimRuntime,
} from "./types";

export const NPC_COLORS: Record<string, string> = {
  "ahmet-pm": "#32533B",
  "selin-dev": "#4A6B52",
  "mert-data": "#8e4d31",
  "hakan-musteri": "#2D3A2E",
};

const JSONS: Record<ScenarioExtras["jsonId"], JsonScenario> = {
  "fintech-reporting": fintechJson as unknown as JsonScenario,
  "ecommerce-returns": ecommerceJson as unknown as JsonScenario,
  "health-appointment": healthJson as unknown as JsonScenario,
};

/** Sitedeki statik senaryo kimlikleri -> ayrıntılı içerik */
const STATIC_MAP: Record<string, ScenarioExtras> = {
  "fintech-kriz": fintech,
  "ecommerce-kampanya": ecommerce,
  "saglik-randevu": health,
  // JSON kimlikleriyle de erişilebilsin
  "fintech-reporting": fintech,
  "ecommerce-returns": ecommerce,
  "health-appointment": health,
};

export function hasStaticRuntime(id: string): boolean {
  return id in STATIC_MAP;
}

function brandFn(pairs: [string, string][]) {
  return (s: string) => pairs.reduce((acc, [from, to]) => acc.split(from).join(to), s);
}

export function mapImpact(o: MultipleChoiceOption): ChoiceOption {
  return {
    id: o.id,
    text: o.text,
    feedback: o.feedback,
    impact: {
      analitik: o.score_impact.analitik,
      paydas: o.score_impact.paydas,
      oncelik: o.score_impact.oncelik,
      iletisim: o.score_impact.iletisim,
    },
  };
}

/** En yüksek toplam etkili seçenek(ler)i "best" olarak işaretle */
export function markBest(options: ChoiceOption[]): ChoiceOption[] {
  const sum = (o: ChoiceOption) =>
    o.impact.analitik + o.impact.paydas + o.impact.oncelik + o.impact.iletisim;
  const max = Math.max(...options.map(sum));
  return options.map((o) => ({ ...o, best: o.best ?? sum(o) === max }));
}

function priorityFor(npcId: string, idx: number): Priority {
  if (npcId === "hakan-musteri") return "high";
  if (npcId === "ahmet-pm") return idx === 0 ? "urgent" : "high";
  if (npcId === "selin-dev") return "medium";
  return "low";
}

export function buildStaticRuntime(
  scenarioId: string,
  levelKey: LevelKey,
  meta: { title: string; company: string; sector: string; objectives: string[] }
): SimRuntime | null {
  const extras = STATIC_MAP[scenarioId];
  if (!extras) return null;
  const json = JSONS[extras.jsonId];
  const lvl = json.difficulty_levels[levelKey];
  const lx = extras.levels[levelKey];
  const b = brandFn(extras.brand);

  const clock: ClockSpec = {
    dayStart: lx.dayStart,
    deadline: lx.deadline,
    realDurationSec: lx.realMinutes * 60,
  };

  const jsonEvents: SimEvent[] = lvl.morning_emails.map((e, i) => ({
    id: e.id,
    channel: e.type === "instant" ? "slack" : e.type === "meeting-request" ? "meeting" : "email",
    atSecond: secondForVirtual(clock, e.timestamp),
    npcId: e.from,
    subject: b(e.subject),
    body: b(e.body),
    priority: priorityFor(e.from, i),
    requiresResponse: e.from !== "mert-data",
  }));

  const extraEvents: SimEvent[] = lx.events.map((e) => ({
    id: e.id,
    channel: e.channel,
    atSecond: secondForVirtual(clock, e.at),
    npcId: e.npcId,
    senderLabel: e.senderLabel,
    subject: b(e.subject),
    body: b(e.body),
    priority: e.priority,
    requiresResponse: e.requiresResponse,
    meeting: e.meeting
      ? { ...e.meeting, outcome: e.meeting.outcome && b(e.meeting.outcome) }
      : undefined,
    alertLevel: e.alertLevel,
  }));

  const events = [...jsonEvents, ...extraEvents].sort((a, b2) => a.atSecond - b2.atSecond);
  // İlk olay her zaman hemen görünür
  if (events.length > 0) events[0] = { ...events[0], atSecond: 0 };

  const pe = lvl.pressure_event;
  const pressure = {
    id: pe.id,
    type: pe.type,
    triggerPercent: pe.trigger_at_percent,
    npcId: pe.from,
    subject: b(pe.subject),
    body: b(pe.body),
    responseWindowVirtualMin: levelKey === "stajyer" ? 30 : 45,
    options: pe.response_options ? markBest(pe.response_options.map(mapImpact)) : undefined,
    allowFreeText: levelKey !== "stajyer",
  };

  let task: LevelTask;
  const mt = lvl.main_task;
  if (mt.kind === "multiple-choice") {
    const lastMorning = lvl.morning_emails[lvl.morning_emails.length - 1]?.id;
    const main: ChoiceQuestion = {
      id: "main",
      question: b(mt.question),
      unlockAfterEventId: lastMorning,
      options: markBest(mt.options.map(mapImpact)),
    };
    const extrasQ: ChoiceQuestion[] = (lx.questions ?? []).map((q) => ({
      id: q.id,
      question: b(q.question),
      unlockAfterEventId: q.unlockAfter,
      options: markBest(q.options.map((o) => ({ ...o, text: b(o.text), feedback: b(o.feedback) }))),
    }));
    // Açılma sırasına göre diz
    const order = (q: ChoiceQuestion) =>
      q.unlockAfterEventId ? (events.find((e) => e.id === q.unlockAfterEventId)?.atSecond ?? 0) : 0;
    task = {
      kind: "multiple-choice",
      title: "Karar Anları",
      description:
        "Gün ilerledikçe yeni karar soruları açılır. Her soruyu ilgili mail/mesajı okuduktan sonra yanıtla; seçimin anında geri bildirim alırsın.",
      questions: [main, ...extrasQ].sort((x, y) => order(x) - order(y)),
    };
  } else if (mt.kind === "free-text") {
    task = {
      kind: "short-report",
      title: b(lvl.deliverable.description),
      description: "Paydaş mesajlarını ve gün içinde gelen bilgileri kullanarak kısa raporunu yaz.",
      prompt: b(mt.prompt),
      minWords: mt.min_words,
      maxWords: mt.max_words,
      hint: mt.template_hint ? b(mt.template_hint) : undefined,
    };
  } else {
    task = {
      kind: "brd",
      title: b(mt.title),
      description: b(mt.description),
      sections: mt.sections.map((s) => ({
        ...s,
        label: b(s.label),
        placeholder: b(s.placeholder),
      })),
    };
  }

  const npcs = json.npcs.map((id) => {
    const n = allNPCs[id];
    return {
      id,
      name: n?.name ?? id,
      role: n?.role ?? "Ekip Üyesi",
      color: NPC_COLORS[id] ?? "#32533B",
      systemPrompt: n?.system_prompt,
      personality: n?.personality,
      tone: n?.tone,
      phrases: n?.typical_phrases,
    };
  });

  return {
    scenarioId,
    levelKey,
    title: meta.title,
    company: b(json.company.name),
    sector: meta.sector,
    brief: b(lvl.context_brief),
    objectives: meta.objectives,
    deliverableTitle: task.title,
    dayStart: clock.dayStart,
    deadline: clock.deadline,
    realDurationSec: clock.realDurationSec,
    npcs,
    events,
    pressure,
    task,
    evaluationCriteria: lvl.deliverable.evaluation_criteria.map(b),
    sampleSolution: lx.sampleSolution,
    documents: extras.documents,
    source: "static",
  };
}

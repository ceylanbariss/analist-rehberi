// ── Canlı iş günü simülasyonu: ortak çalışma zamanı modeli ─────────────────
// Hem repodaki JSON senaryolar hem Firestore senaryoları bu modele çevrilir.

export type LevelKey = "stajyer" | "mid" | "senior";

export type Channel = "email" | "slack" | "meeting" | "alert" | "task" | "document";

export type Priority = "low" | "medium" | "high" | "urgent";

export interface ScoreImpact {
  analitik: number;
  paydas: number;
  oncelik: number;
  iletisim: number;
}

export interface SimEvent {
  id: string;
  channel: Channel;
  /** Gerçek zamanda (1x hızda) simülasyon başlangıcından kaç saniye sonra düşer */
  atSecond: number;
  npcId?: string;
  /** NPC yoksa gösterilecek gönderen (ör. "Sistem", "#proje-raporlama") */
  senderLabel?: string;
  subject: string;
  body: string;
  priority?: Priority;
  requiresResponse?: boolean;
  /** Toplantı daveti için */
  meeting?: {
    topic: string;
    time: string;
    /** Katılınca düşecek toplantı notu (NPC'den) */
    outcome?: string;
  };
  alertLevel?: "info" | "warning" | "critical";
}

export interface ChoiceOption {
  id: string;
  text: string;
  feedback: string;
  impact: ScoreImpact;
  /** Firestore "correct" bayrağı veya en yüksek etkili seçenek */
  best?: boolean;
}

export interface ChoiceQuestion {
  id: string;
  question: string;
  /** Soru hangi olaydan sonra açılır (yoksa baştan açık) */
  unlockAfterEventId?: string;
  options: ChoiceOption[];
}

export interface BRDSection {
  id: string;
  label: string;
  placeholder: string;
  required: boolean;
}

export type LevelTask =
  | {
      kind: "multiple-choice";
      title: string;
      description: string;
      questions: ChoiceQuestion[];
    }
  | {
      kind: "short-report";
      title: string;
      description: string;
      prompt: string;
      minWords: number;
      maxWords: number;
      hint?: string;
    }
  | {
      kind: "brd";
      title: string;
      description: string;
      sections: BRDSection[];
    };

export interface SimPressure {
  id: string;
  type: string;
  /** Mesai süresinin yüzde kaçında tetiklenir (0–100) */
  triggerPercent: number;
  npcId?: string;
  senderLabel?: string;
  subject: string;
  body: string;
  /** Yanıt için sanal dakika cinsinden süre (yoksa 60 sanal dk) */
  responseWindowVirtualMin: number;
  options?: ChoiceOption[];
  /** mid/senior için serbest metin yanıt da istenir */
  allowFreeText: boolean;
}

export interface SimNPC {
  id: string;
  name: string;
  role: string;
  color: string;
  systemPrompt?: string;
  personality?: string;
  tone?: string;
  phrases?: string[];
}

export interface SimDocument {
  id: string;
  title: string;
  /** Jira kaydı, tutanak, hata kaydı gibi yapılandırılmış kayıtlar */
  artefact?: import("@/types/admin").Artefact;
  /** Rapor, tablo, süreç haritası */
  rich?: import("./richdoc").RichDoc;
  /** Bu mesajın ekinde gelir */
  eventId?: string;
  /** Belge ne zaman erişilebilir olur (saniye) — yoksa baştan */
  atSecond?: number;
}

export interface SimRuntime {
  scenarioId: string;
  levelKey: LevelKey;
  title: string;
  company: string;
  sector: string;
  brief: string;
  objectives: string[];
  deliverableTitle: string;
  /** Sanal gün başlangıcı "HH:MM" */
  dayStart: string;
  /** Teslim saati "HH:MM" */
  deadline: string;
  /** 1x hızda mesainin gerçek süresi (saniye) */
  realDurationSec: number;
  npcs: SimNPC[];
  events: SimEvent[];
  pressure: SimPressure | null;
  task: LevelTask;
  evaluationCriteria: string[];
  sampleSolution?: string;
  documents: SimDocument[];
  source: "static" | "firestore";
}

// ── Kullanıcı tarafı oturum durumu ─────────────────────────────────────────

export type ActionType =
  | "reply"
  | "escalate"
  | "create_task"
  | "ask_coach"
  | "meeting_accept"
  | "meeting_decline"
  | "meeting_reschedule"
  | "pressure_choice"
  | "pressure_reply"
  | "answer_question";

export interface ActionEntry {
  id: string;
  type: ActionType;
  mailId: string;
  /** Gerçek zaman damgası */
  timestamp: number;
  /** Aksiyonun alındığı sanal saat "HH:MM" */
  virtualTime?: string;
  payload: Record<string, unknown>;
}

export interface TaskAnswers {
  choices: Record<string, string>; // questionId -> optionId
  report: string;
  sections: Record<string, string>; // sectionId -> text
}

export interface Dimensions {
  analitik: number;
  paydas: number;
  oncelik: number;
  iletisim: number;
  zaman: number;
}

export type Grade = "A" | "B" | "C" | "D" | "F";

export interface DimensionNote {
  key: keyof Dimensions;
  label: string;
  score: number; // 0–10
  note: string;
}

export interface DecisionRecap {
  question: string;
  chosen: string;
  feedback: string;
  best: boolean;
}

export interface SimulationResult {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  levelKey: LevelKey;
  levelId: string;
  createdAt: number;
  durationSec: number;
  submittedVirtualTime: string;
  deadline: string;
  late: boolean;
  dimensions: Dimensions;
  notes: DimensionNote[];
  overall: number; // 0–100
  grade: Grade;
  summary: string;
  strengths: string[];
  improvements: string[];
  decisions: DecisionRecap[];
  timeline: { virtualTime: string; label: string }[];
  deliverableText: string;
  sampleSolution?: string;
  evaluationSource: "ai" | "rules" | "heuristic";
  stats: {
    messagesReceived: number;
    replies: number;
    escalations: number;
    tasksCreated: number;
    coachUses: number;
    meetingsAccepted: number;
    pressureHandled: boolean;
    pressureResponseVirtualMin: number | null;
  };
}

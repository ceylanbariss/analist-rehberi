import type { Channel, Priority, ScoreImpact, SimDocument } from "../types";
import type { RichDoc } from "../richdoc";

export interface ExtraEvent {
  id: string;
  channel: Channel;
  npcId?: string;
  senderLabel?: string;
  /** Sanal saat "HH:MM" */
  at: string;
  subject: string;
  body: string;
  priority?: Priority;
  requiresResponse?: boolean;
  meeting?: { topic: string; time: string; outcome?: string };
  alertLevel?: "info" | "warning" | "critical";
}

export interface ExtraQuestion {
  id: string;
  unlockAfter?: string;
  question: string;
  options: { id: string; text: string; feedback: string; impact: ScoreImpact }[];
}

export interface LevelExtras {
  dayStart: string;
  deadline: string;
  realMinutes: number;
  events: ExtraEvent[];
  questions?: ExtraQuestion[];
  sampleSolution?: string;
}

export interface ScenarioExtras {
  jsonId: "fintech-reporting" | "ecommerce-returns" | "health-appointment";
  /** Marka tutarlılığı için metin değiştirmeleri [eski, yeni] */
  brand: [string, string][];
  documents: SimDocument[];
  /** Rapor, tablo ve süreç haritaları */
  library: RichDoc[];
  /** Senaryoya göre değişen unvan ve bağlam (NPC kimliği -> rol) */
  roles?: Record<string, { role: string; context: string }>;
  levels: { stajyer: LevelExtras; mid: LevelExtras; senior: LevelExtras };
}

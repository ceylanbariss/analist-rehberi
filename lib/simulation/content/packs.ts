// Admin panelden yayınlanan senaryoları zenginleştiren paketler.
// Panelde yazan mesaj konusu paketle eşleşirse ayrıntılı metin kullanılır; panelde
// konu değiştirilirse paneldeki metin geçerli olur.
import type { Priority, ScoreImpact } from "../types";
import type { RichDoc } from "../richdoc";
import type { ExtraEvent, ExtraQuestion } from "./types";
import lojistik from "./lojistik";
import egitim from "./egitim";

export interface BlockPatch {
  at: string;
  body: string;
  priority?: Priority;
  requiresResponse?: boolean;
  outcome?: string;
}

export interface LevelPack {
  dayStart: string;
  deadline: string;
  brief: string;
  objectives: string[];
  /** Mesaj konusu -> ayrıntılı içerik */
  blocks: Record<string, BlockPatch>;
  events: ExtraEvent[];
  pressure?: { body: string; options: Record<string, { feedback: string; impact: ScoreImpact }> };
  /** Ana karar sorusunun şıkları için geri bildirim (şık metni -> açıklama) */
  mainFeedback?: Record<string, string>;
  questions?: ExtraQuestion[];
  taskPrompt?: string;
  sampleSolution?: string;
}

export interface ScenarioPack {
  slug: string;
  documents: RichDoc[];
  levels: { stajyer: LevelPack; mid: LevelPack; senior: LevelPack };
}

const PACKS: ScenarioPack[] = [lojistik, egitim];

export function packFor(slug?: string): ScenarioPack | null {
  return PACKS.find((p) => p.slug === slug) ?? null;
}

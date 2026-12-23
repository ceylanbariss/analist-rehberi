// Pazarlama sayfaları için senaryo özetleri. Doğru cevaplar ve kişi talimatları
// buraya hiç girmez; istemciye yalnızca bu alanlar gider.
import type { LevelKey } from "@/lib/simulation/types";
import { allNPCs } from "@/lib/npcs";
import { scenarios as staticScenarios, type Scenario } from "@/lib/scenarios";
import { NPC_COLORS } from "@/lib/simulation/static-runtime";
import { packFor } from "@/lib/simulation/content/packs";
import fintech from "@/lib/simulation/content/fintech";
import ecommerce from "@/lib/simulation/content/ecommerce";
import health from "@/lib/simulation/content/health";
import type { RichDoc } from "@/lib/simulation/richdoc";
import type { ScenarioExtras } from "@/lib/simulation/content/types";
import {
  getAllScenarioSlugs,
  getPublishedScenarioBySlug,
  getPublishedScenarios,
  type PublishedScenario,
} from "./firestore";

export interface CardPerson {
  name: string;
  role: string;
  color: string;
}

export interface LevelBrief {
  minutes: number;
  start: string;
  deadline: string;
  brief: string;
  objectives: string[];
  documents: string[];
}

export interface ScenarioCard {
  slug: string;
  title: string;
  sector: string;
  company: string;
  description: string;
  minutes: Record<LevelKey, number>;
  people: CardPerson[];
  documentCount: number;
}

export interface ScenarioView extends ScenarioCard {
  levels: Record<LevelKey, LevelBrief>;
}

const LEVELS: LevelKey[] = ["stajyer", "mid", "senior"];
const PEOPLE_COLORS = ["#1F5C8A", "#B0472F", "#6A4BA3", "#0F6B52", "#8A6A12"];
const STATIC_CONTENT: Record<string, ScenarioExtras> = {
  "fintech-kriz": fintech,
  "ecommerce-kampanya": ecommerce,
  "saglik-randevu": health,
};

const lines = (s?: string) =>
  (s ?? "")
    .split("\n")
    .map((x) => x.replace(/^[-•*\d.\s]+/, "").trim())
    .filter(Boolean);

const titlesFor = (docs: RichDoc[], level: LevelKey) =>
  docs.filter((d) => !d.levels || d.levels.includes(level)).map((d) => d.title);

function fromStatic(s: Scenario): ScenarioView {
  const x = STATIC_CONTENT[s.id];
  const level = (k: LevelKey): LevelBrief => ({
    minutes: x.levels[k].realMinutes,
    start: x.levels[k].dayStart,
    deadline: x.levels[k].deadline,
    brief: s.brief,
    objectives: s.objectives,
    documents: titlesFor(x.library, k),
  });
  const levels = { stajyer: level("stajyer"), mid: level("mid"), senior: level("senior") };
  return {
    slug: s.id,
    title: s.title,
    sector: s.sector,
    company: s.company,
    description: s.description,
    minutes: {
      stajyer: levels.stajyer.minutes,
      mid: levels.mid.minutes,
      senior: levels.senior.minutes,
    },
    people: s.npcIds.flatMap((id, i) => {
      const n = (allNPCs as Record<string, { name: string; role: string }>)[id];
      return n
        ? [
            {
              name: n.name,
              role: x.roles?.[id]?.role ?? n.role,
              color: NPC_COLORS[id] ?? PEOPLE_COLORS[i % 5],
            },
          ]
        : [];
    }),
    documentCount: x.library.length,
    levels,
  };
}

function fromFirestore(s: PublishedScenario): ScenarioView {
  const pack = packFor(s.slug);
  const level = (k: LevelKey): LevelBrief => {
    const p = pack?.levels[k];
    const l = s.levels?.[k];
    return {
      minutes: s.estimatedDuration?.[k] ?? 40,
      start: p?.dayStart ?? "09:00",
      deadline: p?.deadline ?? "17:00",
      brief: p?.brief ?? (l?.briefing?.trim() || s.description || ""),
      objectives: p?.objectives ?? lines(l?.objective),
      documents: pack ? titlesFor(pack.documents, k) : [],
    };
  };
  const levels = { stajyer: level("stajyer"), mid: level("mid"), senior: level("senior") };
  return {
    slug: s.slug ?? s.id,
    title: s.title,
    sector: s.sector,
    company: s.company?.name ?? "",
    description: s.description ?? "",
    minutes: {
      stajyer: levels.stajyer.minutes,
      mid: levels.mid.minutes,
      senior: levels.senior.minutes,
    },
    people: (s.npcs ?? []).map((n, i) => ({
      name: n.name,
      role: n.role,
      color: PEOPLE_COLORS[i % 5],
    })),
    documentCount: pack?.documents.length ?? 0,
    levels,
  };
}

function toCard(v: ScenarioView): ScenarioCard {
  return {
    slug: v.slug,
    title: v.title,
    sector: v.sector,
    company: v.company,
    description: v.description,
    minutes: v.minutes,
    people: v.people,
    documentCount: v.documentCount,
  };
}

/** Yayındaki senaryolar. Firestore'da herhangi bir durumda bulunan sabit senaryolar tekrar listelenmez. */
export async function getScenarioCards(): Promise<ScenarioCard[]> {
  try {
    const [published, slugs] = await Promise.all([getPublishedScenarios(), getAllScenarioSlugs()]);
    return [
      ...published.map(fromFirestore),
      ...staticScenarios.filter((s) => !slugs.has(s.id)).map(fromStatic),
    ].map(toCard);
  } catch {
    return staticScenarios.map(fromStatic).map(toCard);
  }
}

export async function getScenarioView(slug: string): Promise<ScenarioView | null> {
  try {
    const s = await getPublishedScenarioBySlug(slug);
    if (s) return fromFirestore(s);
  } catch {
    // Firestore'a ulaşılamazsa sabit içerikle devam et
  }
  const st = staticScenarios.find((x) => x.id === slug);
  return st ? fromStatic(st) : null;
}

export { LEVELS };

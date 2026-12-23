"use client";
// Sonuç geçmişi ve taslaklar: tarayıcıda localStorage, giriş yapılmışsa Firestore (API) ile eşitlenir.
import { auth } from "@/lib/firebase";
import type { PressureState } from "./scoring";
import type { ActionEntry, SimEvent, SimulationResult, TaskAnswers } from "./types";

const RESULTS_KEY = "ar:results:v1";
const draftKey = (scenarioId: string, levelKey: string) => `ar:draft:v1:${scenarioId}:${levelKey}`;

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function newResultId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function localResults(): SimulationResult[] {
  return safeGet<SimulationResult[]>(RESULTS_KEY, []);
}

async function authHeader(): Promise<Record<string, string> | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return { Authorization: `Bearer ${await user.getIdToken()}` };
  } catch {
    return null;
  }
}

export async function saveResult(
  r: SimulationResult
): Promise<{ local: boolean; remote: boolean }> {
  const list = localResults().filter((x) => x.id !== r.id);
  // Son 30 sonucu tut, en yeni başta
  const local = safeSet(RESULTS_KEY, [r, ...list].slice(0, 30));
  let remote = false;
  const h = await authHeader();
  if (h) {
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...h },
        body: JSON.stringify(r),
      });
      remote = res.ok;
    } catch {
      remote = false;
    }
  }
  return { local, remote };
}

export async function loadResult(id: string): Promise<SimulationResult | null> {
  const found = localResults().find((x) => x.id === id);
  if (found) return found;
  const h = await authHeader();
  if (!h) return null;
  try {
    const res = await fetch(`/api/results?id=${encodeURIComponent(id)}`, { headers: h });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: SimulationResult };
    return data.result ?? null;
  } catch {
    return null;
  }
}

export async function loadHistory(): Promise<SimulationResult[]> {
  const byId = new Map<string, SimulationResult>();
  for (const r of localResults()) byId.set(r.id, r);
  const h = await authHeader();
  if (h) {
    try {
      const res = await fetch("/api/results", { headers: h });
      if (res.ok) {
        const data = (await res.json()) as { results?: SimulationResult[] };
        for (const r of data.results ?? []) if (!byId.has(r.id)) byId.set(r.id, r);
      }
    } catch {
      // yerel geçmişle devam
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
}

// ── Taslak ──────────────────────────────────────────────────────────────────

export interface DraftState {
  savedAt: number;
  simSec: number;
  answers: TaskAnswers;
  /** Yazışmalar, okunanlar ve araçlar; eski taslaklarda bulunmaz */
  session?: {
    actions: ActionEntry[];
    histories: Record<string, { role: "user" | "npc"; content: string }[]>;
    readIds: string[];
    dynamicEvents: SimEvent[];
    pendingOutcomes: SimEvent[];
    meetingState: Record<string, "accept" | "decline" | "reschedule">;
    activity: { virtualTime: string; label: string }[];
    pressure: PressureState;
    tools: import("@/components/simulation/live/ToolsPanel").ToolsState;
    seenDocs: string[];
    coachHakki: number | null;
  };
}

export function saveDraft(scenarioId: string, levelKey: string, d: DraftState): boolean {
  return safeSet(draftKey(scenarioId, levelKey), d);
}

export function loadDraft(scenarioId: string, levelKey: string): DraftState | null {
  return safeGet<DraftState | null>(draftKey(scenarioId, levelKey), null);
}

export function clearDraft(scenarioId: string, levelKey: string) {
  try {
    window.localStorage.removeItem(draftKey(scenarioId, levelKey));
  } catch {
    // yoksay
  }
}

export const dynamic = "force-dynamic";
export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { evaluateDeliverable } from "@/lib/ai/evaluator";
import { evaluationCache, buildEvaluationCacheKey } from "@/lib/ai/cache";
import { heuristicEvaluation } from "@/lib/simulation/heuristic";

interface ActionLogEntry {
  type: string;
  mailId: string;
  timestamp: number;
  virtualTime?: string;
  payload: Record<string, unknown>;
}

interface EvaluateRequest {
  scenarioId: string;
  scenarioTitle: string;
  levelIndex?: number;
  levelKey?: "stajyer" | "mid" | "senior";
  levelTitle: string;
  levelDescription: string;
  taskDescription: string;
  deliverable: string;
  expectedKeyPoints?: string[];
  actionLog?: ActionLogEntry[];
  // Yeni alanlar (canlı iş günü)
  taskKind?: "multiple-choice" | "short-report" | "brd";
  taskTitle?: string;
  minWords?: number;
  sections?: { label: string; text: string; required: boolean }[];
  evaluationCriteria?: string[];
  pressure?: { subject: string; body: string; reply?: string; choice?: string } | null;
  timeline?: string[];
  npcNames?: string[];
}

export async function POST(req: NextRequest) {
  let body: EvaluateRequest;
  try {
    body = (await req.json()) as EvaluateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { scenarioId, deliverable } = body;
  if (!deliverable || !scenarioId) {
    return NextResponse.json({ error: "deliverable and scenarioId are required" }, { status: 400 });
  }
  if (deliverable.trim().length < 30) {
    return NextResponse.json({ error: "Deliverable is too short to evaluate" }, { status: 422 });
  }

  const fallback = () =>
    heuristicEvaluation({
      deliverable,
      taskKind: body.taskKind ?? "short-report",
      minWords: body.minWords,
      sections: body.sections,
      npcNames: body.npcNames,
      actionCount: body.actionLog?.length ?? 0,
      pressureReply: body.pressure?.reply,
    });

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ result: fallback(), cached: false, source: "heuristic" });
  }

  const levelIdx =
    body.levelIndex ?? (body.levelKey === "stajyer" ? 0 : body.levelKey === "senior" ? 2 : 1);
  const cacheKey = buildEvaluationCacheKey(scenarioId, levelIdx, deliverable);
  const cached = evaluationCache.get(cacheKey);
  if (cached) return NextResponse.json({ result: cached, cached: true, source: "ai" });

  try {
    const result = await evaluateDeliverable({
      scenarioTitle: body.scenarioTitle,
      levelTitle: body.levelTitle,
      levelDescription: body.levelDescription,
      taskDescription: body.taskDescription,
      deliverable,
      expectedKeyPoints: body.expectedKeyPoints,
      actionLog: body.actionLog,
      levelKey: body.levelKey,
      taskKind: body.taskKind,
      taskTitle: body.taskTitle,
      evaluationCriteria: body.evaluationCriteria,
      pressure: body.pressure ?? undefined,
      timeline: body.timeline,
    });
    evaluationCache.set(cacheKey, result);
    return NextResponse.json({ result, cached: false, source: "ai" });
  } catch (err) {
    console.error("[evaluate] Gemini API error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ result: fallback(), cached: false, source: "heuristic" });
  }
}

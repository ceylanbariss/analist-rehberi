export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { evaluateDeliverable } from "@/lib/ai/evaluator";
import { evaluationCache, buildEvaluationCacheKey, devMockEvaluation } from "@/lib/ai/cache";

interface ActionLogEntry {
  type: string;
  mailId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

interface EvaluateRequest {
  scenarioId: string;
  scenarioTitle: string;
  levelIndex: number;
  levelTitle: string;
  levelDescription: string;
  taskDescription: string;
  deliverable: string;
  expectedKeyPoints?: string[];
  actionLog?: ActionLogEntry[];
}

export async function POST(req: NextRequest) {
  let body: EvaluateRequest;
  try {
    body = (await req.json()) as EvaluateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    scenarioId,
    scenarioTitle,
    levelIndex,
    levelTitle,
    levelDescription,
    taskDescription,
    deliverable,
    expectedKeyPoints,
    actionLog,
  } = body;

  if (!deliverable || !scenarioId) {
    return NextResponse.json({ error: "deliverable and scenarioId are required" }, { status: 400 });
  }

  if (deliverable.trim().length < 30) {
    return NextResponse.json({ error: "Deliverable is too short to evaluate" }, { status: 422 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ result: devMockEvaluation, cached: false, mock: true });
  }

  const cacheKey = buildEvaluationCacheKey(scenarioId, levelIndex, deliverable);
  const cached = evaluationCache.get(cacheKey);
  if (cached) {
    return NextResponse.json({ result: cached, cached: true });
  }

  try {
    const result = await evaluateDeliverable({
      scenarioTitle,
      levelTitle,
      levelDescription,
      taskDescription,
      deliverable,
      expectedKeyPoints,
      actionLog,
    });

    evaluationCache.set(cacheKey, result);
    return NextResponse.json({ result, cached: false });
  } catch (err) {
    console.error("[evaluate] Gemini API error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ result: devMockEvaluation, cached: false, mock: true });
  }
}

export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { npcResponseCache, buildNPCCacheKey, getMockNPCResponse } from "@/lib/ai/cache";
import { allNPCs } from "@/lib/npcs";

interface NPCRespondRequest {
  npcId: string;
  npcSystemPrompt?: string;
  npcName?: string;
  npcRole?: string;
  scenarioId: string;
  scenarioTitle: string;
  scenarioContext: string;
  currentLevel: number;
  totalLevels: number;
  pressureActive: boolean;
  conversationHistory: Array<{ role: "user" | "npc"; content: string }>;
  userMessage: string;
  stream?: boolean;
}

export async function POST(req: NextRequest) {
  let body: NPCRespondRequest;
  try {
    body = (await req.json()) as NPCRespondRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    npcId,
    npcSystemPrompt,
    npcName,
    npcRole,
    scenarioId,
    scenarioTitle,
    scenarioContext,
    currentLevel,
    totalLevels,
    pressureActive,
    conversationHistory,
    userMessage,
  } = body;

  if (!npcId || !userMessage) {
    return NextResponse.json({ error: "npcId and userMessage are required" }, { status: 400 });
  }

  const resolvedName = npcName || npcId;
  const resolvedRole = npcRole || "Ekip Üyesi";
  const resolvedSystemPrompt =
    npcSystemPrompt ||
    `Sen ${resolvedName} adlı ${resolvedRole} rolünde bir çalışansın. İş analisti ile profesyonel, kısa ve bağlamsal cevaplar ver. Türkçe konuş.`;

  const npc = allNPCs[npcId] ?? {
    id: npcId,
    name: resolvedName,
    role: resolvedRole,
    avatar: "",
    personality: "",
    tone: "",
    typical_phrases: [] as string[],
    system_prompt: resolvedSystemPrompt,
  };

  if (!process.env.GEMINI_API_KEY) {
    const mock = getMockNPCResponse(npcId);
    return NextResponse.json({ response: mock, cached: false, mock: true });
  }

  const cacheKey = buildNPCCacheKey(npcId, userMessage, scenarioId, currentLevel);
  const cached = npcResponseCache.get(cacheKey);
  if (cached) {
    return NextResponse.json({ response: cached, cached: true });
  }

  const options = {
    npc,
    scenarioTitle,
    scenarioContext,
    currentLevel,
    totalLevels,
    pressureActive,
    conversationHistory,
    userMessage,
  };

  try {
    const { generateNPCResponse } = await import("@/lib/ai/gemini");
    const response = await generateNPCResponse(options);
    npcResponseCache.set(cacheKey, response);
    return NextResponse.json({ response, cached: false });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[npc/respond] Gemini error:", errMsg);
    return NextResponse.json({ error: `Gemini API hatası: ${errMsg}` }, { status: 500 });
  }
}

export const dynamic = "force-dynamic";
export const maxDuration = 30;
import { NextRequest, NextResponse } from "next/server";
import { allNPCs, type NPC } from "@/lib/npcs";
import { aiErrorReason } from "@/lib/ai/generate";

interface NPCRespondRequest {
  npcId: string;
  npcSystemPrompt?: string;
  npcName?: string;
  npcRole?: string;
  npcPersonality?: string;
  npcTone?: string;
  npcPhrases?: string[];
  scenarioId: string;
  scenarioTitle: string;
  scenarioContext: string;
  currentLevel: number;
  totalLevels: number;
  level?: "stajyer" | "mid" | "senior";
  pressureActive: boolean;
  knowledge?: string;
  virtualTime?: string;
  deadline?: string;
  conversationHistory: Array<{ role: "user" | "npc"; content: string }>;
  userMessage: string;
}

export async function POST(req: NextRequest) {
  let body: NPCRespondRequest;
  try {
    body = (await req.json()) as NPCRespondRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { npcId, userMessage } = body;
  if (!npcId || !userMessage) {
    return NextResponse.json({ error: "npcId and userMessage are required" }, { status: 400 });
  }

  const base = allNPCs[npcId];
  const name = body.npcName || base?.name || npcId;
  const role = body.npcRole || base?.role || "Ekip Üyesi";
  const npc: NPC = {
    id: (base?.id ?? npcId) as NPC["id"],
    name,
    role,
    avatar: base?.avatar ?? "",
    personality: body.npcPersonality || base?.personality || "",
    tone: body.npcTone || base?.tone || "",
    typical_phrases: body.npcPhrases?.length ? body.npcPhrases : (base?.typical_phrases ?? []),
    system_prompt:
      body.npcSystemPrompt ||
      base?.system_prompt ||
      `Sen ${name} adlı ${role} rolünde bir çalışansın. Türkçe konuş.`,
  };

  try {
    const { generateNPCResponse } = await import("@/lib/ai/gemini");
    const response = await generateNPCResponse({
      npc,
      scenarioTitle: body.scenarioTitle,
      scenarioContext: body.scenarioContext,
      currentLevel: body.currentLevel,
      totalLevels: body.totalLevels,
      level: body.level,
      pressureActive: body.pressureActive,
      knowledge: body.knowledge?.slice(0, 6000),
      virtualTime: body.virtualTime,
      deadline: body.deadline,
      conversationHistory: body.conversationHistory ?? [],
      userMessage,
    });
    return NextResponse.json({ response });
  } catch (err) {
    const reason = aiErrorReason(err);
    console.error("[npc/respond] AI hatası:", reason, err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "AI unavailable", aiUnavailable: reason }, { status: 503 });
  }
}

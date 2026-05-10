export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { generateNPCResponseStream } from "@/lib/ai/gemini";
import { npcResponseCache, buildNPCCacheKey, getMockNPCResponse } from "@/lib/ai/cache";
import { allNPCs } from "@/lib/npcs";

interface NPCRespondRequest {
  npcId: string;
  npcSystemPrompt?: string;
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
    scenarioId,
    scenarioTitle,
    scenarioContext,
    currentLevel,
    totalLevels,
    pressureActive,
    conversationHistory,
    userMessage,
    stream = true,
  } = body;

  if (!npcId || !userMessage) {
    return NextResponse.json({ error: "npcId and userMessage are required" }, { status: 400 });
  }

  const npc =
    allNPCs[npcId] ??
    (npcSystemPrompt
      ? {
          id: npcId,
          name: npcId,
          role: "",
          avatar: "",
          personality: "",
          tone: "",
          typical_phrases: [] as string[],
          system_prompt: npcSystemPrompt,
        }
      : null);
  if (!npc) {
    return NextResponse.json({ error: `Unknown NPC: ${npcId}` }, { status: 400 });
  }

  // Dev mode: return mock if no API key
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

  if (!stream) {
    const { generateNPCResponse } = await import("@/lib/ai/gemini");
    const response = await generateNPCResponse(options);
    npcResponseCache.set(cacheKey, response);
    return NextResponse.json({ response, cached: false });
  }

  // Streaming response
  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      let fullText = "";
      try {
        for await (const chunk of generateNPCResponseStream(options)) {
          fullText += chunk;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`));
        }
        npcResponseCache.set(cacheKey, fullText);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      } catch (err) {
        console.error(
          "[npc/respond] Gemini stream error:",
          err instanceof Error ? err.message : err
        );
        // Fall back to mock instead of sending an error to the client
        const mock = getMockNPCResponse(npcId);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk: mock })}\n\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

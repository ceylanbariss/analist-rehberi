import Anthropic from "@anthropic-ai/sdk";
import { buildEvaluationPrompt, type EvaluationPromptContext } from "./prompts";
import type { NPCResponseOptions } from "./gemini";
import type { EvaluationResult } from "./evaluator";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "" });

function buildClaudeMessages(options: NPCResponseOptions): {
  system: string;
  messages: Anthropic.MessageParam[];
} {
  const {
    npc,
    scenarioTitle,
    scenarioContext,
    currentLevel,
    totalLevels,
    pressureActive,
    conversationHistory,
    userMessage,
  } = options;

  const pressureNote = pressureActive
    ? "\n⚠️ Proje baskı altında — daha aceleci ve gergin bir ton kullan ama profesyonelliği koru."
    : "";

  const system = `${npc.system_prompt || `Sen ${npc.name} adlı ${npc.role} rolünde bir çalışansın.`}

SENARYO: ${scenarioTitle}
Bağlam: ${scenarioContext}
Aşama: ${currentLevel}/${totalLevels}${pressureNote}

Talimatlar:
- Yanıtın 2-4 cümle olsun
- Karakterine ve rolüne uygun ton, dil ve davranış sergile
- Direkt konuşma formatında yaz — tırnak işareti, "X dedi ki" gibi kalıplar kullanma
- Kullanıcının yazdıklarına gerçekten yanıt ver; genel, belirsiz cevaplar verme
- Türkçe konuş`;

  // conversationHistory includes current userMessage as last item.
  // Build properly alternating Claude messages from prior history only.
  const priorHistory = conversationHistory.slice(0, -1);
  const messages: Anthropic.MessageParam[] = [];

  for (const msg of priorHistory) {
    // Claude requires messages to start with "user".
    // If first item is NPC's opening, inject a seed user turn first.
    if (messages.length === 0 && msg.role === "npc") {
      messages.push({ role: "user", content: "(Konuşma başlıyor)" });
      messages.push({ role: "assistant", content: msg.content });
    } else {
      messages.push({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content,
      });
    }
  }

  messages.push({ role: "user", content: userMessage });

  return { system, messages };
}

export async function* generateNPCResponseStream(
  options: NPCResponseOptions
): AsyncGenerator<string> {
  const { system, messages } = buildClaudeMessages(options);

  const stream = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 512,
    system,
    messages,
    stream: true,
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
}

export async function generateNPCResponse(options: NPCResponseOptions): Promise<string> {
  const { system, messages } = buildClaudeMessages(options);

  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 512,
    system,
    messages,
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}

export async function evaluateDeliverable(ctx: EvaluationPromptContext): Promise<EvaluationResult> {
  const prompt = buildEvaluationPrompt(ctx);

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = response.content[0].type === "text" ? response.content[0].text.trim() : "";
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Could not extract JSON from Claude response");

  return validateEvaluationResult(JSON.parse(jsonMatch[0]));
}

function validateEvaluationResult(data: unknown): EvaluationResult {
  const d = data as Record<string, unknown>;
  const clamp = (v: unknown) => Math.min(10, Math.max(0, Number(v) || 0));

  return {
    analitik: clamp(d.analitik),
    analitik_aciklama: String(d.analitik_aciklama || ""),
    paydas: clamp(d.paydas),
    paydas_aciklama: String(d.paydas_aciklama || ""),
    oncelik: clamp(d.oncelik),
    oncelik_aciklama: String(d.oncelik_aciklama || ""),
    iletisim: clamp(d.iletisim),
    iletisim_aciklama: String(d.iletisim_aciklama || ""),
    ...(d.aksiyon_dogrulugu !== undefined && {
      aksiyon_dogrulugu: clamp(d.aksiyon_dogrulugu),
      aksiyon_dogrulugu_aciklama: String(d.aksiyon_dogrulugu_aciklama || ""),
    }),
    ...(d.aksiyon_disiplini !== undefined && {
      aksiyon_disiplini: clamp(d.aksiyon_disiplini),
      aksiyon_disiplini_aciklama: String(d.aksiyon_disiplini_aciklama || ""),
    }),
    genel_yorum: String(d.genel_yorum || ""),
    guclu_yonler: Array.isArray(d.guclu_yonler) ? d.guclu_yonler.map(String) : [],
    gelistirilecek_yonler: Array.isArray(d.gelistirilecek_yonler)
      ? d.gelistirilecek_yonler.map(String)
      : [],
  };
}

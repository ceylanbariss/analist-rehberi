import Anthropic from "@anthropic-ai/sdk";
import { buildEvaluationPrompt, type EvaluationPromptContext } from "./prompts";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

export interface EvaluationResult {
  analitik: number;
  analitik_aciklama: string;
  paydas: number;
  paydas_aciklama: string;
  oncelik: number;
  oncelik_aciklama: string;
  iletisim: number;
  iletisim_aciklama: string;
  genel_yorum: string;
  guclu_yonler: string[];
  gelistirilecek_yonler: string[];
}

export async function evaluateDeliverable(ctx: EvaluationPromptContext): Promise<EvaluationResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const prompt = buildEvaluationPrompt(ctx);

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  const raw = textBlock.text.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not extract JSON from Claude response");
  }

  const parsed = JSON.parse(jsonMatch[0]) as EvaluationResult;
  return validateEvaluationResult(parsed);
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
    genel_yorum: String(d.genel_yorum || ""),
    guclu_yonler: Array.isArray(d.guclu_yonler) ? d.guclu_yonler.map(String) : [],
    gelistirilecek_yonler: Array.isArray(d.gelistirilecek_yonler)
      ? d.gelistirilecek_yonler.map(String)
      : [],
  };
}

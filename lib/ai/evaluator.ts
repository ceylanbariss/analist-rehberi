import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { buildEvaluationPrompt, type EvaluationPromptContext } from "./prompts";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
];

export interface EvaluationResult {
  analitik: number;
  analitik_aciklama: string;
  paydas: number;
  paydas_aciklama: string;
  oncelik: number;
  oncelik_aciklama: string;
  iletisim: number;
  iletisim_aciklama: string;
  aksiyon_dogrulugu?: number;
  aksiyon_dogrulugu_aciklama?: string;
  aksiyon_disiplini?: number;
  aksiyon_disiplini_aciklama?: string;
  genel_yorum: string;
  guclu_yonler: string[];
  gelistirilecek_yonler: string[];
}

export async function evaluateDeliverable(ctx: EvaluationPromptContext): Promise<EvaluationResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    safetySettings,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 1024,
      responseMimeType: "application/json",
    },
  });

  const prompt = buildEvaluationPrompt(ctx);
  const result = await model.generateContent(prompt);
  const raw = result.response.text().trim();

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not extract JSON from Gemini response");
  }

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

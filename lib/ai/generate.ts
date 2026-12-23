// Tüm Gemini metin üretimleri buradan geçer: model seçimi, hata sınıflandırma.
import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from "@google/generative-ai";

export type AIFailureReason = "config" | "billing" | "quota" | "model" | "other";

export class AIUnavailableError extends Error {
  reason: AIFailureReason;
  constructor(reason: AIFailureReason, message: string) {
    super(message);
    this.reason = reason;
  }
}

const safetySettings = [
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({ category, threshold: HarmBlockThreshold.BLOCK_NONE }));

/** Ortam değişkeniyle değiştirilebilir; model kapanırsa sıradaki denenir. */
function modelChain(): string[] {
  const primary = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  return Array.from(new Set([primary, "gemini-3.5-flash", "gemini-flash-latest"]));
}

export function classifyAIError(err: unknown): AIFailureReason {
  const msg = err instanceof Error ? err.message : String(err);
  if (/402|Payment Required|credits are depleted|billing/i.test(msg)) return "billing";
  if (/429|quota|rate limit|RESOURCE_EXHAUSTED/i.test(msg)) return "quota";
  if (/404|not found|no longer available|is not supported/i.test(msg)) return "model";
  return "other";
}

export async function generateText(
  prompt: string,
  opts: { temperature?: number; maxOutputTokens?: number; json?: boolean; topP?: number } = {}
): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AIUnavailableError("config", "GEMINI_API_KEY tanımlı değil");
  const genAI = new GoogleGenerativeAI(key);
  let lastErr: unknown = null;
  for (const name of modelChain()) {
    try {
      const model = genAI.getGenerativeModel({
        model: name,
        safetySettings,
        generationConfig: {
          temperature: opts.temperature ?? 0.7,
          maxOutputTokens: opts.maxOutputTokens ?? 2048,
          topP: opts.topP,
          ...(opts.json ? { responseMimeType: "application/json" } : {}),
        },
      });
      const res = await model.generateContent(prompt);
      const text = res.response.text().trim();
      if (!text) throw new Error("Boş yanıt");
      return text;
    } catch (err) {
      lastErr = err;
      // Sadece model bulunamadıysa sıradaki modele geç; kredi/kota hatası tüm modelleri etkiler
      if (classifyAIError(err) !== "model") break;
    }
  }
  const reason = classifyAIError(lastErr);
  throw new AIUnavailableError(
    reason,
    lastErr instanceof Error ? lastErr.message : String(lastErr)
  );
}

export function aiErrorReason(err: unknown): AIFailureReason {
  return err instanceof AIUnavailableError ? err.reason : classifyAIError(err);
}

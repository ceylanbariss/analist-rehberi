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

/**
 * Kota her model için ayrı sayılır. Ücretsiz katmanda Flash Lite günde 500, Flash günde 20
 * istek verir: sohbet Lite ile başlar, puanlama önce güçlü modeli dener.
 */
const CHAINS = {
  chat: ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.6-flash"],
  quality: [
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.1-flash-lite",
  ],
};

/** Bir model takılırsa beklemeden sıradakine geçilir; toplam süre rotaların sınırını aşmaz. */
const TIMEOUT_MS = { chat: 9_000, quality: 14_000 };
const BUDGET_MS = { chat: 25_000, quality: 52_000 };

/** GEMINI_MODEL tanımlıysa ilk o denenir. */
function modelChain(tier: keyof typeof CHAINS): string[] {
  const primary = process.env.GEMINI_MODEL?.trim();
  return Array.from(new Set([...(primary ? [primary] : []), ...CHAINS[tier]]));
}

export function classifyAIError(err: unknown): AIFailureReason {
  const msg = err instanceof Error ? err.message : String(err);
  if (/402|Payment Required|credits are depleted|billing/i.test(msg)) return "billing";
  if (/API key not valid|API_KEY_INVALID|PERMISSION_DENIED|\b403\b/i.test(msg)) return "config";
  if (/429|quota|rate limit|RESOURCE_EXHAUSTED/i.test(msg)) return "quota";
  if (/404|not found|no longer available|is not supported/i.test(msg)) return "model";
  return "other";
}

export async function generateText(
  prompt: string,
  opts: {
    temperature?: number;
    maxOutputTokens?: number;
    json?: boolean;
    topP?: number;
    tier?: keyof typeof CHAINS;
  } = {}
): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AIUnavailableError("config", "GEMINI_API_KEY tanımlı değil");
  const genAI = new GoogleGenerativeAI(key);
  const tier = opts.tier ?? "chat";
  const started = Date.now();
  let lastErr: unknown = null;
  for (const name of modelChain(tier)) {
    const left = BUDGET_MS[tier] - (Date.now() - started);
    if (left < 3_000) break;
    try {
      const generationConfig = {
        temperature: opts.temperature ?? 0.7,
        maxOutputTokens: opts.maxOutputTokens ?? 2048,
        topP: opts.topP,
        ...(opts.json ? { responseMimeType: "application/json" } : {}),
        // Uzun düşünme yanıtı geciktiriyor; bu işler için kısa düşünme yeterli
        ...(/^gemini-3/.test(name) ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
      };
      const model = genAI.getGenerativeModel(
        {
          model: name,
          safetySettings,
          generationConfig,
        },
        { timeout: Math.min(TIMEOUT_MS[tier], left) }
      );
      const res = await model.generateContent(prompt);
      const text = res.response.text().trim();
      if (!text) throw new Error("Boş yanıt");
      if (opts.json) JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] ?? "");
      console.info(`[ai] ${tier} ${name} ${Date.now() - started}ms`);
      return text;
    } catch (err) {
      lastErr = err;
      console.warn(
        `[ai] ${tier} ${name} olmadı:`,
        err instanceof Error ? err.message.slice(0, 160) : err
      );
      // Kredi bitmişse ya da anahtar geçersizse öteki modeller de yanıt vermez
      const reason = classifyAIError(err);
      if (reason === "billing" || reason === "config") break;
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

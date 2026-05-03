import type { NPC } from "@/lib/npcs";

export interface NPCPromptContext {
  npc: NPC;
  scenarioTitle: string;
  scenarioContext: string;
  currentLevel: number;
  totalLevels: number;
  pressureActive: boolean;
  conversationHistory: Array<{ role: "user" | "npc"; content: string }>;
  userMessage: string;
}

export interface EvaluationPromptContext {
  scenarioTitle: string;
  levelTitle: string;
  levelDescription: string;
  taskDescription: string;
  deliverable: string;
  expectedKeyPoints?: string[];
}

export function buildNPCPrompt(ctx: NPCPromptContext): string {
  const historyText = ctx.conversationHistory
    .map((m) => `${m.role === "user" ? "İş Analisti (Kullanıcı)" : ctx.npc.name}: ${m.content}`)
    .join("\n");

  const pressureNote = ctx.pressureActive
    ? "\n⚠️ Not: Proje baskı altında. Daha gergin ve aceleci ol, ama profesyonelliği koru."
    : "";

  return `${ctx.npc.system_prompt}

SENARYO: ${ctx.scenarioTitle}
Görev Bağlamı: ${ctx.scenarioContext}
Mevcut Aşama: ${ctx.currentLevel}/${ctx.totalLevels}${pressureNote}

KONUŞMA GEÇMİŞİ:
${historyText || "(Yeni konuşma başlıyor)"}

İş Analisti şimdi sana şunu söylüyor:
"${ctx.userMessage}"

${ctx.npc.name} olarak yanıt ver. Yanıtın 2-4 cümle olsun, karakterine uygun ton ve tarz kullan. Direkt konuşma formatında yaz (tırnak işareti yok, "X dedi ki" yok).`;
}

export function buildEvaluationPrompt(ctx: EvaluationPromptContext): string {
  const keyPointsSection = ctx.expectedKeyPoints?.length
    ? `\nBeklenen Anahtar Noktalar:\n${ctx.expectedKeyPoints.map((p) => `- ${p}`).join("\n")}`
    : "";

  return `Sen deneyimli bir iş analizi eğitmenisin. Aşağıdaki iş analizi çıktısını değerlendir.

SENARYO: ${ctx.scenarioTitle}
GÖREV SEVİYESİ: ${ctx.levelTitle}
GÖREV AÇIKLAMASI: ${ctx.levelDescription}
ÇIKTI TİPİ: ${ctx.taskDescription}${keyPointsSection}

ÖĞRENCİ ÇIKTISI:
${ctx.deliverable}

Çıktıyı şu 4 kritere göre 0-10 arası puanla ve JSON formatında döndür:

{
  "analitik": <sayı 0-10>,
  "analitik_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "paydas": <sayı 0-10>,
  "paydas_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "oncelik": <sayı 0-10>,
  "oncelik_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "iletisim": <sayı 0-10>,
  "iletisim_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "genel_yorum": "<genel değerlendirme, 2-3 cümle, yapıcı ve motive edici>",
  "guclu_yonler": ["<güçlü yön 1>", "<güçlü yön 2>"],
  "gelistirilecek_yonler": ["<geliştirilecek yön 1>", "<geliştirilecek yön 2>"]
}

Değerlendirme kriterleri:
- analitik: Problemi doğru anlama, veri/kanıt kullanımı, mantıksal çıkarım
- paydas: Paydaşları tanımlama, ihtiyaçları anlama, çatışmaları yönetme
- oncelik: Gereksinimleri önceliklendirme, kapsam yönetimi, trade-off kararları
- iletisim: Yazım netliği, yapı, teknik olmayan kişiler için anlaşılırlık

Sadece JSON döndür, başka açıklama ekleme.`;
}

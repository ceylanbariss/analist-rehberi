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

interface ActionLogEntry {
  type: string;
  mailId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

export interface EvaluationPromptContext {
  scenarioTitle: string;
  levelTitle: string;
  levelDescription: string;
  taskDescription: string;
  deliverable: string;
  expectedKeyPoints?: string[];
  actionLog?: ActionLogEntry[];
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

${ctx.npc.name} olarak yanıt ver. Yanıtın 2-4 tam ve eksiksiz cümle olsun; cümleleri yarım bırakma, her cümleyi noktalama işaretiyle bitir. Karakterine uygun ton ve tarz kullan. Direkt konuşma formatında yaz (tırnak işareti yok, "X dedi ki" yok).`;
}

export function buildEvaluationPrompt(ctx: EvaluationPromptContext): string {
  const keyPointsSection = ctx.expectedKeyPoints?.length
    ? `\nBeklenen Anahtar Noktalar:\n${ctx.expectedKeyPoints.map((p) => `- ${p}`).join("\n")}`
    : "";

  const actionLogSection = ctx.actionLog?.length
    ? `\nKULLANICI AKSİYON LOGU:\n${ctx.actionLog
        .map((e) => {
          if (e.type === "escalate") {
            const p = e.payload as Record<string, string>;
            return `- Eskale: "${p.target}" kişisine "${p.reason}" gerekçesiyle eskale edildi`;
          }
          if (e.type === "create_task") {
            const p = e.payload as Record<string, string>;
            return `- Görev Oluşturuldu: "${p.title}" — Atanan: ${p.assignee}${p.description ? ` — Açıklama: ${p.description}` : ""}`;
          }
          if (e.type === "ask_coach") return `- Coach'a soruldu`;
          return "";
        })
        .filter(Boolean)
        .join("\n")}`
    : "\nKULLANICI AKSİYON LOGU:\nSimülasyon sırasında hiç aksiyon alınmadı.";

  return `Sen deneyimli bir iş analizi eğitmenisin. Aşağıdaki iş analizi çıktısını ve kullanıcının simülasyon sırasında aldığı aksiyonları değerlendir.

SENARYO: ${ctx.scenarioTitle}
GÖREV SEVİYESİ: ${ctx.levelTitle}
GÖREV AÇIKLAMASI: ${ctx.levelDescription}
ÇIKTI TİPİ: ${ctx.taskDescription}${keyPointsSection}${actionLogSection}

ÖĞRENCİ ÇIKTISI:
${ctx.deliverable}

Çıktıyı şu 6 kritere göre 0-10 arası puanla ve JSON formatında döndür:

{
  "analitik": <sayı 0-10>,
  "analitik_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "paydas": <sayı 0-10>,
  "paydas_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "oncelik": <sayı 0-10>,
  "oncelik_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "iletisim": <sayı 0-10>,
  "iletisim_aciklama": "<bu kriterde neden bu puanı verdin, max 2 cümle>",
  "aksiyon_dogrulugu": <sayı 0-10>,
  "aksiyon_dogrulugu_aciklama": "<aksiyon loğuna göre doğru aksiyonlar alındı mı, max 2 cümle>",
  "aksiyon_disiplini": <sayı 0-10>,
  "aksiyon_disiplini_aciklama": "<aksiyonların kalitesi ve açıklayıcılığı, max 2 cümle>",
  "genel_yorum": "<genel değerlendirme, 2-3 cümle, yapıcı ve motive edici>",
  "guclu_yonler": ["<güçlü yön 1>", "<güçlü yön 2>"],
  "gelistirilecek_yonler": ["<geliştirilecek yön 1>", "<geliştirilecek yön 2>"]
}

Değerlendirme kriterleri:
- analitik: Problemi doğru anlama, veri/kanıt kullanımı, mantıksal çıkarım
- paydas: Paydaşları tanımlama, ihtiyaçları anlama, çatışmaları yönetme
- oncelik: Gereksinimleri önceliklendirme, kapsam yönetimi, trade-off kararları
- iletisim: Yazım netliği, yapı, teknik olmayan kişiler için anlaşılırlık
- aksiyon_dogrulugu (ağırlık 0.15): Aksiyon loguna göre bağlama uygun aksiyonlar alındı mı?
  * Hiç aksiyon alınmadıysa max 3 puan
  * Eskale gerekli durumda yapılmadıysa puan düşer
  * Bilgi istenmesi gereken belirsiz konularda eskale yapıldıysa puan düşer
- aksiyon_disiplini (ağırlık 0.10): Aksiyonların kalitesi
  * Eskale gerekçesi 50 karakterden kısaysa zayıf (max 5 puan)
  * Görev başlığı muğlaksa ("yardım", "iş", "görev" gibi tek kelimeyse) zayıf
  * Hiç aksiyon alınmadıysa 0-2 puan

Sadece JSON döndür, başka açıklama ekleme.`;
}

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
  virtualTime?: string;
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
  levelKey?: "stajyer" | "mid" | "senior";
  taskKind?: "multiple-choice" | "short-report" | "brd";
  taskTitle?: string;
  evaluationCriteria?: string[];
  pressure?: { subject: string; body: string; reply?: string; choice?: string };
  timeline?: string[];
}

const LEVEL_EXPECTATION: Record<string, string> = {
  stajyer:
    "Stajyer seviyesi: temel BA refleksleri yeterlidir; doğru soruyu doğru kişiye sorma, önceliklendirme farkındalığı. Puanlarken cömert ama dürüst ol.",
  mid: "Mid-level: veriye dayalı, yapılandırılmış ve test edilebilir gereksinimler; kapsam sınırı ve teknik kısıtların analize yansıması beklenir.",
  senior:
    "Senior: çatışan paydaşları dengeleme, MoSCoW/kapsam kararları, risk ve azaltma planı, yönetici özetinin teknik olmayan okuyucuya hitap etmesi beklenir. Yüzeysel bölümleri sert puanla.",
};

function describeAction(e: ActionLogEntry): string {
  const p = e.payload as Record<string, string>;
  const t = e.virtualTime ? `[${e.virtualTime}] ` : "";
  switch (e.type) {
    case "reply":
      return `${t}Yanıt (${p.to ?? "paydaş"}): "${String(p.text ?? "").slice(0, 160)}"`;
    case "escalate":
      return `${t}Eskale: "${p.target}" kişisine "${p.reason}" gerekçesiyle eskale edildi`;
    case "create_task":
      return `${t}Görev oluşturuldu: "${p.title}" — Atanan: ${p.assignee}${p.description ? ` — ${p.description}` : ""}`;
    case "ask_coach":
      return `${t}Coach'a soruldu`;
    case "meeting_accept":
      return `${t}Toplantı kabul edildi: ${p.topic ?? ""}`;
    case "meeting_decline":
      return `${t}Toplantı reddedildi: ${p.topic ?? ""}`;
    case "meeting_reschedule":
      return `${t}Toplantı ertelendi: ${p.topic ?? ""}`;
    case "pressure_choice":
      return `${t}Baskı anı seçimi: "${p.text ?? ""}"`;
    case "pressure_reply":
      return `${t}Baskı anı yanıtı: "${String(p.text ?? "").slice(0, 200)}"`;
    default:
      return "";
  }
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
    ? `\nKULLANICI AKSİYON LOGU (sanal saatle):\n${ctx.actionLog
        .map(describeAction)
        .filter(Boolean)
        .join("\n")}`
    : "\nKULLANICI AKSİYON LOGU:\nSimülasyon sırasında hiç aksiyon alınmadı.";

  const criteriaSection = ctx.evaluationCriteria?.length
    ? `\nSENARYOYA ÖZEL DEĞERLENDİRME KRİTERLERİ:\n${ctx.evaluationCriteria.map((c) => `- ${c}`).join("\n")}`
    : "";

  const pressureSection = ctx.pressure
    ? `\nGÜN İÇİNDEKİ BASKI ANI: "${ctx.pressure.subject}" — ${ctx.pressure.body}\nKullanıcının tepkisi: ${
        ctx.pressure.choice ? `Seçim: "${ctx.pressure.choice}". ` : ""
      }${ctx.pressure.reply ? `Yanıt: "${ctx.pressure.reply}"` : ctx.pressure.choice ? "" : "Yanıt vermedi."}\nBaskı anını çıktıda (kapsam/risk/iletişim) nasıl ele aldığını da puanlamaya yansıt.`
    : "";

  const timelineSection = ctx.timeline?.length
    ? `\nGÜNÜN AKIŞI:\n${ctx.timeline.map((t) => `- ${t}`).join("\n")}`
    : "";

  const levelSection = ctx.levelKey
    ? `\nSEVİYE BEKLENTİSİ: ${LEVEL_EXPECTATION[ctx.levelKey]}`
    : "";
  const kindSection = ctx.taskKind
    ? `\nÇIKTI TÜRÜ: ${ctx.taskKind === "brd" ? "Bölümlü BRD (her bölümü ayrı değerlendir, boş/zayıf bölümler puanı düşürür)" : ctx.taskKind === "short-report" ? "Kısa rapor" : "Çoktan seçmeli kararlar"}${ctx.taskTitle ? ` — ${ctx.taskTitle}` : ""}`
    : "";

  return `Sen deneyimli bir iş analizi eğitmenisin. Aşağıdaki iş analizi çıktısını ve kullanıcının simülasyon sırasında aldığı aksiyonları değerlendir.

SENARYO: ${ctx.scenarioTitle}
GÖREV SEVİYESİ: ${ctx.levelTitle}
GÖREV AÇIKLAMASI: ${ctx.levelDescription}
GÖREV BAĞLAMI: ${ctx.taskDescription}${levelSection}${kindSection}${keyPointsSection}${criteriaSection}${pressureSection}${timelineSection}${actionLogSection}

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

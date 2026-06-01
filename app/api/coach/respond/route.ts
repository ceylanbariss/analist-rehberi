export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";

type LevelKey = "stajyer" | "mid" | "senior";

const LEVEL_STYLE: Record<LevelKey, string> = {
  stajyer:
    "Stajyer seviyesi: net ve açıklayıcı yönlendir. Ne yapması gerektiğini söyle ama cevabı verme.",
  mid: "Mid-level: sadece bir ipucu ver, fazlasını değil. Soru sormayı teşvik et.",
  senior:
    "Senior: sadece soru sorarak düşündür. Hiçbir şeyi doğrudan söyleme, analitik düşünceyi tetikle.",
};

interface ActionEntry {
  type: string;
  mailId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

interface CoachRequest {
  scenarioId: string;
  brief: string;
  objective: string;
  level: LevelKey;
  openMailName?: string;
  openMailSubject?: string;
  openMailBody?: string;
  userReply: string;
  actionLog: ActionEntry[];
  elapsed: number;
  userQuestion?: string;
  isProactive: boolean;
}

function buildContext(body: CoachRequest): string {
  const lines: string[] = [];

  if (body.openMailName) {
    lines.push(`Şu an açık mail: ${body.openMailName} — "${body.openMailSubject ?? ""}"`);
    if (body.openMailBody) {
      const preview = body.openMailBody.slice(0, 200);
      lines.push(`Mail içeriği (özet): ${preview}${body.openMailBody.length > 200 ? "…" : ""}`);
    }
  } else {
    lines.push("Şu an açık mail yok.");
  }

  const mm = Math.floor(body.elapsed / 60);
  const ss = body.elapsed % 60;
  lines.push(`Geçen süre: ${mm}dk ${ss}sn`);

  if (body.userReply.trim()) {
    const preview = body.userReply.slice(0, 300);
    lines.push(
      `Analiz taslağı (${body.userReply.length} karakter): "${preview}${body.userReply.length > 300 ? "…" : ""}"`
    );
  } else {
    lines.push("Analiz taslağı: henüz hiçbir şey yazılmamış.");
  }

  const recentActions = body.actionLog.slice(-5);
  if (recentActions.length > 0) {
    const actionSummary = recentActions
      .map((a) => {
        if (a.type === "escalate") return `eskale(${a.mailId})`;
        if (a.type === "create_task") return `görev-oluştur(${String(a.payload.title ?? "")})`;
        if (a.type === "ask_coach") return "coach-sordu";
        return a.type;
      })
      .join(", ");
    lines.push(`Son aksiyonlar: ${actionSummary}`);
  } else {
    lines.push("Henüz hiçbir aksiyon alınmadı.");
  }

  return lines.join("\n");
}

export async function POST(req: NextRequest) {
  let body: CoachRequest;
  try {
    body = (await req.json()) as CoachRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { brief, objective, level, userQuestion, isProactive } = body;

  if (!process.env.GEMINI_API_KEY) {
    const fallback = isProactive
      ? "Takıldın mı? Gelen kutundaki mailleri inceleyerek başlayabilirsin."
      : "Durumu değerlendir ve öncelikli aksiyonu belirle.";
    return NextResponse.json({ response: fallback, mock: true });
  }

  const context = buildContext(body);
  const levelStyle = LEVEL_STYLE[level] ?? LEVEL_STYLE.mid;

  const prompt = `Sen sessiz bir iş analisti mentörüsün. Öğrenciye DOĞRUDAN CEVAP VERME, sadece yönlendir.
Senaryo: ${brief || "Bir şirketin iş analisti olarak görev yapıyorsun."}
Hedef: ${objective || "Paydaşların beklentilerini karşıla."}
Seviye: ${level}

Mevcut durum:
${context}
${userQuestion ? `\nKullanıcının sorusu: ${userQuestion}` : isProactive ? "\n(Bu proaktif bir öneridir — kullanıcı bir süredir hareketsiz.)" : ""}

${levelStyle}
Kısa (1-2 cümle), Türkçe, senaryoya özgün yanıt ver. Genel tavsiye verme.`;

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent(prompt);
    const response = result.response.text().trim();

    return NextResponse.json({ response, isProactive });
  } catch (err) {
    console.error("[coach/respond] Gemini hatası:", err instanceof Error ? err.message : err);
    const fallback = isProactive
      ? "Takıldın mı? Gelen kutundaki öncelikli maili açıp durumu değerlendirerek başlayabilirsin."
      : "Durumu analiz et ve bir sonraki adımını belirle.";
    return NextResponse.json({ response: fallback, isProactive, fallback: true });
  }
}

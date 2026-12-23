export const dynamic = "force-dynamic";
export const maxDuration = 30;
import { NextRequest, NextResponse } from "next/server";
import { aiErrorReason, generateText } from "@/lib/ai/generate";

type LevelKey = "stajyer" | "mid" | "senior";

const LEVEL_STYLE: Record<LevelKey, string> = {
  stajyer:
    "Stajyer: somut ve açıklayıcı ol. Bir sonraki adımı açıkça söyle (kime, ne yazmalı/sormalı) ve kısaca nedenini açıkla. Ama teslim edilecek cevabı onun yerine yazma.",
  mid: "Mid-level: tek ve somut bir yönlendirme ver (neye bakmalı, kime ne sormalı). Fazlasını verme, gerekirse bir soru ile bitir.",
  senior:
    "Senior: cevabı söyleme. Durumdaki kritik noktaya işaret eden 1-2 keskin soru sor ve neyi gözden kaçırıyor olabileceğini ima et.",
};

interface CoachRequest {
  scenarioId: string;
  brief: string;
  objective: string;
  level: LevelKey;
  openMailName?: string;
  openMailSubject?: string;
  openMailBody?: string;
  userReply: string;
  /** İstemcinin hazırladığı ayrıntılı durum özeti */
  state?: string;
  userQuestion?: string;
  isProactive: boolean;
}

export async function POST(req: NextRequest) {
  let body: CoachRequest;
  try {
    body = (await req.json()) as CoachRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const level: LevelKey = body.level in LEVEL_STYLE ? body.level : "mid";

  const prompt = `Sen deneyimli bir iş analizi mentorusun. Bir iş analisti simülasyonunda kullanıcıya koçluk yapıyorsun.

SENARYO: ${body.brief || "-"}
HEDEF: ${body.objective || "-"}

ANLIK DURUM:
${body.state?.slice(0, 5000) || "(durum bilgisi yok)"}
${body.openMailName ? `\nKullanıcının şu an açık mesajı: ${body.openMailName} — "${body.openMailSubject ?? ""}"\n${(body.openMailBody ?? "").slice(0, 600)}` : ""}
${body.userReply?.trim() ? `\nTeslim taslağından kesit:\n${body.userReply.slice(0, 1200)}` : "\nTeslim taslağı henüz boş."}

${body.userQuestion ? `KULLANICININ SORUSU: ${body.userQuestion}` : body.isProactive ? "Kullanıcı bir süredir hiçbir şey yapmadı; onu harekete geçirecek kısa bir öneri ver." : ""}

YANIT KURALLARI:
- ${LEVEL_STYLE[level]}
- Yukarıdaki ANLIK DURUM'a dayan: kişi adlarını, mesaj konularını, eksik/yanıtsız kalan işleri adıyla an. Genel tavsiye ("durumu analiz et" gibi) YASAK.
- Kullanıcı bir belgeyi/raporu göremediğini söylüyorsa: belge listesinde yoksa bunu açıkça söyle ve gönderen kişiden tam olarak hangi bilgileri istemesi gerektiğini (dönem, metrikler, kırılımlar) öner.
- 2-4 cümle, Türkçe, samimi ama profesyonel. Madde işareti kullanma.`;

  try {
    const response = await generateText(prompt, { temperature: 0.6, maxOutputTokens: 1500 });
    return NextResponse.json({ response, isProactive: body.isProactive });
  } catch (err) {
    const reason = aiErrorReason(err);
    console.error("[coach/respond] AI hatası:", reason, err instanceof Error ? err.message : err);
    return NextResponse.json({
      fallback: true,
      aiUnavailable: reason,
      isProactive: body.isProactive,
    });
  }
}

export const dynamic = "force-dynamic";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { generateText } from "@/lib/ai/generate";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { scenarioTitle, npcs, deliverable } = await req.json();

  const npcList =
    npcs?.map((n: { name: string; role: string }) => `${n.name} (${n.role})`).join(", ") ?? "";

  const prompt = `Sen bir iş analisti eğitim platformu için Claude AI değerlendirme prompt'u yazıyorsun.

Senaryo: "${scenarioTitle}"
NPC'ler: ${npcList}
Beklenen çıktı tipi: ${deliverable?.type ?? "long_text"}
Çıktı başlığı: ${deliverable?.title ?? ""}

Bu senaryo için Claude'a gönderilecek bir değerlendirme system prompt'u yaz.
Prompt şunları içermeli:
- Claude'un rolü (kıdemli iş analisti eğitmen)
- Değerlendirilecek beceriler
- Puanlama talimatları (1-10 arası)
- Senaryo bağlamına özel kriterler

Sadece prompt metnini döndür, başka hiçbir şey yazma.`;

  let promptText: string;
  try {
    promptText = await generateText(prompt, { maxOutputTokens: 4096 });
  } catch (err) {
    console.error("[admin/generate-evaluation-prompt]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Yapay zekâya şu an ulaşılamıyor" }, { status: 503 });
  }

  return NextResponse.json({ prompt: promptText });
}

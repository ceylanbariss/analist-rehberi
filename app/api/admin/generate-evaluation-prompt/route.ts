export const dynamic = "force-dynamic";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { scenarioTitle, npcs, deliverable } = await req.json();

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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

  const result = await model.generateContent(prompt);
  const promptText = result.response.text().trim();

  return NextResponse.json({ prompt: promptText });
}

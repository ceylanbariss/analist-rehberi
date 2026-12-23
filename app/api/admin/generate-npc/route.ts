export const dynamic = "force-dynamic";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { generateText } from "@/lib/ai/generate";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { description } = await req.json();
  if (!description?.trim()) {
    return NextResponse.json({ error: "description gerekli" }, { status: 400 });
  }

  const prompt = `Sen bir iş analisti simülasyon platformu için NPC karakteri oluşturuyorsun.

Kullanıcının tarifi: "${description}"

Bu tarife göre bir NPC karakteri oluştur ve SADECE aşağıdaki JSON formatında yanıt ver:

{
  "name": "Tam isim (Türkçe)",
  "role": "Unvan / Pozisyon",
  "personality": "1-2 cümle kişilik özeti",
  "tone": "İletişim tonu (örn: resmi ve aceleci, samimi ama baskıcı)",
  "typicalPhrases": ["replik 1", "replik 2", "replik 3"],
  "systemPrompt": "Bu karakteri canlandıran 5-7 cümlelik Gemini system prompt'u. Karakter özellikleri, iletişim tarzı ve senaryodaki rolü açıklanmalı."
}

Sadece JSON döndür, başka hiçbir şey yazma.`;

  let text: string;
  try {
    text = await generateText(prompt, { maxOutputTokens: 4096, json: true });
  } catch (err) {
    console.error("[admin/generate-npc]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Yapay zekâya şu an ulaşılamıyor" }, { status: 503 });
  }

  try {
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const npc = JSON.parse(cleaned);
    return NextResponse.json(npc);
  } catch {
    return NextResponse.json({ error: "AI yanıtı ayrıştırılamadı", raw: text }, { status: 500 });
  }
}

export const dynamic = "force-dynamic";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { description } = await req.json();
  if (!description?.trim()) {
    return NextResponse.json({ error: "description gerekli" }, { status: 400 });
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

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

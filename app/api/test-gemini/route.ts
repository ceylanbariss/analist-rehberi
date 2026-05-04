import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const dynamic = "force-dynamic";

export async function GET() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "GEMINI_API_KEY env var is not set", keyPresent: false });
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent("Merhaba de.");
    const text = result.response.text();
    return NextResponse.json({
      success: true,
      response: text,
      keyPrefix: key.slice(0, 12) + "...",
    });
  } catch (err) {
    return NextResponse.json({
      error: err instanceof Error ? err.message : String(err),
      keyPresent: true,
      keyPrefix: key.slice(0, 12) + "...",
    });
  }
}

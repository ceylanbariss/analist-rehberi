export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getGuideCache, setGuideCache } from "@/lib/scenarios/firestore";
import type { GuideStep } from "@/lib/scenarios/firestore";

type LevelKey = "stajyer" | "mid" | "senior";

const LEVEL_RULES: Record<LevelKey, string> = {
  stajyer:
    "7-9 adım yaz. Her adımı detaylı açıkla: ne yapması gerektiğini VE neden önemli olduğunu anlat. İş analizi terimlerini (paydaş, gereksinim, önceliklendirme, vb.) sade Türkçeyle açıkla.",
  mid: "4-5 adım yaz. Özet tut, sadece kritik karar noktalarını vurgula. Detaylı açıklama yapma.",
  senior:
    "2-3 adım yaz. Minimal: sadece 'arayüz hazır, süre işliyor' bilgisi ve 1 stratejik ipucu. Gerisi sana kalmış.",
};

const FALLBACK_STEPS: GuideStep[] = [
  {
    target: "#guide-timer",
    title: "Süren Başladı",
    description: "Saat işliyor. Zamanını akıllıca yönet, öncelikli işlere odaklan.",
  },
  {
    target: "#guide-inbox",
    title: "Gelen Kutusu",
    description: "Paydaşlardan gelen mailleri burada bulacaksın. Önce okunmamışları incele.",
  },
  {
    target: "#guide-task",
    title: "Görev Paneli",
    description: "Bugünkü hedefin ve teslim etmen gereken analiz burada tanımlanmış.",
  },
  {
    target: "#guide-coach",
    title: "Koçun Burada",
    description: "Takıldığında veya strateji danışmak istediğinde koçundan destek alabilirsin.",
  },
];

interface GenerateRequest {
  scenarioId: string;
  levelId: string;
  brief: string;
  objective: string;
  level: LevelKey;
}

export async function POST(req: NextRequest) {
  let body: GenerateRequest;
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { scenarioId, levelId, brief, objective, level } = body;

  if (!scenarioId || !levelId || !level) {
    return NextResponse.json({ error: "scenarioId, levelId ve level zorunludur" }, { status: 400 });
  }

  // Firestore cache kontrolü
  const cached = await getGuideCache(scenarioId, levelId);
  if (cached) {
    return NextResponse.json({ steps: cached.steps, cached: true });
  }

  // Gemini API yoksa fallback
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ steps: FALLBACK_STEPS, cached: false, fallback: true });
  }

  const levelRule = LEVEL_RULES[level] ?? LEVEL_RULES.mid;

  const prompt = `Sen bir iş analisti eğitmenisin. Aşağıdaki senaryo için yeni bir analiste arayüz turu hazırla.
Senaryo: ${brief || "Bir şirketin iş analisti olarak görev yapıyorsun."}
Hedef: ${objective || "Paydaşların beklentilerini karşılayan analiz çalışması yap."}
Seviye: ${level}
Kullanıcı şu arayüz elementlerini görüyor: timer (#guide-timer), mail listesi (#guide-inbox), mail içeriği (#guide-mail-content), cevap kutusu (#guide-reply), aksiyon butonları (#guide-actions), görev paneli (#guide-task), coach (#guide-coach).
Her adımda: hangi elemente odaklanılacağı (sadece bu id'lerden birini kullan: #guide-timer, #guide-inbox, #guide-mail-content, #guide-reply, #guide-actions, #guide-task, #guide-coach) + bu senaryoda o adımda ne yapması/düşünmesi gerektiği. Açıklamayı senaryoya özel, birinci şahıs hitabetle yaz ("Selin'in mailini gör", "Önce aciliyeti değerlendir" gibi).
Seviyeye göre detay kuralı: ${levelRule}
SADECE JSON döndür, başka hiçbir metin ekleme:
{ "steps": [{ "target": "#guide-xxx", "title": "...", "description": "..." }] }`;

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();

    // Markdown code fence'leri temizle
    const jsonText = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/i, "")
      .trim();

    const parsed = JSON.parse(jsonText) as { steps: GuideStep[] };

    if (!Array.isArray(parsed.steps) || parsed.steps.length === 0) {
      throw new Error("Geçersiz steps formatı");
    }

    // Geçerli target id'leri filtrele
    const validTargets = new Set([
      "#guide-timer",
      "#guide-inbox",
      "#guide-mail-content",
      "#guide-reply",
      "#guide-actions",
      "#guide-task",
      "#guide-coach",
    ]);
    const steps = parsed.steps.filter((s) => validTargets.has(s.target));

    if (steps.length === 0) throw new Error("Hiçbir geçerli adım üretilemedi");

    // Firestore'a cache'le
    try {
      await setGuideCache(scenarioId, levelId, steps);
    } catch (cacheErr) {
      console.warn("[guide/generate] Cache yazma hatası:", cacheErr);
    }

    return NextResponse.json({ steps, cached: false });
  } catch (err) {
    console.error("[guide/generate] Gemini hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ steps: FALLBACK_STEPS, cached: false, fallback: true });
  }
}

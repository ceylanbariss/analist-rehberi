export const dynamic = "force-dynamic";
export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin-sdk";
import { aiErrorReason, generateText } from "@/lib/ai/generate";

// İçeriği tanımlanmamış "belge paylaşıldı" olayları için senaryoya uygun belge üretir.
// Sonuç scenarios/{id}/generatedDocs/{eventId} altında saklanır; herkes aynı belgeyi görür.

interface DocRequest {
  scenarioSlug: string;
  eventId: string;
  subject: string;
  body: string;
  senderName?: string;
  senderRole?: string;
  company?: string;
  sector?: string;
  brief?: string;
}

interface GeneratedDoc {
  title: string;
  content: string;
  generatedAt: number;
}

async function scenarioRef(slug: string) {
  const snap = await adminDb.collection("scenarios").where("slug", "==", slug).limit(1).get();
  return snap.empty ? null : snap.docs[0].ref;
}

export async function POST(req: NextRequest) {
  let b: DocRequest;
  try {
    b = (await req.json()) as DocRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!b.scenarioSlug || !b.eventId || !/^[\w-]{1,80}$/.test(b.eventId)) {
    return NextResponse.json({ error: "scenarioSlug ve eventId zorunlu" }, { status: 400 });
  }

  let ref: FirebaseFirestore.DocumentReference | null = null;
  try {
    const sref = await scenarioRef(b.scenarioSlug);
    if (!sref) return NextResponse.json({ error: "Senaryo bulunamadı" }, { status: 404 });
    ref = sref.collection("generatedDocs").doc(b.eventId);
    const cached = await ref.get();
    if (cached.exists)
      return NextResponse.json({ doc: cached.data() as GeneratedDoc, cached: true });
  } catch (err) {
    console.warn("[document/generate] cache okunamadı:", err instanceof Error ? err.message : err);
  }

  const prompt = `Bir iş analisti eğitim simülasyonu için gerçekçi bir iş belgesi yaz.

Şirket: ${b.company || "-"} (${b.sector || "-"})
Senaryo: ${(b.brief || "").slice(0, 1500)}
Belgeyi paylaşan: ${b.senderName || "-"} (${b.senderRole || "-"})
Paylaşım mesajı — konu: "${b.subject}" — metin: "${b.body}"

İSTENEN: Mesajda bahsedilen belgenin KENDİSİNİ yaz (ör. performans raporu ise raporun tamamı).
- Türkçe, kurumsal rapor üslubu. 300-550 kelime.
- Bölümler: kısa özet; tablo halinde temel metrikler (dönem, hedef, gerçekleşen, fark); kırılımlar (ör. bölge/depo/ekip bazlı); öne çıkan sorunlar; yazarın notu.
- Tutarlı ve birbirini doğrulayan, makul rakamlar kullan. Senaryodaki çatışmaya ipucu veren ama çözümü söylemeyen veriler içersin; analistin yorumlaması gereksin.
- Tabloları düz metin olarak, sütunları " | " ile ayırarak yaz. Markdown başlıkları için satır başında "## " kullan.
- Sadece JSON döndür: {"title": "<belge başlığı>", "content": "<belge metni>"}`;

  try {
    const raw = await generateText(prompt, { temperature: 0.5, maxOutputTokens: 4096, json: true });
    const m = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(m ? m[0] : raw) as { title?: string; content?: string };
    if (!parsed.content || parsed.content.length < 200) throw new Error("Belge içeriği çok kısa");
    const doc: GeneratedDoc = {
      title: (parsed.title || b.subject).slice(0, 160),
      content: parsed.content.slice(0, 12000),
      generatedAt: Date.now(),
    };
    if (ref) {
      try {
        await ref.set(doc);
      } catch (err) {
        console.warn(
          "[document/generate] cache yazılamadı:",
          err instanceof Error ? err.message : err
        );
      }
    }
    return NextResponse.json({ doc, cached: false });
  } catch (err) {
    const reason = aiErrorReason(err);
    console.error(
      "[document/generate] AI hatası:",
      reason,
      err instanceof Error ? err.message : err
    );
    return NextResponse.json({ error: "AI unavailable", aiUnavailable: reason }, { status: 503 });
  }
}

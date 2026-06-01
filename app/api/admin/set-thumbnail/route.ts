import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin-sdk";

// One-time endpoint: updates thumbnailUrl for a scenario by title match.
// DELETE this file after use.
export async function GET() {
  const snap = await adminDb
    .collection("scenarios")
    .where("title", "==", "Dijital Eğitim Platformunda Değişim Yönetimi Süreci")
    .limit(1)
    .get();

  if (snap.empty) {
    return NextResponse.json({ error: "Senaryo bulunamadı" }, { status: 404 });
  }

  await snap.docs[0].ref.update({ thumbnailUrl: "/scenario-dijital-egitim.jpg" });
  return NextResponse.json({ ok: true, id: snap.docs[0].id });
}

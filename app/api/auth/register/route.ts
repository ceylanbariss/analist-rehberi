export const dynamic = "force-dynamic";
import { adminAuth, adminDb } from "@/lib/firebase/admin-sdk";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { token, displayName, email } = await req.json();

    const decoded = await adminAuth.verifyIdToken(token);

    const ref = adminDb.collection("users").doc(decoded.uid);
    const existing = await ref.get();
    if (!existing.exists) {
      await ref.set({
        displayName: displayName ?? "",
        email: email ?? decoded.email ?? "",
        role: "viewer",
        createdAt: new Date(),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json({ error: "Kayıt tamamlanamadı." }, { status: 401 });
  }
}

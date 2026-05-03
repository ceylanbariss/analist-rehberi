export const dynamic = "force-dynamic";
import { adminAuth, adminDb } from "@/lib/firebase/admin-sdk";
import { ROOT_SUPER_ADMIN_EMAIL } from "@/src/config/roles";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { token, displayName, email } = await req.json();

    const decoded = await adminAuth.verifyIdToken(token);
    const userEmail = email ?? decoded.email ?? "";

    const ref = adminDb.collection("users").doc(decoded.uid);
    const existing = await ref.get();
    const isRootAdmin = userEmail === ROOT_SUPER_ADMIN_EMAIL;

    if (!existing.exists) {
      await ref.set({
        displayName: displayName ?? "",
        email: userEmail,
        role: isRootAdmin ? "super_admin" : "member",
        createdAt: new Date(),
      });
    } else if (isRootAdmin && existing.data()?.role !== "super_admin") {
      // Idempotent: ensure ROOT_SUPER_ADMIN_EMAIL always has super_admin
      await ref.update({ role: "super_admin" });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json({ error: "Kayıt tamamlanamadı." }, { status: 401 });
  }
}

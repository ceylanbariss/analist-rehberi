import { adminDb } from "@/lib/firebase/admin-sdk";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import type { AdminRole } from "@/types/admin";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req, ["admin"]);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const snap = await adminDb.collection("users").orderBy("createdAt", "desc").get();
  const users = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return NextResponse.json({ users });
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req, ["admin"]);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { uid, role } = (await req.json()) as { uid: string; role: AdminRole };
  if (!uid || !role) return NextResponse.json({ error: "uid ve role gerekli" }, { status: 400 });
  if (!["admin", "contributor", "viewer"].includes(role)) {
    return NextResponse.json({ error: "Geçersiz rol" }, { status: 400 });
  }

  await adminDb.collection("users").doc(uid).update({ role });
  return NextResponse.json({ success: true });
}

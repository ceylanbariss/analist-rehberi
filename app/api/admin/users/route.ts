export const dynamic = "force-dynamic";
import { adminDb } from "@/lib/firebase/admin-sdk";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { ROOT_SUPER_ADMIN_EMAIL } from "@/src/config/roles";
import type { AdminRole } from "@/types/admin";
import { NextRequest, NextResponse } from "next/server";

const VALID_ROLES: AdminRole[] = ["member", "admin", "super_admin"];

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminRequest(req, ["admin", "super_admin"]);
    if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

    const snap = await adminDb.collection("users").get();
    const users = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toMillis?.() ?? null,
          lastLogin: data.lastLogin?.toMillis?.() ?? null,
        };
      })
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

    return NextResponse.json({ users });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  // Only super_admin can change roles
  const auth = await verifyAdminRequest(req, ["super_admin"]);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { uid, role } = (await req.json()) as { uid: string; role: AdminRole };
  if (!uid || !role) return NextResponse.json({ error: "uid ve role gerekli" }, { status: 400 });
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: "Geçersiz rol" }, { status: 400 });
  }

  // Prevent self-role change
  if (auth.uid === uid) {
    return NextResponse.json({ error: "Kendi rolünüzü değiştiremezsiniz" }, { status: 403 });
  }

  // Prevent changing ROOT_SUPER_ADMIN_EMAIL's role
  const targetDoc = await adminDb.collection("users").doc(uid).get();
  if (targetDoc.data()?.email === ROOT_SUPER_ADMIN_EMAIL) {
    return NextResponse.json({ error: "Bu kullanıcının rolü değiştirilemez" }, { status: 403 });
  }

  await adminDb.collection("users").doc(uid).update({ role });
  return NextResponse.json({ success: true });
}

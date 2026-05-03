import { adminAuth, adminDb } from "@/lib/firebase/admin-sdk";
import type { AdminRole } from "@/types/admin";
import type { NextRequest } from "next/server";

export async function verifyAdminRequest(
  req: NextRequest,
  requiredRoles: AdminRole[] = ["admin", "super_admin"]
): Promise<{ uid: string; role: AdminRole } | { error: string; status: number }> {
  const authHeader = req.headers.get("Authorization");
  console.log(
    "[auth] header present:",
    !!authHeader,
    "| starts with Bearer:",
    authHeader?.startsWith("Bearer ")
  );
  console.log("[auth] ADMIN env:", {
    hasProjectId: !!process.env.FIREBASE_ADMIN_PROJECT_ID,
    hasClientEmail: !!process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    hasPrivateKey: !!process.env.FIREBASE_ADMIN_PRIVATE_KEY,
  });
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "Unauthorized", status: 401 };
  }
  const token = authHeader.slice(7);
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const userDoc = await adminDb.collection("users").doc(decoded.uid).get();
    const role = userDoc.data()?.role as AdminRole | undefined;
    console.log("[auth] uid:", decoded.uid, "| role:", role, "| required:", requiredRoles);
    if (!role || !requiredRoles.includes(role)) {
      return { error: "Forbidden", status: 403 };
    }
    return { uid: decoded.uid, role };
  } catch (err) {
    console.error("[auth] verifyIdToken error:", err);
    return { error: "Invalid token", status: 401 };
  }
}

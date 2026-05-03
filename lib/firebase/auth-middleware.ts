import { adminAuth, adminDb } from "@/lib/firebase/admin-sdk";
import type { AdminRole } from "@/types/admin";
import type { NextRequest } from "next/server";

export async function verifyAdminRequest(
  req: NextRequest,
  requiredRoles: AdminRole[] = ["admin", "super_admin"]
): Promise<{ uid: string; role: AdminRole } | { error: string; status: number }> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "Unauthorized", status: 401 };
  }
  const token = authHeader.slice(7);
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const userDoc = await adminDb.collection("users").doc(decoded.uid).get();
    const role = userDoc.data()?.role as AdminRole | undefined;
    if (!role || !requiredRoles.includes(role)) {
      return { error: "Forbidden", status: 403 };
    }
    return { uid: decoded.uid, role };
  } catch {
    return { error: "Invalid token", status: 401 };
  }
}

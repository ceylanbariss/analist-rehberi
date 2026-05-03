export const dynamic = "force-dynamic";
import { adminDb } from "@/lib/firebase/admin-sdk";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const snap = await adminDb.collection("scenarios").doc(id).get();
  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ id: snap.id, ...snap.data() });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const body = await req.json();

  const ref = adminDb.collection("scenarios").doc(id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const current = snap.data()!;
  await ref.update({
    ...body,
    updatedAt: new Date(),
    version: (current.version ?? 0) + 1,
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdminRequest(req, ["admin"]);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  await adminDb.collection("scenarios").doc(id).update({
    status: "archived",
    updatedAt: new Date(),
  });

  return NextResponse.json({ success: true });
}

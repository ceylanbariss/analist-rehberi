export const dynamic = "force-dynamic";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { adminDb } from "@/lib/firebase/admin-sdk";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "10");

  let query = adminDb.collection("scenarios").orderBy("updatedAt", "desc");
  if (status && status !== "all") {
    query = query.where("status", "==", status) as typeof query;
  }

  const snap = await query
    .limit(limit)
    .offset((page - 1) * limit)
    .get();
  const scenarios = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return NextResponse.json({ scenarios, page, limit });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await req.json();
  const ref = await adminDb.collection("scenarios").add({
    ...body,
    status: "draft",
    createdBy: auth.uid,
    createdAt: new Date(),
    updatedAt: new Date(),
    publishedAt: null,
    version: 1,
  });

  return NextResponse.json({ id: ref.id }, { status: 201 });
}

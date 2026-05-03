export const dynamic = "force-dynamic";
import { adminDb } from "@/lib/firebase/admin-sdk";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const snap = await adminDb.collection("users").get();
    return NextResponse.json({ ok: true, count: snap.size });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}

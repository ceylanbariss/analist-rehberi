export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin-sdk";
import type { SimulationResult } from "@/lib/simulation/types";

// Kullanıcının simülasyon sonuçları: users/{uid}/simulationResults/{resultId}

async function uidFrom(req: NextRequest): Promise<string | null> {
  const h = req.headers.get("Authorization");
  if (!h?.startsWith("Bearer ")) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(h.slice(7));
    return decoded.uid;
  } catch {
    return null;
  }
}

const MAX_TEXT = 20000;

function sanitize(r: SimulationResult): SimulationResult {
  return {
    ...r,
    deliverableText: String(r.deliverableText ?? "").slice(0, MAX_TEXT),
    sampleSolution: r.sampleSolution ? String(r.sampleSolution).slice(0, MAX_TEXT) : undefined,
    summary: String(r.summary ?? "").slice(0, 2000),
  };
}

export async function POST(req: NextRequest) {
  const uid = await uidFrom(req);
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: SimulationResult;
  try {
    body = (await req.json()) as SimulationResult;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body?.id || !/^[a-zA-Z0-9_-]{6,64}$/.test(body.id) || !body.scenarioId) {
    return NextResponse.json({ error: "Invalid result" }, { status: 400 });
  }
  try {
    const clean = JSON.parse(JSON.stringify(sanitize(body)));
    await adminDb
      .collection("users")
      .doc(uid)
      .collection("simulationResults")
      .doc(body.id)
      .set({ ...clean, savedAt: Date.now() });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[results] save failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Save failed" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const uid = await uidFrom(req);
  if (!uid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  const col = adminDb.collection("users").doc(uid).collection("simulationResults");
  try {
    if (id) {
      const snap = await col.doc(id).get();
      if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ result: snap.data() });
    }
    const snap = await col.orderBy("createdAt", "desc").limit(50).get();
    return NextResponse.json({ results: snap.docs.map((d) => d.data()) });
  } catch (err) {
    console.error("[results] read failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Read failed" }, { status: 500 });
  }
}

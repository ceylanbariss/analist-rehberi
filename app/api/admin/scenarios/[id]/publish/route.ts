export const dynamic = "force-dynamic";
import { adminDb } from "@/lib/firebase/admin-sdk";
import { verifyAdminRequest } from "@/lib/firebase/auth-middleware";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdminRequest(req, ["admin"]);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const ref = adminDb.collection("scenarios").doc(id);
  const snap = await ref.get();

  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const scenario = snap.data()!;

  // Completeness check
  const issues: string[] = [];
  if (!scenario.title) issues.push("Başlık eksik");
  if (!scenario.sector) issues.push("Sektör eksik");
  if (!scenario.npcs || scenario.npcs.length < 2) issues.push("En az 2 NPC gerekli");
  for (const level of ["stajyer", "mid", "senior"]) {
    const lv = scenario.levels?.[level];
    if (!lv?.briefing) issues.push(`${level} brifing eksik`);
    if (!lv?.blocks?.length) issues.push(`${level} timeline boş`);
    if (!lv?.deliverable?.title) issues.push(`${level} deliverable eksik`);
  }
  if (!scenario.aiConfig?.evaluationPrompt) issues.push("AI prompt eksik");

  if (issues.length > 0) {
    return NextResponse.json({ error: "Senaryo tamamlanmamış", issues }, { status: 422 });
  }

  await ref.update({
    status: "published",
    publishedAt: new Date(),
    updatedAt: new Date(),
  });

  return NextResponse.json({ success: true });
}

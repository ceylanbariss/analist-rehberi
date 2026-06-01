// Server-side Firestore reads via Firebase Admin SDK.
// Admin SDK bypasses security rules — only use in server components / API routes.
import { adminDb } from "@/lib/firebase/admin-sdk";
import type { AdminScenario } from "@/types/admin";

export interface PublishedScenario extends Omit<
  AdminScenario,
  "createdAt" | "updatedAt" | "publishedAt"
> {
  id: string;
  createdAtMs: number;
}

function toPublished(id: string, data: Record<string, unknown>): PublishedScenario {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { createdAt, updatedAt, publishedAt, ...rest } = data;
  const ts = createdAt as { toMillis?: () => number } | null | undefined;
  return {
    ...rest,
    id,
    createdAtMs: typeof ts?.toMillis === "function" ? ts.toMillis() : Date.now(),
  } as PublishedScenario;
}

export async function getPublishedScenarios(): Promise<PublishedScenario[]> {
  const snap = await adminDb.collection("scenarios").where("status", "==", "published").get();
  const results = snap.docs.map((d) => toPublished(d.id, d.data() as Record<string, unknown>));
  return results.sort((a, b) => b.createdAtMs - a.createdAtMs);
}

/** Returns slugs/ids of ALL Firestore scenarios regardless of status, so
 *  static fallbacks can be excluded for any scenario that exists in Firestore. */
export async function getAllScenarioSlugs(): Promise<Set<string>> {
  const snap = await adminDb.collection("scenarios").select("slug", "id").get();
  const slugs = new Set<string>();
  snap.docs.forEach((d) => {
    const data = d.data() as { slug?: string };
    slugs.add(d.id);
    if (data.slug) slugs.add(data.slug);
  });
  return slugs;
}

export async function getPublishedScenarioBySlug(slug: string): Promise<PublishedScenario | null> {
  const snap = await adminDb
    .collection("scenarios")
    .where("slug", "==", slug)
    .where("status", "==", "published")
    .limit(1)
    .get();
  if (snap.empty) return null;
  return toPublished(snap.docs[0].id, snap.docs[0].data() as Record<string, unknown>);
}

// ── Guide cache ───────────────────────────────────────────────────────────────

export interface GuideStep {
  target: string;
  title: string;
  description: string;
}

export async function getGuideCache(
  scenarioId: string,
  levelId: string
): Promise<{ steps: GuideStep[]; generatedAt: number } | null> {
  try {
    const snap = await adminDb
      .collection("scenarios")
      .doc(scenarioId)
      .collection("generatedGuides")
      .doc(levelId)
      .get();
    if (!snap.exists) return null;
    return snap.data() as { steps: GuideStep[]; generatedAt: number };
  } catch {
    return null;
  }
}

export async function setGuideCache(
  scenarioId: string,
  levelId: string,
  steps: GuideStep[]
): Promise<void> {
  await adminDb
    .collection("scenarios")
    .doc(scenarioId)
    .collection("generatedGuides")
    .doc(levelId)
    .set({ steps, generatedAt: Date.now() });
}

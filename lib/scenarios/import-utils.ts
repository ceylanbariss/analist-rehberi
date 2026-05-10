import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { AdminScenario } from "@/types/admin";
import { slugify } from "@/types/admin";
import type { ImportItemResult, ImportScenarioPayload } from "./import-schema";

// ── Slug helpers ─────────────────────────────────────────────────────────

export async function checkSlugConflicts(slugs: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (slugs.length === 0) return result;

  const snap = await getDocs(
    query(collection(db, "scenarios"), where("slug", "in", slugs.slice(0, 10)))
  );
  snap.docs.forEach((d) => {
    const slug = d.data().slug as string;
    if (slug) result.set(slug, d.id);
  });

  // Firestore 'in' is limited to 10; batch if needed
  if (slugs.length > 10) {
    for (let i = 10; i < slugs.length; i += 10) {
      const batch = slugs.slice(i, i + 10);
      const batchSnap = await getDocs(
        query(collection(db, "scenarios"), where("slug", "in", batch))
      );
      batchSnap.docs.forEach((d) => {
        const slug = d.data().slug as string;
        if (slug) result.set(slug, d.id);
      });
    }
  }
  return result;
}

// ── Normalise payload before writing ────────────────────────────────────

function normalise(
  payload: ImportScenarioPayload,
  userId: string
): Omit<AdminScenario, "id" | "createdAt" | "updatedAt" | "publishedAt"> {
  const slug = payload.slug?.trim() || slugify(payload.title);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, ...rest } = payload;
  return {
    ...rest,
    slug,
    createdBy: userId,
    version: 1,
  } as Omit<AdminScenario, "id" | "createdAt" | "updatedAt" | "publishedAt">;
}

// ── Non-atomic batch import ──────────────────────────────────────────────
// Each scenario is processed independently; failures don't block others.

export async function importScenarios(
  payloads: ImportScenarioPayload[],
  userId: string,
  overwriteMap: Map<string, string> // slug → existing Firestore doc id
): Promise<ImportItemResult[]> {
  const results: ImportItemResult[] = [];

  for (const payload of payloads) {
    const slug = payload.slug?.trim() || slugify(payload.title);
    try {
      const data = normalise(payload, userId);
      const existingId = overwriteMap.get(slug);

      if (existingId) {
        await setDoc(doc(db, "scenarios", existingId), {
          ...data,
          updatedAt: serverTimestamp(),
          publishedAt: null,
        });
        results.push({
          title: payload.title,
          slug,
          status: "overwritten",
          firestoreId: existingId,
        });
      } else {
        const ref = await addDoc(collection(db, "scenarios"), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          publishedAt: null,
        });
        results.push({ title: payload.title, slug, status: "success", firestoreId: ref.id });
      }
    } catch (err) {
      results.push({
        title: payload.title,
        slug,
        status: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return results;
}

// ── Export ───────────────────────────────────────────────────────────────
// Converts a stored AdminScenario to a JSON string that can be re-imported.

function serializeValue(v: unknown): unknown {
  if (v === null || v === undefined) return null;
  if (typeof v === "object" && "toDate" in (v as object)) {
    // Firestore Timestamp
    return (v as { toDate(): Date }).toDate().toISOString();
  }
  if (Array.isArray(v)) return v.map(serializeValue);
  if (typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>).map(([k, val]) => [k, serializeValue(val)])
    );
  }
  return v;
}

export function exportScenarioToJSON(scenario: AdminScenario): string {
  // Strip system fields that Firestore manages
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { createdAt, updatedAt, publishedAt, createdBy, version, ...exportable } = scenario;
  const serialized = serializeValue(exportable);
  return JSON.stringify(serialized, null, 2);
}

export function downloadJSON(content: string, filename: string) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

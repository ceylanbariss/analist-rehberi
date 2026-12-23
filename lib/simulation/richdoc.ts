// Simülasyon belgeleri: rapor, veri tablosu, süreç haritası, politika metni.
import type { LevelKey } from "./types";

export type DocBlock =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "note"; text: string }
  | { type: "table"; caption?: string; cols: string[]; rows: string[][]; total?: boolean }
  | {
      type: "bars";
      caption: string;
      unit?: string;
      data: [string, number][];
      limit?: { value: number; label: string };
    }
  | {
      type: "flow";
      caption: string;
      steps: { title: string; who: string; time: string; problem?: string }[];
    };

export type DocKind = "rapor" | "veri" | "surec" | "politika" | "plan";

export const DOC_KIND_LABEL: Record<DocKind, string> = {
  rapor: "Rapor",
  veri: "Veri",
  surec: "Süreç haritası",
  politika: "Politika",
  plan: "Plan",
};

export interface RichDoc {
  id: string;
  kind: DocKind;
  title: string;
  owner: string;
  updated: string;
  blocks: DocBlock[];
  /** Hangi seviyelerde görünür (yoksa hepsinde) */
  levels?: LevelKey[];
  /** Bu konu başlıklı mesajla birlikte gelir */
  withSubject?: string | string[];
  /** Sanal saatte erişime açılır */
  at?: string;
}

export const text = (t: string): DocBlock => ({ type: "text", text: t });
export const h = (t: string): DocBlock => ({ type: "heading", text: t });
export const list = (...items: string[]): DocBlock => ({ type: "list", items });
export const note = (t: string): DocBlock => ({ type: "note", text: t });
export const table = (
  cols: string[],
  rows: string[][],
  opts: { caption?: string; total?: boolean } = {}
): DocBlock => ({ type: "table", cols, rows, ...opts });

/** Belgenin düz metin hâli: kişilerin ve coach'un bilgisi için */
export function richDocText(d: RichDoc): string {
  const out = [`${d.title} (${d.owner}, ${d.updated})`];
  for (const b of d.blocks) {
    if (b.type === "text" || b.type === "heading" || b.type === "note") out.push(b.text);
    else if (b.type === "list") out.push(b.items.map((i) => `- ${i}`).join("\n"));
    else if (b.type === "table")
      out.push(
        [b.caption, b.cols.join(" | "), ...b.rows.map((r) => r.join(" | "))]
          .filter(Boolean)
          .join("\n")
      );
    else if (b.type === "bars")
      out.push(
        `${b.caption}: ${b.data.map(([l, v]) => `${l} ${v}${b.unit ?? ""}`).join(", ")}${b.limit ? ` (${b.limit.label}: ${b.limit.value})` : ""}`
      );
    else
      out.push(
        `${b.caption}: ${b.steps.map((s) => `${s.title} (${s.who}, ${s.time}${s.problem ? `; sorun: ${s.problem}` : ""})`).join(" > ")}`
      );
  }
  return out.join("\n");
}

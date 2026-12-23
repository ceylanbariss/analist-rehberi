"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DOC_KIND_LABEL, type DocBlock, type RichDoc } from "@/lib/simulation/richdoc";

/** Sayısal hücreleri sağa yaslamak için */
const NUMERIC = /^[+\-%]?[\d.,]+(\s?(TL|saat|dk|hafta|puan))?$/;

function Block({ block }: { block: DocBlock }) {
  switch (block.type) {
    case "text":
      return <p className="max-w-[68ch] text-[15px] leading-relaxed">{block.text}</p>;
    case "heading":
      return <h3 className="pt-2 text-base font-semibold">{block.text}</h3>;
    case "note":
      return (
        <p className="max-w-[68ch] bg-[#FBEFC9] px-4 py-3 text-sm leading-relaxed text-[#4A3B06]">
          {block.text}
        </p>
      );
    case "list":
      return (
        <ul className="max-w-[68ch] list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed">
          {block.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full border-collapse text-sm sm:min-w-[340px]">
            {block.caption && (
              <caption className="pb-2 text-left text-sm font-semibold">{block.caption}</caption>
            )}
            <thead>
              <tr className="border-b-2 border-on-surface/70 text-left">
                {block.cols.map((c, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="py-2 pr-2 align-bottom font-semibold last:pr-0 sm:pr-3"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {block.rows.map((r, ri) => {
                const isTotal = block.total && ri === block.rows.length - 1;
                return (
                  <tr
                    key={ri}
                    className={
                      isTotal
                        ? "border-t-2 border-on-surface/70 font-semibold"
                        : "border-b border-border-soft"
                    }
                  >
                    {r.map((c, ci) => (
                      <td
                        key={ci}
                        className={`py-2 pr-2 align-top last:pr-0 sm:pr-3 ${ci > 0 && NUMERIC.test(c) ? "whitespace-nowrap" : ""}`}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
    case "bars": {
      const max =
        block.unit === "%"
          ? 100
          : Math.max(...block.data.map(([, v]) => v), block.limit?.value ?? 0);
      const fmt = (v: number) =>
        block.unit === "%" ? `%${v}` : `${v.toLocaleString("tr-TR")}${block.unit ?? ""}`;
      return (
        <figure>
          <figcaption className="mb-3 text-sm font-semibold">{block.caption}</figcaption>
          <div className="space-y-2">
            {block.data.map(([label, v]) => {
              const over = block.limit && v > block.limit.value;
              return (
                <div
                  key={label}
                  className="grid grid-cols-[120px_1fr_52px] items-center gap-3 text-sm"
                >
                  <span className="truncate">{label}</span>
                  <span className="relative h-5 bg-border-soft/50">
                    <span
                      className={`absolute inset-y-0 left-0 ${over ? "bg-[#A63A28]" : "bg-primary"}`}
                      style={{ width: `${(v / max) * 100}%` }}
                    />
                    {block.limit && (
                      <span
                        className="absolute -inset-y-1 w-0.5 bg-on-surface"
                        style={{ left: `${(block.limit.value / max) * 100}%` }}
                      />
                    )}
                  </span>
                  <span className="tabular-nums">{fmt(v)}</span>
                </div>
              );
            })}
          </div>
          {block.limit && (
            <p className="mt-2 text-xs text-on-surface-variant">
              Dikey çizgi {block.limit.label.toLocaleLowerCase("tr-TR").replace("api", "API")}:{" "}
              {block.limit.value}
            </p>
          )}
        </figure>
      );
    }
    case "flow":
      return (
        <figure>
          <figcaption className="mb-3 text-sm font-semibold">{block.caption}</figcaption>
          <ol>
            {block.steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[20px_1fr_auto] gap-x-3 text-sm">
                <span className="flex flex-col items-center">
                  <span
                    className={`mt-1 h-3 w-3 shrink-0 rounded-full ${s.problem ? "bg-[#A63A28]" : "bg-primary"}`}
                  />
                  {i < block.steps.length - 1 && <span className="w-0.5 flex-1 bg-border-soft" />}
                </span>
                <span className="pb-4">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="text-on-surface-variant">{s.who}</span>
                  {s.problem && <span className="block text-[#A53522]">{s.problem}</span>}
                </span>
                <span className="tabular-nums text-on-surface-variant">{s.time}</span>
              </li>
            ))}
          </ol>
        </figure>
      );
  }
}

export function DocBody({ doc }: { doc: RichDoc }) {
  return (
    <div className="space-y-5 text-on-surface">
      {doc.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}

export function DocViewer({ doc, onClose }: { doc: RichDoc | null; onClose: () => void }) {
  return (
    <Dialog open={doc !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] w-[calc(100%-24px)] max-w-3xl overflow-y-auto rounded-md border-border-soft bg-white p-5 md:p-9 [&>*]:min-w-0">
        {doc && (
          <>
            <DialogHeader className="mb-2 text-left">
              <DialogTitle className="text-xl font-semibold leading-snug md:text-2xl">
                {doc.title}
              </DialogTitle>
              <p className="text-sm text-on-surface-variant">
                {DOC_KIND_LABEL[doc.kind]}, hazırlayan {doc.owner}. Güncelleme: {doc.updated}
              </p>
            </DialogHeader>
            <DocBody doc={doc} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

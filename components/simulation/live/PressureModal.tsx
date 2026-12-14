"use client";

import { useState } from "react";
import type { SimPressure } from "@/lib/simulation/types";

interface Props {
  open: boolean;
  pressure: SimPressure;
  senderName: string;
  remainingVirtualMin: number;
  chosenId: string | null;
  onChoose: (optionId: string) => void;
  onReply: (text: string) => void;
  onClose: () => void;
}

export function PressureModal({
  open,
  pressure,
  senderName,
  remainingVirtualMin,
  chosenId,
  onChoose,
  onReply,
  onClose,
}: Props) {
  const [text, setText] = useState("");
  if (!open) return null;
  const chosen = pressure.options?.find((o) => o.id === chosenId);
  const overdue = remainingVirtualMin <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={pressure.subject}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-red-300 bg-background-warm shadow-2xl"
        style={{ animation: "pressureIn .35s ease-out" }}
      >
        <div className="flex items-center justify-between rounded-t-2xl bg-red-700 px-5 py-3 text-white">
          <span className="text-xs font-bold uppercase tracking-[0.2em]">⚠ Baskı anı</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${overdue ? "bg-white text-red-700" : "bg-white/20"}`}
          >
            {overdue ? "Süre doldu" : `Yanıt için ~${remainingVirtualMin} dk`}
          </span>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold text-on-surface-variant">{senderName}</p>
            <h3 className="font-serif text-lg font-semibold text-on-surface">{pressure.subject}</h3>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-on-surface">
            {pressure.body}
          </p>

          {pressure.options && pressure.options.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">
                Ne yaparsın?
              </p>
              {pressure.options.map((o) => (
                <button
                  key={o.id}
                  disabled={!!chosenId}
                  onClick={() => onChoose(o.id)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                    chosenId === o.id
                      ? "border-primary bg-primary/10"
                      : chosenId
                        ? "border-border-soft opacity-50"
                        : "border-border-soft bg-white hover:border-primary/50"
                  }`}
                >
                  {o.text}
                </button>
              ))}
              {chosen && chosen.feedback && (
                <p className="rounded-lg border-l-4 border-primary bg-primary/5 p-3 text-xs text-on-surface-variant">
                  {chosen.feedback}
                </p>
              )}
            </div>
          )}

          {pressure.allowFreeText && (
            <div>
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">
                {senderName.split(" ")[0]}&apos;a yanıtın
              </p>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                placeholder="Durumu nasıl ele alacağını net ve kısa yaz: kabul/ret, gerekçe, sonraki adım…"
                className="w-full resize-none rounded-lg border border-border-soft bg-white p-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button
                onClick={() => {
                  if (text.trim().length < 10) return;
                  onReply(text.trim());
                  setText("");
                }}
                disabled={text.trim().length < 10}
                className="mt-2 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-40"
              >
                Yanıtı gönder
              </button>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full rounded-lg border border-border-soft py-2 text-xs font-semibold text-on-surface-variant hover:bg-white"
          >
            {chosenId ? "Kapat" : "Şimdilik kapat (gelen kutusunda bekleyecek)"}
          </button>
        </div>
      </div>
      <style>{`@keyframes pressureIn{from{transform:scale(.94);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}

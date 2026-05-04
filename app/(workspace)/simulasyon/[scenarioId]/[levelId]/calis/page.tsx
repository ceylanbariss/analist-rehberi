"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getScenario, levels } from "@/lib/scenarios";
import { allNPCs } from "@/lib/npcs";
import { notFound } from "next/navigation";
import type { EvaluationResult } from "@/lib/ai/evaluator";

// ── Types ──────────────────────────────────────────────────────────────────

type Tab = "brief" | "dokumanlar" | "yazma";

interface ChatMessage {
  role: "user" | "npc";
  content: string;
}

interface InboxItem {
  npcId: string;
  name: string;
  subject: string;
  opening: string;
  time: string;
  isNew: boolean;
}

// ── Score Gauge ────────────────────────────────────────────────────────────

function ScoreGauge({
  score,
  label,
  color = "#4A6B52",
}: {
  score: number;
  label: string;
  color?: string;
}) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  return (
    <div className="flex flex-col items-center rounded-xl border border-white/50 bg-white/40 p-3 text-center">
      <div className="relative mb-1.5 h-14 w-14">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} fill="transparent" stroke="#E8E2D4" strokeWidth="4" />
          <circle
            cx="32"
            cy="32"
            r={r}
            fill="transparent"
            stroke={color}
            strokeWidth="4"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }}
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center text-sm font-bold"
          style={{ color }}
        >
          {score}
        </span>
      </div>
      <span className="font-sans text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant">
        {label}
      </span>
    </div>
  );
}

// ── Main Page (server-reads params, renders client) ────────────────────────

export default function CalisPage({ params }: { params: { scenarioId: string; levelId: string } }) {
  const { scenarioId, levelId } = params;
  const scenario = getScenario(scenarioId);
  const level = levels.find((l) => l.id === levelId);
  if (!scenario || !level) return notFound();

  const npcColors: Record<string, string> = {
    "ahmet-pm": "#32533B",
    "selin-dev": "#4A6B52",
    "mert-data": "#8e4d31",
    "hakan-musteri": "#2D3A2E",
  };

  const scenarioNPCs = scenario.npcIds.map((id) => allNPCs[id]).filter(Boolean);

  const inbox: InboxItem[] = scenarioNPCs.map((npc, i) => ({
    npcId: npc.id,
    name: npc.name,
    subject:
      [
        "Acil: Senin görüşün lazım",
        "Teknik durum güncellemesi",
        "Raporlama beklentisi",
        "Görüşme notları",
      ][i] ?? "Mesaj",
    opening:
      [
        "Bugün akşama kadar bunu kapatmamız lazım. Durumu bir değerlendirir misin?",
        "Önerdiğin yapı teknik olarak mümkün, ancak bazı kısıtlamalar var. Konuşalım mı?",
        "Bugünkü toplantı öncesi son taslağı görebilir miyim? Yönetim soruyor.",
        "Müşteri görüşmesinden aldığım kısa notlar ekte. Bir bak, ne düşünüyorsun?",
      ][i] ?? "Seninle konuşmam gerekiyor.",
    time: ["09:15", "10:02", "Dün 17:45", "Dün 16:30"][i] ?? "—",
    isNew: i < 2,
  }));

  return (
    <WorkspaceClient
      scenario={scenario}
      level={level}
      npcColors={npcColors}
      inbox={inbox}
      scenarioId={scenarioId}
      levelId={levelId}
    />
  );
}

// ── Workspace Client ───────────────────────────────────────────────────────

function WorkspaceClient({
  scenario,
  level,
  npcColors,
  inbox,
  scenarioId,
  levelId,
}: {
  scenario: NonNullable<ReturnType<typeof getScenario>>;
  level: NonNullable<ReturnType<typeof levels.find>>;
  npcColors: Record<string, string>;
  inbox: InboxItem[];
  scenarioId: string;
  levelId: string;
}) {
  // ── Core state ────────────────────────────────────────────────────
  const [tab, setTab] = useState<Tab>("brief");
  const [deliverable, setDeliverable] = useState("");
  const [activeMsg, setActiveMsg] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // ── Chat state ────────────────────────────────────────────────────
  const [histories, setHistories] = useState<Record<number, ChatMessage[]>>({});
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [streamingIdx, setStreamingIdx] = useState<number | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // ── Evaluation state ──────────────────────────────────────────────
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<
    { type: "positive" | "warning" | "info"; title: string; text: string }[]
  >([
    {
      type: "info",
      title: "Simülasyon başladı",
      text: "Gelen kutunu kontrol et ve öncelikli mesajları belirle.",
    },
  ]);

  // ── Timer ─────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const progress = Math.min(Math.round((deliverable.length / 400) * 100), 100);

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [histories, streamingText]);

  // ── Open inbox message ────────────────────────────────────────────
  function openMessage(idx: number) {
    setActiveMsg((prev) => (prev === idx ? null : idx));
    if (!histories[idx]) {
      setHistories((h) => ({ ...h, [idx]: [{ role: "npc", content: inbox[idx].opening }] }));
    }
  }

  // ── Send NPC message (SSE) ────────────────────────────────────────
  async function sendNPCMessage(idx: number) {
    const text = (inputs[idx] ?? "").trim();
    if (!text || streamingIdx !== null) return;

    const current = histories[idx] ?? [{ role: "npc", content: inbox[idx].opening }];
    const userMsg: ChatMessage = { role: "user", content: text };
    setHistories((h) => ({ ...h, [idx]: [...current, userMsg] }));
    setInputs((i) => ({ ...i, [idx]: "" }));
    setStreamingIdx(idx);
    setStreamingText("");

    try {
      const res = await fetch("/api/npc/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          npcId: inbox[idx].npcId,
          scenarioId,
          scenarioTitle: scenario.title,
          scenarioContext: scenario.brief,
          currentLevel: 1,
          totalLevels: 3,
          pressureActive: false,
          conversationHistory: [...current, userMsg].map((m) => ({
            role: m.role === "user" ? "user" : "npc",
            content: m.content,
          })),
          userMessage: text,
          stream: true,
        }),
      });

      // Non-streaming JSON fallback (mock or cached)
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("text/event-stream")) {
        const data = await res.json();
        const reply = data.response ?? "—";
        setHistories((h) => ({
          ...h,
          [idx]: [...(h[idx] ?? []), { role: "npc", content: reply }],
        }));
        setStreamingIdx(null);
        addFeedback(
          "positive",
          `${inbox[idx].name} yanıtladı`,
          "Paydaşla iletişim kuruldu. Yazma alanına notlarını ekle."
        );
        return;
      }

      // SSE streaming
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let full = "";
      let doneSeen = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const d = JSON.parse(line.slice(6));
            if (d.chunk) {
              full += d.chunk;
              setStreamingText(full);
            }
            if (d.error) {
              setStreamingIdx(null);
              setStreamingText("");
              addFeedback(
                "warning",
                `${inbox[idx].name} yanıtlayamadı`,
                "Yapay zeka geçici olarak erişilemez, tekrar dene."
              );
            }
            if (d.done) {
              doneSeen = true;
              setHistories((h) => ({
                ...h,
                [idx]: [...(h[idx] ?? []), { role: "npc", content: full }],
              }));
              setStreamingText("");
              setStreamingIdx(null);
              addFeedback("positive", `${inbox[idx].name} yanıtladı`, "Paydaşla iletişim kuruldu.");
            }
          } catch {
            /* skip malformed */
          }
        }
      }

      // Stream kapandı ama done/error hiç gelmedi — cleanup
      if (!doneSeen) {
        if (full) {
          setHistories((h) => ({
            ...h,
            [idx]: [...(h[idx] ?? []), { role: "npc", content: full }],
          }));
        }
        setStreamingIdx(null);
        setStreamingText("");
      }
    } catch {
      setStreamingIdx(null);
      setStreamingText("");
    }
  }

  // ── Submit evaluation ─────────────────────────────────────────────
  async function submitEvaluation() {
    if (deliverable.trim().length < 30 || evaluating) return;
    setEvaluating(true);
    setTab("yazma");
    addFeedback("info", "Değerlendirme başladı", "Analizin yapay zeka tarafından inceleniyor…");

    try {
      const levelIndex = levels.findIndex((l) => l.id === levelId);
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId,
          scenarioTitle: scenario.title,
          levelIndex,
          levelTitle: level.title,
          levelDescription: level.description,
          taskDescription: scenario.brief,
          deliverable,
          expectedKeyPoints: scenario.objectives,
        }),
      });
      const data = await res.json();
      if (data.result) {
        setEvalResult(data.result);
        addFeedback("positive", "Değerlendirme tamamlandı", data.result.genel_yorum);
      } else if (data.error) {
        addFeedback("warning", "Değerlendirme başarısız", data.error);
      }
    } catch {
      addFeedback("warning", "Değerlendirme başarısız", "Bağlantıyı kontrol et ve tekrar dene.");
    } finally {
      setEvaluating(false);
    }
  }

  function addFeedback(type: "positive" | "warning" | "info", title: string, text: string) {
    setFeedbackItems((f) => [{ type, title, text }, ...f]);
  }

  // ── Download helper ───────────────────────────────────────────────
  function downloadDoc(content: string, filename: string) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const docs = [
    {
      title: "Mevcut Sistem Analizi",
      size: "TXT • Bugün 08:30",
      filename: "mevcut-sistem-analizi.txt",
      content: `MEVCUT SİSTEM ANALİZİ\n${scenario.company} — ${scenario.title}\nTarih: ${new Date().toLocaleDateString("tr-TR")}\n\n${"═".repeat(44)}\n1. MEVCUT DURUM\n${"═".repeat(44)}\n\n${scenario.brief}\n\n${"═".repeat(44)}\n2. TESPİT EDİLEN SORUNLAR\n${"═".repeat(44)}\n\n• Manuel süreçler toplam iş yükünün %40'ını oluşturmaktadır.\n• Departmanlar arası veri akışında tutarsızlıklar mevcuttur.\n• Raporlama araçları güncel iş ihtiyaçlarını karşılamamaktadır.\n\n${"═".repeat(44)}\n3. TAVSİYELER\n${"═".repeat(44)}\n\n${scenario.objectives.map((o, i) => `${i + 1}. ${o}`).join("\n")}\n\n© Analistin İş Günü — Simülasyon Belgesi`,
    },
    {
      title: "Paydaş Haritası",
      size: "CSV • Dün 16:00",
      filename: "paydas-haritasi.csv",
      content: `PAYDAŞ HARİTASI — ${scenario.company}\nAd;Rol;Etki;İlgi;Öncelik;Beklenti\n${scenario.npcIds
        .map((id, i) => {
          const npc = allNPCs[id];
          if (!npc) return "";
          const e = ["Yüksek", "Orta", "Yüksek", "Düşük"][i % 4];
          const g = ["Yüksek", "Yüksek", "Orta", "Düşük"][i % 4];
          const p = ["Kritik", "Önemli", "Kritik", "Normal"][i % 4];
          return `${npc.name};${npc.role};${e};${g};${p};Hızlı ve net sonuç`;
        })
        .filter(Boolean)
        .join("\n")}\n\n© Analistin İş Günü — Simülasyon Belgesi`,
    },
    {
      title: "Geçmiş Sprint Notları",
      size: "TXT • 3 gün önce",
      filename: "sprint-notlari.txt",
      content: `GEÇMİŞ SPRİNT NOTLARI — ${scenario.company}\n\nSPRİNT 12\n✓ Veri modeli tasarımı onaylandı\n✓ Paydaş görüşmeleri tamamlandı (3/4)\n✗ UAT — bloker: kaynak eksikliği\n\nSPRİNT 13\n✓ UAT tamamlandı — 3 kritik hata\n✓ Hata düzeltmeleri (2/3)\n⚠ Zaman planı %15 gerisinde\n\nSPRİNT 14 (Mevcut)\n→ ${scenario.objectives[0]}\n→ ${scenario.objectives[1] ?? "Paydaş iletişimi"}\n! Bloker: ${scenario.brief.split(".")[0]}.\n\n© Analistin İş Günü — Simülasyon Belgesi`,
    },
  ];

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background-warm font-sans text-on-surface">
      {/* TOP BAR */}
      <header className="z-20 flex h-14 flex-shrink-0 items-center justify-between border-b border-border-soft bg-background-warm px-5">
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="font-serif text-lg font-semibold italic tracking-tight text-primary"
          >
            Analistin İş Günü
          </Link>
          <span className="text-xs font-bold tabular-nums text-primary">
            {mm}:{ss}
          </span>
        </div>

        <div className="max-w-lg flex-1 px-10">
          <div className="mb-1 flex justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant">
              GÜN İLERLEMESİ
            </span>
            <span className="text-[10px] font-semibold text-on-surface-variant">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-soft">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/simulasyon/${scenarioId}/${levelId}`}
            className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant transition-colors hover:text-primary"
          >
            Çık
          </Link>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
            A
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex flex-1 overflow-hidden">
        {/* LEFT: INBOX */}
        <aside className="flex w-72 flex-shrink-0 flex-col overflow-hidden border-r border-border-soft bg-background-tint">
          <div className="flex items-center justify-between border-b border-border-soft bg-white/40 px-5 py-3.5">
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              GELEN KUTUSU
            </h2>
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
              {inbox.filter((m) => m.isNew).length} YENİ
            </span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {inbox.map((msg, i) => {
              const isOpen = activeMsg === i;
              const color = npcColors[msg.npcId] ?? "#32533B";
              const history = histories[i] ?? [];
              const isStreaming = streamingIdx === i;

              return (
                <div
                  key={i}
                  className={`border-b border-border-soft ${isOpen ? "bg-white" : msg.isNew ? "bg-white/70" : "opacity-75"}`}
                >
                  {/* Message header */}
                  <button
                    onClick={() => openMessage(i)}
                    className="relative w-full p-4 text-left transition-colors hover:bg-white/80"
                  >
                    {msg.isNew && (
                      <div
                        className="absolute bottom-0 left-0 top-0 w-1 rounded-r"
                        style={{ backgroundColor: color }}
                      />
                    )}
                    <div className="mb-1.5 flex items-center gap-3 pl-1">
                      <div
                        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: color }}
                      >
                        {msg.name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-xs font-bold ${msg.isNew ? "text-primary" : "text-on-surface-variant"}`}
                        >
                          {msg.name}
                        </p>
                        <p className="text-[10px] text-on-surface-variant">{msg.time}</p>
                      </div>
                      <span className="text-[10px] text-on-surface-variant">
                        {isOpen ? "▲" : "▼"}
                      </span>
                    </div>
                    <p className="mb-0.5 pl-1 text-xs font-semibold text-on-surface">
                      {msg.subject}
                    </p>
                    {!isOpen && (
                      <p className="line-clamp-1 pl-1 text-[11px] text-on-surface-variant">
                        {msg.opening}
                      </p>
                    )}
                  </button>

                  {/* Chat thread */}
                  {isOpen && (
                    <div className="border-t border-border-soft">
                      <div className="max-h-64 space-y-3 overflow-y-auto px-3 py-3">
                        {history.map((m, j) => (
                          <div
                            key={j}
                            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                                m.role === "user"
                                  ? "rounded-br-sm bg-primary text-white"
                                  : "rounded-bl-sm border border-border-soft bg-background-tint text-on-surface"
                              }`}
                            >
                              {m.content}
                            </div>
                          </div>
                        ))}
                        {isStreaming && streamingText && (
                          <div className="flex justify-start">
                            <div className="max-w-[85%] rounded-lg rounded-bl-sm border border-border-soft bg-background-tint px-3 py-2 text-xs leading-relaxed text-on-surface">
                              {streamingText}
                              <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-primary" />
                            </div>
                          </div>
                        )}
                        {isStreaming && !streamingText && (
                          <div className="flex justify-start">
                            <div className="rounded-lg rounded-bl-sm border border-border-soft bg-background-tint px-3 py-2 text-xs italic text-on-surface-variant">
                              Yazıyor…
                            </div>
                          </div>
                        )}
                        <div ref={chatBottomRef} />
                      </div>

                      {/* Chat input */}
                      <div className="flex gap-2 px-3 pb-3">
                        <input
                          type="text"
                          value={inputs[i] ?? ""}
                          onChange={(e) => setInputs((prev) => ({ ...prev, [i]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && sendNPCMessage(i)}
                          placeholder="Yanıtla…"
                          disabled={isStreaming}
                          className="flex-1 rounded-lg border border-border-soft bg-white px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                        />
                        <button
                          onClick={() => sendNPCMessage(i)}
                          disabled={isStreaming || !(inputs[i] ?? "").trim()}
                          className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-light disabled:opacity-40"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER: TASK */}
        <section className="flex flex-1 flex-col overflow-hidden bg-background-warm">
          <div className="flex-shrink-0 border-b border-border-soft bg-white/40 px-8 py-4">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                AKTİF GÖREV
              </span>
              <span className="text-xs text-on-surface-variant">• {level.label}</span>
            </div>
            <h1 className="font-serif text-2xl font-semibold italic text-primary">
              {scenario.title}
            </h1>
          </div>

          <div className="flex flex-shrink-0 gap-6 border-b border-border-soft bg-white/30 px-8">
            {(["brief", "dokumanlar", "yazma"] as Tab[]).map((id) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`border-b-2 py-3 text-sm font-semibold capitalize transition-colors ${
                  tab === id
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-primary"
                }`}
              >
                {id === "brief" ? "Brief" : id === "dokumanlar" ? "Dokümanlar" : "Yazma Alanı"}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto bg-white/10 p-8">
            <div className="mx-auto max-w-2xl">
              {/* BRIEF */}
              {tab === "brief" && (
                <div className="space-y-6">
                  <p className="font-serif text-base italic leading-relaxed text-on-surface-variant">
                    {scenario.brief}
                  </p>
                  <div className="rounded-r-lg border-l-4 border-primary bg-background-tint p-5">
                    <p className="mb-3 font-sans text-xs font-bold uppercase tracking-[0.15em] text-secondary">
                      TEMEL HEDEFLER
                    </p>
                    <ul className="space-y-2">
                      {scenario.objectives.map((obj, i) => (
                        <li key={i} className="flex gap-2 text-sm text-on-surface-variant">
                          <span className="font-bold text-primary">{i + 1}.</span>
                          {obj}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-3 font-sans text-xs font-bold uppercase tracking-[0.15em] text-secondary">
                      BEKLENEN ÇIKTILAR
                    </p>
                    <ul className="space-y-2">
                      {scenario.deliverables.map((d, i) => (
                        <li key={i} className="flex gap-2 text-sm text-on-surface-variant">
                          <span className="text-primary">→</span>
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => setTab("yazma")}
                    className="text-sm font-semibold text-primary transition-colors hover:text-primary-light"
                  >
                    Yazmaya başla →
                  </button>
                </div>
              )}

              {/* DÖKÜMANLAR */}
              {tab === "dokumanlar" && (
                <div className="space-y-4">
                  <p className="mb-6 font-sans text-xs font-bold uppercase tracking-[0.15em] text-secondary">
                    MEVCUT BELGELER
                  </p>
                  {docs.map((doc) => (
                    <div
                      key={doc.title}
                      className="flex items-center justify-between rounded-lg border border-border-soft bg-white p-4 transition-shadow hover:shadow-sm"
                    >
                      <div>
                        <p className="font-sans text-sm font-semibold text-on-surface">
                          {doc.title}
                        </p>
                        <p className="mt-0.5 font-sans text-xs text-on-surface-variant">
                          {doc.size}
                        </p>
                      </div>
                      <button
                        onClick={() => downloadDoc(doc.content, doc.filename)}
                        className="rounded-md px-3 py-1.5 font-sans text-xs font-semibold text-primary transition-colors hover:bg-primary/5 hover:text-primary-light"
                      >
                        İndir ↓
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* YAZMA ALANI */}
              {tab === "yazma" && (
                <div>
                  {evalResult ? (
                    /* ── Evaluation Result Screen ── */
                    <div className="space-y-6">
                      <div className="py-6 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                          <svg
                            className="h-7 w-7 text-primary"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <h2 className="mb-1 font-serif text-2xl font-semibold italic text-on-surface">
                          Değerlendirme Tamamlandı
                        </h2>
                        <p className="font-sans text-sm text-on-surface-variant">
                          {evalResult.genel_yorum}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {[
                          {
                            key: "analitik",
                            label: "Analitik",
                            score: evalResult.analitik * 10,
                            note: evalResult.analitik_aciklama,
                          },
                          {
                            key: "paydas",
                            label: "Paydaş Yönetimi",
                            score: evalResult.paydas * 10,
                            note: evalResult.paydas_aciklama,
                          },
                          {
                            key: "oncelik",
                            label: "Önceliklendirme",
                            score: evalResult.oncelik * 10,
                            note: evalResult.oncelik_aciklama,
                          },
                          {
                            key: "iletisim",
                            label: "İletişim",
                            score: evalResult.iletisim * 10,
                            note: evalResult.iletisim_aciklama,
                          },
                        ].map((m) => (
                          <div
                            key={m.key}
                            className="rounded-lg border border-border-soft bg-background-tint p-4"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-sans text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                                {m.label}
                              </span>
                              <span className="text-sm font-bold text-primary">
                                {m.score / 10}/10
                              </span>
                            </div>
                            <div className="mb-2 h-1.5 w-full rounded-full bg-border-soft">
                              <div
                                className="h-full rounded-full bg-primary transition-all duration-1000"
                                style={{ width: `${m.score}%` }}
                              />
                            </div>
                            <p className="font-sans text-xs leading-relaxed text-on-surface-variant">
                              {m.note}
                            </p>
                          </div>
                        ))}
                      </div>

                      {evalResult.guclu_yonler.length > 0 && (
                        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                          <p className="mb-2 font-sans text-xs font-bold uppercase tracking-wide text-primary">
                            Güçlü Yönler
                          </p>
                          <ul className="space-y-1">
                            {evalResult.guclu_yonler.map((g) => (
                              <li key={g} className="flex gap-2 text-xs text-on-surface-variant">
                                <span className="text-primary">✓</span>
                                {g}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {evalResult.gelistirilecek_yonler.length > 0 && (
                        <div className="rounded-lg border border-secondary/20 bg-secondary/5 p-4">
                          <p className="mb-2 font-sans text-xs font-bold uppercase tracking-wide text-secondary">
                            Geliştirilecek Yönler
                          </p>
                          <ul className="space-y-1">
                            {evalResult.gelistirilecek_yonler.map((g) => (
                              <li key={g} className="flex gap-2 text-xs text-on-surface-variant">
                                <span className="text-secondary">→</span>
                                {g}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <Link
                        href="/simulasyon"
                        className="block rounded-lg bg-primary py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-light"
                      >
                        Yeni Senaryo Seç
                      </Link>
                    </div>
                  ) : evaluating ? (
                    <div className="py-20 text-center">
                      <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                      <p className="font-serif text-lg italic text-on-surface-variant">
                        Analizin değerlendiriliyor…
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="mb-4 font-sans text-xs font-bold uppercase tracking-[0.15em] text-secondary">
                        {scenario.deliverables[0]}
                      </p>
                      <textarea
                        className="w-full resize-none rounded-lg border border-border-soft bg-white p-5 font-sans text-sm leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                        rows={16}
                        placeholder="Analizini burada yaz. Bulgularını, önerilerini ve öncelik sıranı net şekilde ifade et…"
                        value={deliverable}
                        onChange={(e) => setDeliverable(e.target.value)}
                      />
                      <p className="mt-2 text-right font-sans text-xs text-on-surface-variant">
                        {deliverable.length} karakter
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-shrink-0 items-center justify-between border-t border-border-soft bg-white/60 px-8 py-3.5 backdrop-blur-md">
            <span className="text-xs italic text-on-surface-variant">
              {deliverable.length > 0
                ? `${deliverable.length} karakter`
                : "Henüz bir şey yazılmadı"}
            </span>
            <div className="flex gap-3">
              <button
                onClick={() => setTab("yazma")}
                className="rounded-lg border border-primary px-5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-background-tint"
              >
                Taslağı Kaydet
              </button>
              <button
                disabled={deliverable.trim().length < 30 || evaluating || !!evalResult}
                onClick={submitEvaluation}
                className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white shadow-md shadow-primary/20 transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-40"
              >
                {evaluating ? "Değerlendiriliyor…" : "Analizi Bitir →"}
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT: PERFORMANCE */}
        <aside className="flex w-72 flex-shrink-0 flex-col overflow-hidden border-l border-border-soft bg-background-tint">
          <div className="flex items-center justify-between border-b border-border-soft bg-white/40 px-5 py-3.5">
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              PERFORMANS
            </h2>
          </div>

          <div className="grid flex-shrink-0 grid-cols-2 gap-2.5 p-4">
            <ScoreGauge
              score={evalResult ? evalResult.analitik * 10 : 0}
              label="ANALİTİK"
              color="#4A6B52"
            />
            <ScoreGauge
              score={evalResult ? evalResult.paydas * 10 : 0}
              label="PAYDAŞ"
              color="#8e4d31"
            />
            <ScoreGauge
              score={evalResult ? evalResult.oncelik * 10 : 0}
              label="ÖNCELİK"
              color="#4A6B52"
            />
            <ScoreGauge
              score={evalResult ? evalResult.iletisim * 10 : 0}
              label="İLETİŞİM"
              color="#4A6B52"
            />
          </div>

          <div className="flex flex-1 flex-col overflow-hidden px-4 pb-4">
            <p className="mb-3 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
              CANLI GERİ BİLDİRİM
            </p>
            <div className="flex-1 space-y-2.5 overflow-y-auto">
              {feedbackItems.map((f, i) => (
                <div
                  key={i}
                  className={`rounded-lg border-l-4 bg-white/50 p-3 text-xs leading-relaxed ${
                    f.type === "positive"
                      ? "border-primary"
                      : f.type === "warning"
                        ? "border-secondary"
                        : "border-border-soft"
                  }`}
                >
                  <p
                    className={`mb-1 font-bold ${f.type === "positive" ? "text-primary" : f.type === "warning" ? "text-secondary" : "text-on-surface-variant"}`}
                  >
                    {f.title}
                  </p>
                  <p className="text-on-surface-variant">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      <footer className="flex h-7 flex-shrink-0 items-center justify-center border-t border-border-soft bg-background-warm">
        <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
          © 2026 ANALİSTİN İŞ GÜNÜ • SIMULATION ACTIVE
        </p>
      </footer>
    </div>
  );
}

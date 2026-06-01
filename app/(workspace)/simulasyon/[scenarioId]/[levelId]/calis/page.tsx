"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getScenario, levels, type Scenario } from "@/lib/scenarios";
import { allNPCs, type NPC } from "@/lib/npcs";
import { notFound } from "next/navigation";
import type { EvaluationResult } from "@/lib/ai/evaluator";
import type { AdminScenario, Artefact, ArtefactType, TimelineBlock } from "@/types/admin";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getDocs, limit, query, where } from "firebase/firestore";
import { scenariosCollection } from "@/lib/firebase";
import { ArtefactModal } from "@/components/workspace/ArtefactModal";
import OnboardingTour from "@/components/simulation/OnboardingTour";
import StatusBox from "@/components/simulation/StatusBox";

// ── Types ──────────────────────────────────────────────────────────────────

type Tab = "brief" | "dokumanlar" | "yazma";
type MobileTab = "mail" | "gorev";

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

type ActionEntryType = "escalate" | "create_task" | "ask_coach";

interface ActionEntry {
  id: string;
  type: ActionEntryType;
  mailId: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

interface CreatedTask {
  id: string;
  title: string;
  description: string;
  assignee: string;
  mailId: string;
  timestamp: number;
}

interface CoachMessage {
  id: string;
  question: string;
  response?: string;
  isProactive?: boolean;
  mailId: string;
  timestamp: number;
}

const COACH_HAKS: Record<"stajyer" | "mid" | "senior", number> = {
  stajyer: Infinity,
  mid: 5,
  senior: 2,
};

// Saniye cinsinden idle eşiği — senior'da proaktif yok (0 = devre dışı)
const PROACTIVE_DELAY: Record<"stajyer" | "mid" | "senior", number> = {
  stajyer: 30,
  mid: 60,
  senior: 0,
};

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
  const levelKey = (levelId === "mid-level" ? "mid" : levelId) as "stajyer" | "mid" | "senior";

  const staticScenario = getScenario(scenarioId);
  const level = levels.find((l) => l.id === levelId);

  const [loading, setLoading] = useState(!staticScenario);
  const [fsScenario, setFsScenario] = useState<Scenario | null>(null);
  const [fsNPCs, setFsNPCs] = useState<Record<string, NPC> | null>(null);
  const [fsBlocks, setFsBlocks] = useState<TimelineBlock[]>([]);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (staticScenario) return;
    async function load() {
      try {
        const snap = await getDocs(
          query(scenariosCollection, where("slug", "==", scenarioId), limit(1))
        );
        if (snap.empty) {
          setMissing(true);
          return;
        }
        const data = { ...snap.docs[0].data(), id: snap.docs[0].id } as AdminScenario;

        const npcsMap: Record<string, NPC> = {};
        for (const npc of data.npcs ?? []) {
          npcsMap[npc.id] = {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            id: npc.id as any,
            name: npc.name,
            role: npc.role,
            avatar: npc.avatar?.color ?? "",
            personality: npc.personality,
            tone: npc.tone,
            typical_phrases: npc.typicalPhrases ?? [],
            system_prompt: npc.systemPrompt,
          };
        }
        setFsNPCs(npcsMap);

        const lc = data.levels?.[levelKey];
        const adapted: Scenario = {
          id: data.id,
          sector: data.sector,
          title: data.title,
          description: data.description ?? "",
          difficulty: "ORTA SEVİYE",
          duration: `~${data.estimatedDuration?.[levelKey] ?? 45} dk`,
          gradient: "",
          label: data.sector,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          npcIds: (data.npcs ?? []).map((n) => n.id) as any,
          brief: lc?.briefing ?? data.description ?? "",
          objectives: lc?.objective ? [lc.objective] : [],
          deliverables: lc?.deliverable?.title ? [lc.deliverable.title] : [],
          time: "",
          company: data.company?.name ?? "",
        };
        setFsScenario(adapted);

        const rawBlocks = (lc?.blocks ?? [])
          .filter((b) => b.type === "email" && b.content.npcId)
          .sort((a, b) => a.order - b.order);
        setFsBlocks(rawBlocks);
      } catch (e) {
        console.error("[CalisPage] Firestore fetch failed:", e);
        setMissing(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [scenarioId, levelKey, staticScenario]);

  if (!level) return notFound();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-warm">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#32533B] border-t-transparent" />
      </div>
    );
  }
  if (missing) return notFound();

  const scenario = staticScenario ?? fsScenario;
  if (!scenario) return notFound();

  const npcLookup = fsNPCs ?? allNPCs;

  const npcColors: Record<string, string> = {
    "ahmet-pm": "#32533B",
    "selin-dev": "#4A6B52",
    "mert-data": "#8e4d31",
    "hakan-musteri": "#2D3A2E",
    ...Object.fromEntries(
      Object.entries(fsNPCs ?? {}).map(([id, npc]) => [id, npc.avatar || "#32533B"])
    ),
  };

  const scenarioNPCs = scenario.npcIds.map((id) => npcLookup[id]).filter(Boolean);

  const inbox: InboxItem[] =
    fsBlocks.length > 0
      ? fsBlocks.map((block, i) => ({
          npcId: block.content.npcId!,
          name: npcLookup[block.content.npcId!]?.name ?? "Ekip Üyesi",
          subject: block.content.subject ?? "Mesaj",
          opening: block.content.body,
          time: block.triggerDelay === 0 ? "Az önce" : `${block.triggerDelay} dk`,
          isNew: i < 2,
        }))
      : scenarioNPCs.map((npc, i) => ({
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
      levelKey={levelKey}
      blocks={fsBlocks}
      customNPCs={fsNPCs ?? undefined}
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
  levelKey,
  blocks,
  customNPCs,
}: {
  scenario: NonNullable<ReturnType<typeof getScenario>>;
  level: NonNullable<ReturnType<typeof levels.find>>;
  npcColors: Record<string, string>;
  inbox: InboxItem[];
  scenarioId: string;
  levelId: string;
  levelKey: "stajyer" | "mid" | "senior";
  blocks: TimelineBlock[];
  customNPCs?: Record<string, NPC>;
}) {
  // ── Core state ────────────────────────────────────────────────────
  const [tab, setTab] = useState<Tab>("yazma");
  const [briefCollapsed, setBriefCollapsed] = useState(false);
  const [deliverable, setDeliverable] = useState("");
  const [activeMsg, setActiveMsg] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // ── Mobile state ──────────────────────────────────────────────────
  const [mobileTab, setMobileTab] = useState<MobileTab>("mail");
  const [mailView, setMailView] = useState<"list" | "thread">("list");
  const [isMobile, setIsMobile] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const mobileMailRef = useRef<HTMLDivElement>(null);

  // ── Chat state ────────────────────────────────────────────────────
  const [histories, setHistories] = useState<Record<number, ChatMessage[]>>({});
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [streamingIdx, setStreamingIdx] = useState<number | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // ── Evaluation state ──────────────────────────────────────────────
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [sampleSolution, setSampleSolution] = useState<string | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<
    { type: "positive" | "warning" | "info"; title: string; text: string }[]
  >([
    {
      type: "info",
      title: "Simülasyon başladı",
      text: "Gelen kutunu kontrol et ve öncelikli mesajları belirle.",
    },
  ]);

  // ── Action tracking ────────────────────────────────────────────────
  const [actionLog, setActionLog] = useState<ActionEntry[]>([]);
  const [coachHakki, setCoachHakki] = useState<number>(COACH_HAKS[levelKey]);
  const [createdTasks, setCreatedTasks] = useState<CreatedTask[]>([]);
  const [escalatedMails, setEscalatedMails] = useState<
    Record<number, { target: string; reason: string; timestamp: number }[]>
  >({});
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [createdTasksOpen, setCreatedTasksOpen] = useState(true);

  // ── Coach state ────────────────────────────────────────────────────
  const [coachLoading, setCoachLoading] = useState(false);
  const [proactiveBlocked, setProactiveBlocked] = useState(false);
  const [manualCoachInput, setManualCoachInput] = useState("");
  const lastActionRef = useRef<number>(Date.now());

  // ── Modal state ────────────────────────────────────────────────────
  const [escaleModalIdx, setEscaleModalIdx] = useState<number | null>(null);
  const [escaleTarget, setEscaleTarget] = useState("");
  const [escaleReason, setEscaleReason] = useState("");
  const [taskModalIdx, setTaskModalIdx] = useState<number | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const coachSectionRef = useRef<HTMLDivElement>(null);

  // ── Timer ─────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Proaktif coach idle timer ──────────────────────────────────────
  useEffect(() => {
    const delay = PROACTIVE_DELAY[levelKey];
    if (delay === 0) return; // senior'da devre dışı

    const t = setInterval(() => {
      if (proactiveBlocked) return;
      if (coachHakki <= 0) return;
      const idleSecs = (Date.now() - lastActionRef.current) / 1000;
      if (idleSecs < delay) return;

      setProactiveBlocked(true);
      callCoachAPI({ isProactive: true });
    }, 5000); // Her 5 saniyede kontrol et

    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelKey, proactiveBlocked, coachHakki]);

  // ── Coach API çağrısı ──────────────────────────────────────────────
  async function callCoachAPI({
    isProactive,
    userQuestion,
    mailIdx,
  }: {
    isProactive: boolean;
    userQuestion?: string;
    mailIdx?: number;
  }) {
    setCoachLoading(true);
    const openMail =
      mailIdx !== undefined ? inbox[mailIdx] : activeMsg !== null ? inbox[activeMsg] : null;

    try {
      const res = await fetch("/api/coach/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId,
          brief: scenario.brief,
          objective: scenario.objectives.join("\n"),
          level: levelKey,
          openMailName: openMail?.name,
          openMailSubject: openMail?.subject,
          openMailBody: openMail?.opening,
          userReply: deliverable,
          actionLog,
          elapsed,
          userQuestion,
          isProactive,
        }),
      });
      const data = (await res.json()) as { response: string };
      const msgId = `${Date.now()}-${Math.random()}`;
      setCoachMessages((prev) => [
        ...prev,
        {
          id: msgId,
          question: userQuestion ?? "",
          response: data.response,
          isProactive,
          mailId: openMail?.npcId ?? "",
          timestamp: Date.now(),
        },
      ]);
    } catch {
      // ignore
    } finally {
      setCoachLoading(false);
    }
  }

  // ── Aksiyon sonrası idle timer sıfırla ────────────────────────────
  function resetIdleTimer() {
    lastActionRef.current = Date.now();
    setProactiveBlocked(false);
  }

  // ── Fetch level documents from Firestore on mount ────────────────
  useEffect(() => {
    async function fetchDocuments() {
      try {
        const snap = await getDocs(query(scenariosCollection, where("slug", "==", scenarioId)));
        if (snap.empty) return;
        const data = snap.docs[0].data();
        const levelKey = levelId === "mid-level" ? "mid" : (levelId as "stajyer" | "senior");
        const docs = data.levels[levelKey]?.documents as Artefact[] | undefined;
        if (docs && docs.length > 0) setLevelDocuments(docs);
      } catch {
        // silently ignore
      }
    }
    fetchDocuments();
  }, [scenarioId, levelId]);

  // ── Fetch sample solution from Firestore when eval completes ──────
  useEffect(() => {
    if (!evalResult) return;
    async function fetchSampleSolution() {
      try {
        const snap = await getDocs(query(scenariosCollection, where("slug", "==", scenarioId)));
        if (snap.empty) return;
        const data = snap.docs[0].data();
        const levelKey = levelId === "mid-level" ? "mid" : (levelId as "stajyer" | "senior");
        const tmpl = data.levels[levelKey]?.deliverable?.template;
        if (tmpl) setSampleSolution(tmpl);
      } catch {
        // silently ignore — comparison section simply won't render
      }
    }
    fetchSampleSolution();
  }, [evalResult, scenarioId, levelId]);

  // ── Responsive detection ──────────────────────────────────────────
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ── Toast auto-dismiss ────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const progress = Math.min(Math.round((deliverable.length / 400) * 100), 100);
  const unreadCount = inbox.filter((m) => m.isNew).length;

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [histories, streamingText]);

  // ── Open inbox message ────────────────────────────────────────────
  function openMessage(idx: number) {
    if (!histories[idx]) {
      setHistories((h) => ({ ...h, [idx]: [{ role: "npc", content: inbox[idx].opening }] }));
    }
    if (isMobile) {
      setActiveMsg(idx);
      setMobileTab("mail");
      setMailView("thread");
      mobileMailRef.current?.scrollTo(0, 0);
    } else {
      setActiveMsg((prev) => (prev === idx ? null : idx));
    }
    resetIdleTimer();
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
    resetIdleTimer();
    setStreamingText("");

    try {
      const npcData = npcLookup[inbox[idx].npcId];
      const res = await fetch("/api/npc/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          npcId: inbox[idx].npcId,
          npcSystemPrompt: npcData?.system_prompt,
          npcName: npcData?.name,
          npcRole: npcData?.role,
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

      // JSON response (non-streaming)
      const data = await res.json();
      setStreamingIdx(null);
      if (data.error) {
        addFeedback("warning", `${inbox[idx].name} yanıtlayamadı`, data.error);
        return;
      }
      const reply = data.response ?? "—";
      setHistories((h) => ({
        ...h,
        [idx]: [...(h[idx] ?? []), { role: "npc", content: reply }],
      }));
      addFeedback("positive", `${inbox[idx].name} yanıtladı`, "Paydaşla iletişim kuruldu.");
      return;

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
          actionLog,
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

  // ── Artefact state ────────────────────────────────────────────────
  const [levelDocuments, setLevelDocuments] = useState<Artefact[]>([]);
  const [activeArtefact, setActiveArtefact] = useState<Artefact | null>(null);

  // ── Action handlers ───────────────────────────────────────────────
  const npcLookup = customNPCs ?? allNPCs;
  const scenarioNPCs = scenario.npcIds.map((id) => npcLookup[id]).filter(Boolean);

  function showToast(msg: string) {
    setToast(msg);
  }

  function handleEskaleEt(idx: number) {
    setEscaleModalIdx(idx);
    setEscaleTarget("");
    setEscaleReason("");
  }

  function handleEskaleSubmit() {
    const idx = escaleModalIdx!;
    const entry: ActionEntry = {
      id: `${Date.now()}-${Math.random()}`,
      type: "escalate",
      mailId: inbox[idx].npcId,
      timestamp: Date.now(),
      payload: { target: escaleTarget, reason: escaleReason },
    };
    setActionLog((prev) => [...prev, entry]);
    setEscalatedMails((prev) => ({
      ...prev,
      [idx]: [
        ...(prev[idx] ?? []),
        { target: escaleTarget, reason: escaleReason, timestamp: Date.now() },
      ],
    }));
    setEscaleModalIdx(null);
    resetIdleTimer();
    showToast(`${escaleTarget}'e eskale edildi`);
    addFeedback("info", "Eskale edildi", `${inbox[idx].name} konusu ${escaleTarget}'e iletildi.`);
  }

  function handleGorevOlustur(idx: number) {
    setTaskModalIdx(idx);
    setTaskTitle("");
    setTaskDescription("");
    setTaskAssignee("");
  }

  function handleTaskSubmit() {
    const idx = taskModalIdx!;
    const now = Date.now();
    const task: CreatedTask = {
      id: `${now}-${Math.random()}`,
      title: taskTitle.trim(),
      description: taskDescription.trim(),
      assignee: taskAssignee,
      mailId: inbox[idx].npcId,
      timestamp: now,
    };
    const entry: ActionEntry = {
      id: `${now}-${Math.random()}`,
      type: "create_task",
      mailId: inbox[idx].npcId,
      timestamp: now,
      payload: {
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        assignee: taskAssignee,
      },
    };
    setCreatedTasks((prev) => [...prev, task]);
    setActionLog((prev) => [...prev, entry]);
    setTaskModalIdx(null);
    resetIdleTimer();
    showToast(`Görev oluşturuldu: ${taskTitle.trim()}`);
    addFeedback(
      "positive",
      "Görev oluşturuldu",
      `"${taskTitle.trim()}" görevi ${taskAssignee}'e atandı.`
    );
  }

  function handleBilgiIste(idx: number) {
    const firstName = inbox[idx].name.split(" ")[0];
    const template = `Merhaba ${firstName},\n\nKonuyu netleştirmek için şu bilgilere ihtiyacım var:\n1. \n2. \n3. `;
    const current = inputs[idx] ?? "";
    if (current.trim()) {
      if (window.confirm("Mevcut metin silinecek, devam edilsin mi?")) {
        setInputs((prev) => ({ ...prev, [idx]: template }));
      }
    } else {
      setInputs((prev) => ({ ...prev, [idx]: template }));
    }
  }

  function handleCoachaSor(idx: number) {
    if (coachHakki <= 0) return;
    const msg = inbox[idx];
    const preview = msg.opening.length > 80 ? msg.opening.slice(0, 80) + "…" : msg.opening;
    const question = `${msg.name} şunu yazdı: "${preview}". Bu maile nasıl yaklaşmalıyım?`;
    const entry: ActionEntry = {
      id: `${Date.now()}-${Math.random()}`,
      type: "ask_coach",
      mailId: msg.npcId,
      timestamp: Date.now(),
      payload: {},
    };
    setActionLog((prev) => [...prev, entry]);
    if (coachHakki !== Infinity) setCoachHakki((prev) => prev - 1);
    resetIdleTimer();
    callCoachAPI({ isProactive: false, userQuestion: question, mailIdx: idx });
    if (isMobile) {
      setMobileTab("gorev");
      setCoachOpen(true);
      setTimeout(() => coachSectionRef.current?.scrollIntoView({ behavior: "smooth" }), 150);
    }
  }

  function handleCoachManual() {
    const q = manualCoachInput.trim();
    if (!q || coachHakki <= 0 || coachLoading) return;
    setManualCoachInput("");
    if (coachHakki !== Infinity) setCoachHakki((prev) => prev - 1);
    resetIdleTimer();
    const entry: ActionEntry = {
      id: `${Date.now()}-${Math.random()}`,
      type: "ask_coach",
      mailId: "",
      timestamp: Date.now(),
      payload: { question: q },
    };
    setActionLog((prev) => [...prev, entry]);
    callCoachAPI({ isProactive: false, userQuestion: q });
  }

  // ── Shared performance panel content (used in both desktop right aside and mobile coach section) ──
  const PerformanceContent = () => (
    <>
      <div className="grid grid-cols-2 gap-2.5 p-4">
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
      <div className="px-4 pb-4">
        <p className="mb-3 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
          CANLI GERİ BİLDİRİM
        </p>
        <div className="space-y-2.5">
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

      {/* Coach bölümü */}
      <div ref={coachSectionRef} className="border-t border-border-soft px-4 pb-4 pt-3">
        {/* Başlık + hak sayacı */}
        <div className="mb-3 flex items-center justify-between">
          <p className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            COACH
          </p>
          <span
            className={`rounded-full px-2 py-0.5 font-sans text-[10px] font-bold ${
              coachHakki === Infinity
                ? "bg-primary/10 text-primary"
                : coachHakki > 0
                  ? "bg-primary/10 text-primary"
                  : "bg-border-soft text-on-surface-variant"
            }`}
          >
            {coachHakki === Infinity ? "∞ hak" : `${coachHakki} hak`}
          </span>
        </div>

        {/* Coach mesaj geçmişi */}
        <div className="mb-3 space-y-2.5">
          {coachMessages.length === 0 && !coachLoading && (
            <p className="font-sans text-xs italic text-on-surface-variant">
              {levelKey === "senior"
                ? "Hazırsın. Gerektiğinde sor."
                : "Mail'den \"Coach'a Sor\" butonunu kullan veya aşağıya yaz."}
            </p>
          )}
          {coachMessages.map((cm) => (
            <div
              key={cm.id}
              className={`rounded-lg border p-2.5 ${
                cm.isProactive
                  ? "animate-pulse-once border-amber-200 bg-amber-50"
                  : "border-primary/20 bg-primary/5"
              }`}
              style={cm.isProactive ? { animation: "coachPulse 2s ease-out forwards" } : undefined}
            >
              {cm.isProactive ? (
                <p className="mb-1 flex items-center gap-1 font-sans text-[10px] font-bold text-amber-700">
                  <span>✦</span> Coach önerisi
                </p>
              ) : cm.question ? (
                <p className="mb-1 font-sans text-[10px] font-bold text-primary">
                  Sen: {cm.question.length > 60 ? cm.question.slice(0, 60) + "…" : cm.question}
                </p>
              ) : null}
              {cm.response ? (
                <p className="font-sans text-xs leading-relaxed text-on-surface-variant">
                  {cm.response}
                </p>
              ) : (
                <p className="flex items-center gap-1.5 font-sans text-xs italic text-on-surface-variant">
                  <span
                    className="inline-block h-3 w-3 rounded-full border border-primary border-t-transparent"
                    style={{ animation: "spin .7s linear infinite" }}
                  />
                  Düşünüyor…
                </p>
              )}
            </div>
          ))}
          {coachLoading && coachMessages.every((m) => m.response) && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-2.5">
              <p className="flex items-center gap-1.5 font-sans text-xs italic text-on-surface-variant">
                <span
                  className="inline-block h-3 w-3 rounded-full border border-primary border-t-transparent"
                  style={{ animation: "spin .7s linear infinite" }}
                />
                Düşünüyor…
              </p>
            </div>
          )}
        </div>

        {/* Manuel soru kutusu */}
        {coachHakki > 0 && (
          <div className="flex gap-1.5">
            <input
              type="text"
              value={manualCoachInput}
              onChange={(e) => setManualCoachInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCoachManual()}
              placeholder="Coach'a sor…"
              disabled={coachLoading}
              className="flex-1 rounded-lg border border-border-soft bg-white px-2.5 py-1.5 font-sans text-xs outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
            />
            <button
              onClick={handleCoachManual}
              disabled={coachLoading || !manualCoachInput.trim()}
              className="rounded-lg bg-primary px-2.5 py-1.5 font-sans text-xs font-bold text-white transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-40"
            >
              →
            </button>
          </div>
        )}
        {coachHakki === 0 && (
          <p className="font-sans text-xs italic text-on-surface-variant">
            Tüm coach haklarını kullandın.
          </p>
        )}
      </div>

      <style>{`
        @keyframes coachPulse {
          0%   { box-shadow: 0 0 0 0 rgba(245,158,11,.5); }
          50%  { box-shadow: 0 0 0 6px rgba(245,158,11,.15); }
          100% { box-shadow: 0 0 0 0 rgba(245,158,11,0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background-warm font-sans text-on-surface">
      <OnboardingTour
        scenarioId={scenarioId}
        levelId={levelId}
        brief={scenario.brief}
        objective={scenario.objectives.join("\n")}
        level={levelKey}
      />
      {/* TOP BAR */}
      <header className="z-20 flex h-14 flex-shrink-0 items-center justify-between border-b border-border-soft bg-background-warm px-3 md:px-5">
        <div className="flex items-center gap-3 md:gap-5">
          <Link
            href="/"
            className="font-serif text-base font-semibold italic tracking-tight text-primary md:text-lg"
          >
            Analist Rehberi
          </Link>
          <span id="guide-timer" className="text-xs font-bold tabular-nums text-primary">
            {mm}:{ss}
          </span>
        </div>

        {/* Progress bar — desktop only */}
        <div className="hidden max-w-lg flex-1 px-10 md:block">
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

        <div className="flex items-center gap-2 md:gap-3">
          {/* Mobile progress % */}
          <span className="text-xs font-semibold text-on-surface-variant md:hidden">
            {progress}%
          </span>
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

      {/* MOBILE TAB BAR — hidden on desktop */}
      <div className="z-10 flex h-11 flex-shrink-0 items-stretch border-b border-border-soft bg-background-warm md:hidden">
        {(["mail", "gorev"] as MobileTab[]).map((t) => {
          const label = t === "mail" ? "Mail" : "Görev";
          const isActive = mobileTab === t;
          return (
            <button
              key={t}
              onClick={() => {
                setMobileTab(t);
                mobileMailRef.current?.scrollTo(0, 0);
              }}
              className={`relative flex flex-1 items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
                isActive ? "border-b-2 border-primary text-primary" : "text-on-surface-variant"
              }`}
            >
              {label}
              {t === "mail" && mailView === "list" && unreadCount > 0 && (
                <span className="rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* MAIN */}
      <main className="flex flex-1 overflow-hidden">
        {/* LEFT: INBOX */}
        {/* Desktop: always visible w-72 | Mobile: full-width, only when mobileTab === "gelen" */}
        <aside
          id="guide-inbox"
          className={`flex-shrink-0 flex-col overflow-hidden border-r border-border-soft bg-background-tint ${
            mobileTab === "mail" && mailView === "list" ? "flex w-full" : "hidden"
          } md:flex md:w-72`}
        >
          <div className="flex items-center justify-between border-b border-border-soft bg-white/40 px-5 py-3.5">
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              GELEN KUTUSU
            </h2>
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
              {unreadCount} YENİ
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
                  className={`border-b border-border-soft ${isOpen && !isMobile ? "bg-white" : msg.isNew ? "bg-white/70" : "opacity-75"}`}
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
                        {isOpen && !isMobile ? "▲" : "▼"}
                      </span>
                    </div>
                    <p className="mb-0.5 pl-1 text-xs font-semibold text-on-surface">
                      {msg.subject}
                    </p>
                    {(escalatedMails[i] ?? []).length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1 pl-1">
                        {(escalatedMails[i] ?? []).map((e, ei) => (
                          <span
                            key={ei}
                            className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700"
                          >
                            ↗ Eskale: {e.target.split(" ")[0]}
                          </span>
                        ))}
                      </div>
                    )}
                    {!(isOpen && !isMobile) && (
                      <p className="line-clamp-1 pl-1 text-[11px] text-on-surface-variant">
                        {msg.opening}
                      </p>
                    )}
                  </button>

                  {/* Chat thread — desktop only (mobile shows in Mail tab) */}
                  {isOpen && !isMobile && (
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

                      {/* Quick action chips */}
                      <div
                        id="guide-actions"
                        className="flex gap-1.5 overflow-x-auto border-t border-border-soft px-3 py-2"
                      >
                        <button
                          onClick={() => handleEskaleEt(i)}
                          className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-2.5 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/5"
                        >
                          Eskale Et
                        </button>
                        <button
                          onClick={() => handleGorevOlustur(i)}
                          className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-2.5 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/5"
                        >
                          Görev Oluştur
                        </button>
                        <button
                          onClick={() => handleBilgiIste(i)}
                          className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-2.5 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/5"
                        >
                          Bilgi İste
                        </button>
                        <button
                          onClick={() => handleCoachaSor(i)}
                          disabled={coachHakki <= 0}
                          title={coachHakki <= 0 ? "Coach hakkın bitti" : undefined}
                          className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-2.5 py-1 text-[10px] font-semibold text-primary transition-colors hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Coach&apos;a Sor {coachHakki > 0 ? `(${coachHakki})` : ""}
                        </button>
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

        {/* MOBILE MAIL VIEW — only on mobile when mobileTab === "mail" */}
        <div
          ref={mobileMailRef}
          className={`w-full flex-col overflow-hidden bg-background-warm ${
            mobileTab === "mail" && mailView === "thread" ? "flex" : "hidden"
          } md:hidden`}
        >
          {activeMsg !== null
            ? (() => {
                const msg = inbox[activeMsg];
                const color = npcColors[msg.npcId] ?? "#32533B";
                const history = histories[activeMsg] ?? [];
                const isStreaming = streamingIdx === activeMsg;
                const initials = msg.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("");
                return (
                  <>
                    {/* Header: back + sender */}
                    <div className="flex-shrink-0 border-b border-border-soft bg-white/40 px-4 py-3">
                      <button
                        onClick={() => setMailView("list")}
                        className="mb-2 flex items-center gap-1 text-xs font-semibold text-primary"
                      >
                        ← Geri
                      </button>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-on-surface">{msg.name}</p>
                          <p className="text-xs text-on-surface-variant">
                            {msg.subject} • {msg.time}
                          </p>
                        </div>
                      </div>
                      {(escalatedMails[activeMsg] ?? []).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {(escalatedMails[activeMsg] ?? []).map((e, ei) => (
                            <span
                              key={ei}
                              className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700"
                            >
                              ↗ Eskale edildi: {e.target}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Chat thread */}
                    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                      {history.map((m, j) => (
                        <div
                          key={j}
                          className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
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
                          <div className="max-w-[85%] rounded-lg rounded-bl-sm border border-border-soft bg-background-tint px-3 py-2 text-sm leading-relaxed text-on-surface">
                            {streamingText}
                            <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-primary" />
                          </div>
                        </div>
                      )}
                      {isStreaming && !streamingText && (
                        <div className="flex justify-start">
                          <div className="rounded-lg rounded-bl-sm border border-border-soft bg-background-tint px-3 py-2 text-sm italic text-on-surface-variant">
                            Yazıyor…
                          </div>
                        </div>
                      )}
                      <div ref={chatBottomRef} />
                    </div>

                    {/* Quick action chips */}
                    <div className="flex flex-shrink-0 gap-2 overflow-x-auto border-t border-border-soft px-4 py-2">
                      <button
                        onClick={() => handleEskaleEt(activeMsg)}
                        className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
                      >
                        Eskale Et
                      </button>
                      <button
                        onClick={() => handleGorevOlustur(activeMsg)}
                        className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
                      >
                        Görev Oluştur
                      </button>
                      <button
                        onClick={() => handleBilgiIste(activeMsg)}
                        className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/5"
                      >
                        Bilgi İste
                      </button>
                      <button
                        onClick={() => handleCoachaSor(activeMsg)}
                        disabled={coachHakki <= 0}
                        title={coachHakki <= 0 ? "Coach hakkın bitti" : undefined}
                        className="flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Coach&apos;a Sor {coachHakki > 0 ? `(${coachHakki})` : ""}
                      </button>
                    </div>

                    {/* Reply input — sticky bottom */}
                    <div className="flex flex-shrink-0 gap-2 border-t border-border-soft bg-white/60 px-4 py-3 backdrop-blur-md">
                      <input
                        type="text"
                        value={inputs[activeMsg] ?? ""}
                        onChange={(e) =>
                          setInputs((prev) => ({ ...prev, [activeMsg]: e.target.value }))
                        }
                        onKeyDown={(e) => e.key === "Enter" && sendNPCMessage(activeMsg)}
                        placeholder="Yanıtla…"
                        disabled={isStreaming}
                        className="flex-1 rounded-lg border border-border-soft bg-white px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                      <button
                        onClick={() => sendNPCMessage(activeMsg)}
                        disabled={isStreaming || !(inputs[activeMsg] ?? "").trim()}
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary-light disabled:opacity-40"
                      >
                        →
                      </button>
                    </div>
                  </>
                );
              })()
            : null}
        </div>

        {/* DESKTOP BRIEF PANEL — hidden on mobile */}
        <div
          id="guide-mail-content"
          className={`hidden flex-shrink-0 flex-col border-r border-border-soft bg-background-tint transition-all duration-300 md:flex ${
            briefCollapsed ? "w-12" : "w-80"
          }`}
        >
          <div className="flex flex-shrink-0 items-center border-b border-border-soft bg-white/40 px-4 py-3.5">
            {!briefCollapsed && (
              <h2 className="flex-1 font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
                BRIEF
              </h2>
            )}
            <button
              onClick={() => setBriefCollapsed((c) => !c)}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-white/60 hover:text-primary ${briefCollapsed ? "mx-auto" : ""}`}
            >
              {briefCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          </div>
          {briefCollapsed ? (
            <div className="flex flex-1 items-center justify-center">
              <span
                className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-on-surface-variant"
                style={{ writingMode: "vertical-lr", transform: "rotate(180deg)" }}
              >
                BRIEF
              </span>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-6">
                <p className="font-serif text-base italic leading-relaxed text-on-surface-variant">
                  {scenario.brief}
                </p>
                <div className="rounded-r-lg border-l-4 border-primary bg-background-warm p-5">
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
              </div>
            </div>
          )}
        </div>

        {/* CENTER: TASK */}
        {/* Desktop: always visible flex-1 | Mobile: full-width, only when mobileTab === "gorev" */}
        <section
          id="guide-task"
          className={`flex-col bg-background-warm ${
            mobileTab === "gorev" ? "flex flex-1 overflow-y-auto" : "hidden"
          } md:flex md:flex-1 md:overflow-hidden`}
        >
          {/* ŞU AN NEREDEYİM */}
          <StatusBox
            inbox={inbox}
            histories={histories}
            actionLog={actionLog}
            deliverable={deliverable}
            levelKey={levelKey}
            blocks={blocks}
            deliverableTitle={scenario.deliverables[0] ?? "Analizini yaz"}
          />

          <div className="flex-shrink-0 border-b border-border-soft bg-white/40 px-5 py-4 md:px-8">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary">
                AKTİF GÖREV
              </span>
              <span className="text-xs text-on-surface-variant">• {level.label}</span>
              <button
                onClick={() => document.dispatchEvent(new CustomEvent("guide:restart"))}
                title="Rehberi tekrar başlat"
                className="ml-auto flex h-6 w-6 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
              >
                ?
              </button>
            </div>
            <h1 className="font-serif text-xl font-semibold italic text-primary md:text-2xl">
              {scenario.title}
            </h1>
          </div>

          <div className="flex flex-shrink-0 border-b border-border-soft bg-white/30 md:gap-6 md:px-8">
            {(["brief", "dokumanlar", "yazma"] as Tab[]).map((id) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 border-b-2 py-3 text-center text-sm font-semibold transition-colors md:flex-none md:text-left ${
                  id === "brief" ? "md:hidden" : ""
                } ${
                  tab === id
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-primary"
                }`}
              >
                {id === "brief" ? "Brief" : id === "dokumanlar" ? "Dokümanlar" : "Yazma Alanı"}
              </button>
            ))}
          </div>

          <div className="bg-white/10 p-5 md:flex-1 md:overflow-y-auto md:p-8">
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
                <div className="space-y-3">
                  <p className="mb-4 font-sans text-xs font-bold uppercase tracking-[0.15em] text-secondary">
                    MEVCUT BELGELER
                  </p>
                  {levelDocuments.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border-soft py-8 text-center font-sans text-sm text-on-surface-variant">
                      Bu seviye için henüz belge eklenmemiş.
                    </p>
                  ) : (
                    levelDocuments.map((doc) => {
                      const typeColors: Record<ArtefactType, { accent: string; light: string }> = {
                        jira: { accent: "#0052CC", light: "#E8F0FE" },
                        incident: { accent: "#DE350B", light: "#FFEBE6" },
                        meeting: { accent: "#00875A", light: "#E3FCEF" },
                        email: { accent: "#505F79", light: "#F4F5F7" },
                        uat: { accent: "#6554C0", light: "#EAE6FF" },
                        requirement: { accent: "#FF8B00", light: "#FFFAE6" },
                        bug: { accent: "#BF2600", light: "#FFEBE6" },
                      };
                      const typeIcons: Record<ArtefactType, string> = {
                        jira: "🎯",
                        incident: "🚨",
                        meeting: "📅",
                        email: "📧",
                        uat: "🧪",
                        requirement: "📋",
                        bug: "🐛",
                      };
                      const typeLabels: Record<ArtefactType, string> = {
                        jira: "Jira Ticket",
                        incident: "Incident Report",
                        meeting: "Meeting Notes",
                        email: "Email Chain",
                        uat: "UAT Feedback",
                        requirement: "Requirement Doc",
                        bug: "Bug Report",
                      };
                      const colors = typeColors[doc.type];
                      return (
                        <button
                          key={doc.id}
                          onClick={() => setActiveArtefact(doc)}
                          className="flex w-full items-center gap-3 rounded-lg border border-border-soft bg-white p-4 text-left transition-all hover:border-primary/30 hover:shadow-sm"
                        >
                          <span className="text-xl">{typeIcons[doc.type]}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-sans text-sm font-semibold text-on-surface">
                              {doc.title}
                            </p>
                            <span
                              className="inline-block rounded-full px-2 py-0.5 font-sans text-[10px] font-semibold"
                              style={{ background: colors.light, color: colors.accent }}
                            >
                              {typeLabels[doc.type]}
                            </span>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-on-surface-variant" />
                        </button>
                      );
                    })
                  )}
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
                          ...(evalResult.aksiyon_dogrulugu !== undefined
                            ? [
                                {
                                  key: "aksiyon_dogrulugu",
                                  label: "Aksiyon Doğruluğu",
                                  score: evalResult.aksiyon_dogrulugu * 10,
                                  note: evalResult.aksiyon_dogrulugu_aciklama ?? "",
                                },
                              ]
                            : []),
                          ...(evalResult.aksiyon_disiplini !== undefined
                            ? [
                                {
                                  key: "aksiyon_disiplini",
                                  label: "Aksiyon Disiplini",
                                  score: evalResult.aksiyon_disiplini * 10,
                                  note: evalResult.aksiyon_disiplini_aciklama ?? "",
                                },
                              ]
                            : []),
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

                      {sampleSolution && (
                        <div className="space-y-3">
                          <p className="font-sans text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant">
                            Cevap Karşılaştırması
                          </p>
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="rounded-lg border border-border-soft bg-white p-4">
                              <p className="mb-2 font-sans text-xs font-bold uppercase tracking-wide text-on-surface">
                                Senin Cevabın
                              </p>
                              <p className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-on-surface-variant">
                                {deliverable}
                              </p>
                            </div>
                            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                              <p className="mb-2 font-sans text-xs font-bold uppercase tracking-wide text-primary">
                                Örnek Güçlü Cevap
                              </p>
                              <p className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-on-surface-variant">
                                {sampleSolution}
                              </p>
                            </div>
                          </div>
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
                      <div className="mb-3 rounded-r-md border-l-4 border-primary bg-background-tint p-3 md:hidden">
                        <p className="mb-1.5 font-sans text-xs leading-relaxed text-on-surface-variant">
                          {scenario.brief.length > 150
                            ? scenario.brief.slice(0, 150) + "…"
                            : scenario.brief}
                        </p>
                        <button
                          onClick={() => setTab("brief")}
                          className="font-sans text-xs font-semibold text-primary"
                        >
                          Tam görüntüle →
                        </button>
                      </div>
                      <p className="mb-4 font-sans text-xs font-bold uppercase tracking-[0.15em] text-secondary">
                        {scenario.deliverables[0]}
                      </p>
                      <textarea
                        id="guide-reply"
                        className="w-full resize-none rounded-lg border border-border-soft bg-white p-5 font-sans text-sm leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary"
                        rows={16}
                        placeholder="Analizini burada yaz. Bulgularını, önerilerini ve öncelik sıranı net şekilde ifade et…"
                        value={deliverable}
                        onChange={(e) => {
                          setDeliverable(e.target.value);
                          resetIdleTimer();
                        }}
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

          {/* Oluşturulan Görevler */}
          <div className="flex-shrink-0 border-t border-border-soft bg-white/20">
            <button
              onClick={() => setCreatedTasksOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left md:px-8"
            >
              <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
                OLUŞTURDUĞUN GÖREVLER
                {createdTasks.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] text-primary">
                    {createdTasks.length}
                  </span>
                )}
              </span>
              <span className="text-[10px] text-on-surface-variant">
                {createdTasksOpen ? "▲" : "▼"}
              </span>
            </button>
            {createdTasksOpen && (
              <div className="max-h-36 overflow-y-auto px-4 pb-3 md:px-8">
                {createdTasks.length === 0 ? (
                  <p className="font-sans text-xs italic text-on-surface-variant">
                    Henüz görev oluşturmadın.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {createdTasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between rounded-lg border border-border-soft bg-white px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-sans text-xs font-semibold text-on-surface">
                            {task.title}
                          </p>
                          <p className="font-sans text-[10px] text-on-surface-variant">
                            {task.assignee} •{" "}
                            {new Date(task.timestamp).toLocaleTimeString("tr-TR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div
            id="guide-actions"
            className="flex flex-shrink-0 items-center justify-between border-t border-border-soft bg-white/60 px-4 py-3 backdrop-blur-md md:px-8 md:py-3.5"
          >
            <span className="text-xs italic text-on-surface-variant">
              {deliverable.length > 0
                ? `${deliverable.length} karakter`
                : "Henüz bir şey yazılmadı"}
            </span>
            <div className="flex gap-2 md:gap-3">
              <button
                onClick={() => setTab("yazma")}
                className="rounded-lg border border-primary px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-background-tint md:px-5 md:text-sm"
              >
                Taslağı Kaydet
              </button>
              <button
                disabled={deliverable.trim().length < 30 || evaluating || !!evalResult}
                onClick={submitEvaluation}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white shadow-md shadow-primary/20 transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-40 md:px-6 md:text-sm"
              >
                {evaluating ? "Değerlendiriliyor…" : "Analizi Bitir →"}
              </button>
            </div>
          </div>

          {/* MOBILE PERFORMANCE / COACH — visible only on mobile, inside Görev tab */}
          <div className="flex-shrink-0 border-t border-border-soft md:hidden">
            <button
              onClick={() => setCoachOpen((o) => !o)}
              className="flex w-full items-center justify-between bg-background-tint px-5 py-3.5"
            >
              <h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
                PERFORMANS & COACH
              </h2>
              <span className="text-xs text-on-surface-variant">{coachOpen ? "▲" : "▼"}</span>
            </button>
            {coachOpen && (
              <div className="max-h-80 overflow-y-auto bg-background-tint">
                <PerformanceContent />
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: PERFORMANCE — desktop only */}
        <aside
          id="guide-coach"
          className="hidden w-72 flex-shrink-0 flex-col overflow-hidden border-l border-border-soft bg-background-tint md:flex"
        >
          <div className="flex items-center justify-between border-b border-border-soft bg-white/40 px-5 py-3.5">
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              PERFORMANS
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            <PerformanceContent />
          </div>
        </aside>
      </main>

      <footer className="flex h-7 flex-shrink-0 items-center justify-center border-t border-border-soft bg-background-warm">
        <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
          © 2026 ANALİSTİN İŞ GÜNÜ • SIMULATION ACTIVE
        </p>
      </footer>

      {/* ── ESKALE MODAL ───────────────────────────────────────────── */}
      <Dialog
        open={escaleModalIdx !== null}
        onOpenChange={(open) => {
          if (!open) setEscaleModalIdx(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-xl border-border-soft bg-background-warm">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg italic text-primary">Eskale Et</DialogTitle>
          </DialogHeader>
          {escaleModalIdx !== null && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block font-sans text-xs font-semibold text-on-surface-variant">
                  Kime?
                </label>
                <select
                  value={escaleTarget}
                  onChange={(e) => setEscaleTarget(e.target.value)}
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-on-surface outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Seçin…</option>
                  {scenarioNPCs
                    .filter((npc) => npc.id !== inbox[escaleModalIdx].npcId)
                    .map((npc) => (
                      <option key={npc.id} value={npc.name}>
                        {npc.name} — {npc.role}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block font-sans text-xs font-semibold text-on-surface-variant">
                  Gerekçe{" "}
                  <span className="font-normal text-on-surface-variant/60">
                    (min 30, max 300 karakter)
                  </span>
                </label>
                <textarea
                  value={escaleReason}
                  onChange={(e) => setEscaleReason(e.target.value.slice(0, 300))}
                  rows={3}
                  placeholder="Neden eskale ediyorsunuz?"
                  className="w-full resize-none rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-on-surface outline-none focus:ring-1 focus:ring-primary"
                />
                <p className="mt-1 text-right font-sans text-[10px] text-on-surface-variant">
                  {escaleReason.length}/300
                </p>
              </div>
              <button
                onClick={handleEskaleSubmit}
                disabled={!escaleTarget || escaleReason.trim().length < 30}
                className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-40"
              >
                Eskale Et
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── GÖREV OLUŞTUR MODAL ────────────────────────────────────── */}
      <Dialog
        open={taskModalIdx !== null}
        onOpenChange={(open) => {
          if (!open) setTaskModalIdx(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-xl border-border-soft bg-background-warm">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg italic text-primary">
              Görev Oluştur
            </DialogTitle>
          </DialogHeader>
          {taskModalIdx !== null && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block font-sans text-xs font-semibold text-on-surface-variant">
                  Görev Başlığı{" "}
                  <span className="font-normal text-on-surface-variant/60">(max 80 karakter)</span>
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value.slice(0, 80))}
                  placeholder="Görev ne hakkında?"
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-on-surface outline-none focus:ring-1 focus:ring-primary"
                />
                <p className="mt-1 text-right font-sans text-[10px] text-on-surface-variant">
                  {taskTitle.length}/80
                </p>
              </div>
              <div>
                <label className="mb-1.5 block font-sans text-xs font-semibold text-on-surface-variant">
                  Açıklama{" "}
                  <span className="font-normal text-on-surface-variant/60">
                    (opsiyonel, max 300)
                  </span>
                </label>
                <textarea
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value.slice(0, 300))}
                  rows={3}
                  placeholder="Detaylar…"
                  className="w-full resize-none rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-on-surface outline-none focus:ring-1 focus:ring-primary"
                />
                <p className="mt-1 text-right font-sans text-[10px] text-on-surface-variant">
                  {taskDescription.length}/300
                </p>
              </div>
              <div>
                <label className="mb-1.5 block font-sans text-xs font-semibold text-on-surface-variant">
                  Atanan
                </label>
                <select
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-on-surface outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Seçin…</option>
                  {scenarioNPCs.map((npc) => (
                    <option key={npc.id} value={npc.name}>
                      {npc.name} — {npc.role}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleTaskSubmit}
                disabled={!taskTitle.trim() || !taskAssignee}
                className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-40"
              >
                Oluştur
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── ARTEFACT MODAL ────────────────────────────────────────── */}
      <ArtefactModal artefact={activeArtefact} onClose={() => setActiveArtefact(null)} />

      {/* ── TOAST ─────────────────────────────────────────────────── */}
      {toast && (
        <div className="fixed bottom-12 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-5 py-2.5 font-sans text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

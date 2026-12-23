"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArtefactModal } from "@/components/workspace/ArtefactModal";
import OnboardingTour from "@/components/simulation/OnboardingTour";
import type { Artefact } from "@/types/admin";
import {
  dayPercent,
  fromMinutes,
  secondForVirtual,
  virtualMinuteAt,
  virtualTimeAt,
} from "@/lib/simulation/clock";
import {
  assessTime,
  choiceDimensions,
  choiceImpact,
  clamp10,
  deliverableText,
  DIMENSION_LABELS,
  gradeFor,
  GRADE_TEXT,
  overallScore,
  submitBlocker,
  taskCompletion,
  type PressureState,
} from "@/lib/simulation/scoring";
import {
  clearDraft,
  loadDraft,
  newResultId,
  saveDraft,
  saveResult,
} from "@/lib/simulation/history";
import {
  coachStateText,
  npcKnowledge,
  personaFallbackReply,
  ruleCoach,
  type CoachInput,
  type GeneratedDoc,
} from "@/lib/simulation/companions";
import type {
  ActionEntry,
  ActionType,
  Channel,
  DimensionNote,
  Dimensions,
  SimEvent,
  SimRuntime,
  SimulationResult,
  TaskAnswers,
} from "@/lib/simulation/types";
import type { EvaluationResult } from "@/lib/ai/evaluator";
import { useSimClock, type Speed } from "./useSimClock";
import { CHANNEL_META, PRIORITY_META, initials } from "./channels";
import { TaskPanel } from "./TaskPanel";
import { PressureModal } from "./PressureModal";
import { DocViewer } from "./DocViewer";
import { emptyTools, ToolsPanel, type ToolsState } from "./ToolsPanel";
import { DOC_KIND_LABEL, type RichDoc } from "@/lib/simulation/richdoc";
import type { DraftState } from "@/lib/simulation/history";

interface ChatMessage {
  role: "user" | "npc";
  content: string;
}

const RECORD_LABEL: Record<Artefact["type"], string> = {
  jira: "İş kaydı",
  incident: "Olay kaydı",
  meeting: "Toplantı tutanağı",
  email: "E-posta",
  uat: "Kabul testi sonucu",
  requirement: "Gereksinim",
  bug: "Hata kaydı",
};
const recordLabel = (a?: Artefact) => (a ? RECORD_LABEL[a.type] : "Kayıt");

interface CoachMessage {
  id: string;
  question: string;
  response?: string;
  isProactive?: boolean;
}

type CenterTab = "gorev" | "brief" | "dokumanlar" | "araclar" | "coach";
type MobileTab = "gelen" | "mesaj" | "gorev" | "coach";
type Filter = "all" | Channel;

const COACH_HAKS = { stajyer: Infinity, mid: 5, senior: 2 } as const;
const PROACTIVE_DELAY = { stajyer: 45, mid: 90, senior: 0 } as const;
const PRESSURE_ID = "__pressure__";

const emptyAnswers: TaskAnswers = { choices: {}, report: "", sections: {} };

function hasProgress(a: TaskAnswers, actions: ActionEntry[], tools: ToolsState): boolean {
  return (
    actions.length > 0 ||
    Object.keys(a.choices).length > 0 ||
    a.report.trim().length > 0 ||
    Object.values(a.sections).some((v) => v.trim()) ||
    tools.notes.trim().length > 0 ||
    tools.items.length > 0 ||
    Object.keys(tools.stakeholders).length > 0
  );
}

export function Workspace({
  rt,
  levelId,
  levelLabel,
}: {
  rt: SimRuntime;
  levelId: string;
  levelLabel: string;
}) {
  const router = useRouter();
  const levelKey = rt.levelKey;
  const maxSec = Math.round(rt.realDurationSec * 1.6);
  const clock = useSimClock(0, maxSec);
  const { simSec, speed, setSpeed, paused, setPaused, jumpTo, setSimSec } = clock;
  const startedAt = useRef(Date.now());
  const clockRef = useRef(simSec);
  clockRef.current = simSec;

  // ── Çekirdek durum ───────────────────────────────────────────────────
  const [answers, setAnswers] = useState<TaskAnswers>(emptyAnswers);
  const [actions, setActions] = useState<ActionEntry[]>([]);
  const [histories, setHistories] = useState<Record<string, ChatMessage[]>>({});
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  // Yanıt gönderilince ve cevap gelince yazışmanın sonuna in
  useEffect(() => {
    if (replyingId !== null || wasReplying.current) {
      threadEnd.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    }
    wasReplying.current = replyingId !== null;
  }, [replyingId]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [dynamicEvents, setDynamicEvents] = useState<SimEvent[]>([]);
  const [pendingOutcomes, setPendingOutcomes] = useState<SimEvent[]>([]);
  const [meetingState, setMeetingState] = useState<
    Record<string, "accept" | "decline" | "reschedule">
  >({});
  const [activity, setActivity] = useState<{ virtualTime: string; label: string }[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [centerTab, setCenterTab] = useState<CenterTab>("gorev");
  const [mobileTab, setMobileTab] = useState<MobileTab>("gelen");
  const threadEnd = useRef<HTMLDivElement>(null);
  const wasReplying = useRef(false);

  // Tur, telefonda anlattığı sekmeyi açtırır
  useEffect(() => {
    const onTab = (e: Event) => setMobileTab((e as CustomEvent<MobileTab>).detail);
    document.addEventListener("guide:tab", onTab);
    return () => document.removeEventListener("guide:tab", onTab);
  }, []);
  const [activeArtefact, setActiveArtefact] = useState<Artefact | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deadlineNotified, setDeadlineNotified] = useState(false);
  const [draftOffer, setDraftOffer] = useState<DraftState | null>(null);
  const [tools, setTools] = useState<ToolsState>(emptyTools);
  const [activeDoc, setActiveDoc] = useState<RichDoc | null>(null);
  const [seenDocs, setSeenDocs] = useState<Set<string>>(new Set());
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [generatedDocs, setGeneratedDocs] = useState<Record<string, GeneratedDoc>>({});
  const [docStatus, setDocStatus] = useState<Record<string, "loading" | "error">>({});
  const [openDoc, setOpenDoc] = useState<GeneratedDoc | null>(null);
  const [aiDown, setAiDown] = useState<string | null>(null);
  const coachInputRef = useRef<CoachInput | null>(null);

  // ── Baskı anı ────────────────────────────────────────────────────────
  const [pressure, setPressure] = useState<PressureState>({
    firedAtSec: null,
    respondedAtSec: null,
    choiceId: null,
    text: "",
  });
  const [pressureOpen, setPressureOpen] = useState(false);

  // ── Coach ────────────────────────────────────────────────────────────
  const [coachHakki, setCoachHakki] = useState<number>(COACH_HAKS[levelKey]);
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachInput, setCoachInput] = useState("");
  const lastActivityRef = useRef(Date.now());
  const proactiveUsedRef = useRef(0);

  // ── Modallar ─────────────────────────────────────────────────────────
  const [escaleFor, setEscaleFor] = useState<string | null>(null);
  const [escaleTarget, setEscaleTarget] = useState("");
  const [escaleReason, setEscaleReason] = useState("");
  const [taskFor, setTaskFor] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");

  const vNow = virtualTimeAt(rt, simSec);
  const npcById = useMemo(() => Object.fromEntries(rt.npcs.map((n) => [n.id, n])), [rt.npcs]);
  const senderName = useCallback(
    (e: { npcId?: string; senderLabel?: string }) =>
      (e.npcId && npcById[e.npcId]?.name) || e.senderLabel || "Ekip Üyesi",
    [npcById]
  );

  // ── Olay akışı ───────────────────────────────────────────────────────
  const pressureEvent: SimEvent | null = useMemo(
    () =>
      rt.pressure && pressure.firedAtSec !== null
        ? {
            id: PRESSURE_ID,
            channel: "email",
            atSecond: pressure.firedAtSec,
            npcId: rt.pressure.npcId,
            senderLabel: rt.pressure.senderLabel,
            subject: rt.pressure.subject,
            body: rt.pressure.body,
            priority: "urgent",
            requiresResponse: true,
          }
        : null,
    [rt.pressure, pressure.firedAtSec]
  );

  const allEvents = useMemo(
    () => [...rt.events, ...dynamicEvents, ...(pressureEvent ? [pressureEvent] : [])],
    [rt.events, dynamicEvents, pressureEvent]
  );
  const delivered = useMemo(
    () => allEvents.filter((e) => e.atSecond <= simSec).sort((a, b) => b.atSecond - a.atSecond),
    [allEvents, simSec]
  );
  const deliveredIds = useMemo(() => new Set(delivered.map((e) => e.id)), [delivered]);
  const visible = filter === "all" ? delivered : delivered.filter((e) => e.channel === filter);
  const unread = delivered.filter((e) => !readIds.has(e.id)).length;
  const active = activeId ? (allEvents.find((e) => e.id === activeId) ?? null) : null;

  // İçeriği tanımlanmamış belge paylaşımları (Firestore senaryoları)
  const docEvents = useMemo(
    () =>
      rt.source === "firestore"
        ? delivered.filter(
            (e) =>
              e.channel === "document" &&
              !e.id.endsWith("-notes") &&
              !rt.documents.some((d) => d.eventId === e.id)
          )
        : [],
    [delivered, rt.source, rt.documents]
  );
  const missingDocEvents = docEvents.filter((e) => !generatedDocs[e.id]);

  const noteAiDown = useCallback((reason?: string) => {
    setAiDown(
      reason === "billing"
        ? "Yapay zekâ servisinin kredisi bitmiş."
        : reason === "quota"
          ? "Yapay zekâ servisi şu an kota sınırında."
          : "Yapay zekâ servisine şu an ulaşılamıyor."
    );
  }, []);

  const fetchDoc = useCallback(
    async (e: SimEvent) => {
      setDocStatus((d) => ({ ...d, [e.id]: "loading" }));
      try {
        const res = await fetch("/api/document/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenarioSlug: rt.scenarioId,
            eventId: e.id,
            subject: e.subject,
            body: e.body,
            senderName: e.npcId ? npcById[e.npcId]?.name : e.senderLabel,
            senderRole: e.npcId ? npcById[e.npcId]?.role : undefined,
            company: rt.company,
            sector: rt.sector,
            brief: rt.brief,
          }),
        });
        const data = (await res.json()) as { doc?: GeneratedDoc; aiUnavailable?: string };
        if (data.doc) {
          const doc = data.doc;
          setGeneratedDocs((g) => ({ ...g, [e.id]: doc }));
          setDocStatus((d) => {
            const n = { ...d };
            delete n[e.id];
            return n;
          });
        } else {
          if (data.aiUnavailable) noteAiDown(data.aiUnavailable);
          setDocStatus((d) => ({ ...d, [e.id]: "error" }));
        }
      } catch {
        setDocStatus((d) => ({ ...d, [e.id]: "error" }));
      }
    },
    [rt, npcById, noteAiDown]
  );

  useEffect(() => {
    for (const e of docEvents) {
      if (!generatedDocs[e.id] && !docStatus[e.id]) fetchDoc(e);
    }
  }, [docEvents, generatedDocs, docStatus, fetchDoc]);

  const log = useCallback(
    (type: ActionType, mailId: string, payload: Record<string, unknown>, label?: string) => {
      const vt = virtualTimeAt(rt, clockRef.current);
      setActions((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          type,
          mailId,
          timestamp: Date.now(),
          virtualTime: vt,
          payload,
        },
      ]);
      if (label) setActivity((prev) => [...prev, { virtualTime: vt, label }]);
      lastActivityRef.current = Date.now();
    },
    [rt]
  );
  // Yeni gelen olaylar: bildirim + akış kaydı
  const seenRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const fresh = delivered.filter((e) => !seenRef.current.has(e.id));
    if (fresh.length === 0) return;
    fresh.forEach((e) => seenRef.current.add(e.id));
    const firstLoad = seenRef.current.size === fresh.length && simSec < 2;
    setActivity((prev) => [
      ...prev,
      ...fresh
        .slice()
        .reverse()
        .map((e) => ({
          virtualTime: virtualTimeAt(rt, e.atSecond),
          label: `${CHANNEL_META[e.channel].label}: ${senderName(e)}, ${e.subject}`,
        })),
    ]);
    if (!firstLoad && fresh[0].id !== PRESSURE_ID) {
      const e = fresh[0];
      setToast(
        `Yeni ${CHANNEL_META[e.channel].label.toLowerCase()}: ${senderName(e)}, ${e.subject}`
      );
    }
  }, [delivered, rt, senderName, simSec]);

  // Baskı anını tetikle
  useEffect(() => {
    if (!rt.pressure || pressure.firedAtSec !== null) return;
    if (dayPercent(rt, simSec) >= rt.pressure.triggerPercent) {
      setPressure((p) => ({ ...p, firedAtSec: simSec }));
      setPressureOpen(true);
    }
  }, [simSec, rt, pressure.firedAtSec]);

  // Toplantı notlarını zamanı gelince düşür
  useEffect(() => {
    const due = pendingOutcomes.filter((o) => o.atSecond <= simSec);
    if (due.length === 0) return;
    setPendingOutcomes((prev) => prev.filter((o) => o.atSecond > simSec));
    setDynamicEvents((prev) => [...prev, ...due]);
  }, [simSec, pendingOutcomes]);

  // Teslim saati
  useEffect(() => {
    if (!deadlineNotified && simSec >= rt.realDurationSec) {
      setDeadlineNotified(true);
      setToast(`Teslim saati (${rt.deadline}) geldi. Geç teslim zaman puanını düşürür.`);
    }
  }, [simSec, rt.realDurationSec, rt.deadline, deadlineNotified]);

  // Toast kapanışı
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Rehber turu sürerken saat durur
  const tourPausedRef = useRef(false);
  useEffect(() => {
    const onStart = () => {
      tourPausedRef.current = true;
      setPaused(true);
    };
    const onEnd = () => {
      if (!tourPausedRef.current) return;
      tourPausedRef.current = false;
      setPaused(false);
    };
    document.addEventListener("guide:start", onStart);
    document.addEventListener("guide:end", onEnd);
    // Tur her durumda kapanınca (Esc, dışarı tıklama) saati geri başlat
    const t = setInterval(() => {
      if (tourPausedRef.current && !document.querySelector(".driver-popover")) onEnd();
    }, 800);
    return () => {
      document.removeEventListener("guide:start", onStart);
      document.removeEventListener("guide:end", onEnd);
      clearInterval(t);
    };
  }, [setPaused]);

  // ── Taslak ───────────────────────────────────────────────────────────
  useEffect(() => {
    const d = loadDraft(rt.scenarioId, levelKey);
    const hasContent =
      d &&
      ((d.session?.actions.length ?? 0) > 0 ||
        !!d.session?.tools.notes ||
        Object.keys(d.answers.choices).length > 0 ||
        d.answers.report.trim().length > 0 ||
        Object.values(d.answers.sections).some((v) => v.trim()));
    if (d && hasContent) {
      setDraftOffer(d);
      setPaused(true);
    }
  }, [rt.scenarioId, levelKey, setPaused]);

  const sessionRef = useRef<DraftState["session"]>();
  sessionRef.current = {
    actions,
    histories,
    readIds: Array.from(readIds),
    dynamicEvents,
    pendingOutcomes,
    meetingState,
    activity,
    pressure,
    tools,
    seenDocs: Array.from(seenDocs),
    coachHakki: Number.isFinite(coachHakki) ? coachHakki : null,
  };
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const doSaveDraft = useCallback(
    (manual: boolean) => {
      const ok = saveDraft(rt.scenarioId, levelKey, {
        savedAt: Date.now(),
        simSec: clockRef.current,
        answers: answersRef.current,
        session: sessionRef.current,
      });
      if (ok) setLastSavedAt(Date.now());
      if (manual)
        setToast(
          ok ? `Taslak kaydedildi (${virtualTimeAt(rt, clockRef.current)})` : "Taslak kaydedilemedi"
        );
    },
    [rt, levelKey]
  );
  // Yazdıkça, yanıtladıkça ve araçları kullandıkça kaydet
  useEffect(() => {
    if (draftOffer || submitting) return;
    if (!hasProgress(answers, actions, tools)) return;
    const t = setTimeout(() => doSaveDraft(false), 2500);
    return () => clearTimeout(t);
  }, [answers, actions, tools, doSaveDraft, draftOffer, submitting]);

  // ── Coach ────────────────────────────────────────────────────────────
  const callCoach = useCallback(
    async (opts: { isProactive: boolean; question?: string; event?: SimEvent | null }) => {
      setCoachLoading(true);
      const ev = opts.event ?? active;
      const id = `${Date.now()}-${Math.random()}`;
      setCoachMessages((prev) => [
        ...prev,
        { id, question: opts.question ?? "", isProactive: opts.isProactive },
      ]);
      try {
        const res = await fetch("/api/coach/respond", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenarioId: rt.scenarioId,
            brief: rt.brief,
            objective: rt.objectives.join("\n"),
            level: levelKey,
            openMailName: ev ? senderName(ev) : undefined,
            openMailSubject: ev?.subject,
            openMailBody: ev?.body,
            userReply: deliverableText(rt, answersRef.current).slice(0, 3000),
            state: coachInputRef.current ? coachStateText(coachInputRef.current) : undefined,
            userQuestion: opts.question,
            isProactive: opts.isProactive,
          }),
        });
        const data = (await res.json()) as { response?: string; aiUnavailable?: string };
        if (data.response) setAiDown(null);
        else if (data.aiUnavailable) noteAiDown(data.aiUnavailable);
        const local = coachInputRef.current ? ruleCoach(coachInputRef.current, opts.question) : "";
        setCoachMessages((prev) =>
          prev.map((m) =>
            m.id === id
              ? {
                  ...m,
                  response: data.response || local || "Gelen kutundaki yanıtsız mesajlarla başla.",
                }
              : m
          )
        );
      } catch {
        const local = coachInputRef.current ? ruleCoach(coachInputRef.current, opts.question) : "";
        setCoachMessages((prev) =>
          prev.map((m) =>
            m.id === id ? { ...m, response: local || "Bağlantı kurulamadı, tekrar dene." } : m
          )
        );
      } finally {
        setCoachLoading(false);
      }
    },
    [active, levelKey, rt, senderName, noteAiDown]
  );

  useEffect(() => {
    const delay = PROACTIVE_DELAY[levelKey];
    if (!delay) return;
    const t = setInterval(() => {
      if (paused || coachLoading || proactiveUsedRef.current >= 3) return;
      if ((Date.now() - lastActivityRef.current) / 1000 < delay) return;
      proactiveUsedRef.current += 1;
      lastActivityRef.current = Date.now();
      callCoach({ isProactive: true });
    }, 5000);
    return () => clearInterval(t);
  }, [levelKey, paused, coachLoading, callCoach]);

  function askCoach(question: string, ev?: SimEvent | null) {
    if (coachHakki <= 0 || coachLoading || !question.trim()) return;
    if (coachHakki !== Infinity) setCoachHakki((h) => h - 1);
    log("ask_coach", ev?.id ?? "", { question }, "Coach'a danıştın");
    callCoach({ isProactive: false, question, event: ev });
    if (window.innerWidth < 1024) setMobileTab("coach");
    else if (window.innerWidth < 1280) setCenterTab("coach");
  }

  function openSimDoc(d: SimRuntime["documents"][number]) {
    setSeenDocs((prev) => new Set(prev).add(d.id));
    if (d.rich) setActiveDoc(d.rich);
    else if (d.artefact) setActiveArtefact(d.artefact);
    if (!seenDocs.has(d.id))
      setActivity((prev) => [
        ...prev,
        {
          virtualTime: virtualTimeAt(rt, clockRef.current),
          label: `Belgeyi inceledin: ${d.title}`,
        },
      ]);
    lastActivityRef.current = Date.now();
  }

  function insertToTask(text: string, sectionId?: string) {
    if (!text.trim()) return;
    const add = (cur: string) => (cur.trim() ? `${cur.trimEnd()}\n\n${text}` : text);
    if (rt.task.kind === "short-report") setAnswers((a) => ({ ...a, report: add(a.report) }));
    else if (rt.task.kind === "brd") {
      const id = sectionId ?? rt.task.sections[0].id;
      setAnswers((a) => ({ ...a, sections: { ...a.sections, [id]: add(a.sections[id] ?? "") } }));
    }
    setCenterTab("gorev");
    setToast("Metin görevine eklendi");
  }

  // ── Mesaj aksiyonları ────────────────────────────────────────────────
  function openEvent(id: string) {
    setActiveId(id);
    setReadIds((prev) => new Set(prev).add(id));
    const ev = allEvents.find((e) => e.id === id);
    if (ev && !histories[id] && ev.npcId) {
      setHistories((h) => ({ ...h, [id]: [{ role: "npc", content: ev.body }] }));
    }
    if (id === PRESSURE_ID && pressure.respondedAtSec === null) setPressureOpen(true);
    setMobileTab("mesaj");
    lastActivityRef.current = Date.now();
  }

  async function sendReply(ev: SimEvent, overrideText?: string) {
    const text = (overrideText ?? inputs[ev.id] ?? "").trim();
    if (!text || replyingId || !ev.npcId) return;
    const current = histories[ev.id] ?? [{ role: "npc" as const, content: ev.body }];
    const next = [...current, { role: "user" as const, content: text }];
    setHistories((h) => ({ ...h, [ev.id]: next }));
    setInputs((i) => ({ ...i, [ev.id]: "" }));
    setReplyingId(ev.id);
    const npc = npcById[ev.npcId];
    log(
      "reply",
      ev.id,
      { to: npc?.name ?? ev.npcId, text },
      `Yanıt verdin: ${npc?.name ?? "Paydaş"}`
    );
    try {
      const res = await fetch("/api/npc/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          npcId: ev.npcId,
          npcSystemPrompt: npc?.systemPrompt,
          npcName: npc?.name,
          npcRole: npc?.role,
          npcPersonality: npc?.personality,
          npcTone: npc?.tone,
          npcPhrases: npc?.phrases,
          level: levelKey,
          knowledge: npcKnowledge(rt, ev.npcId, delivered, generatedDocs),
          virtualTime: virtualTimeAt(rt, clockRef.current),
          deadline: rt.deadline,
          scenarioId: rt.scenarioId,
          scenarioTitle: rt.title,
          scenarioContext: `${rt.brief}\nŞu anki sanal saat: ${virtualTimeAt(rt, clockRef.current)}. Teslim saati: ${rt.deadline}.`,
          currentLevel: levelKey === "stajyer" ? 1 : levelKey === "mid" ? 2 : 3,
          totalLevels: 3,
          pressureActive:
            pressure.firedAtSec !== null &&
            (pressure.respondedAtSec === null || ev.id === PRESSURE_ID),
          conversationHistory: next,
          userMessage: text,
        }),
      });
      const data = (await res.json()) as { response?: string; aiUnavailable?: string };
      let reply = data.response;
      if (reply) setAiDown(null);
      if (!reply) {
        if (data.aiUnavailable) noteAiDown(data.aiUnavailable);
        const own = delivered.filter((e) => e.npcId === ev.npcId);
        reply = npc
          ? personaFallbackReply({
              npc,
              level: levelKey,
              userText: text,
              turn: next.filter((m) => m.role === "user").length,
              deadline: rt.deadline,
              ownEvents: own,
              doc: own.map((e) => generatedDocs[e.id]).find(Boolean) ?? null,
              docTitles: rt.documents
                .filter((d) => own.some((e) => e.id === d.eventId))
                .map((d) => d.title),
            })
          : "Mesajını aldım, birazdan dönerim.";
      }
      setHistories((h) => ({
        ...h,
        [ev.id]: [...(h[ev.id] ?? next), { role: "npc", content: reply }],
      }));
    } catch {
      setToast("Yanıt gönderilemedi, tekrar dene.");
    } finally {
      setReplyingId(null);
    }
  }

  function bilgiIste(ev: SimEvent) {
    const first = senderName(ev).split(" ")[0];
    setInputs((i) => ({
      ...i,
      [ev.id]:
        ev.channel === "document"
          ? `Merhaba ${first}, paylaştığın belgenin tamamını görebilir miyim? Özellikle dönem bazlı ana metrikler, hedefe göre sapmalar ve bölge/ekip kırılımı işime yarar. ${rt.deadline}'dan önce dönebilir misin?`
          : `Merhaba ${first}, "${ev.subject}" konusunda netleştirmem gerekenler: mevcut durumun verisi, senin önceliğin/beklentin ve son tarih. ${rt.deadline}'dan önce dönebilir misin?`,
    }));
  }

  function respondMeeting(ev: SimEvent, kind: "accept" | "decline" | "reschedule") {
    if (meetingState[ev.id]) return;
    setMeetingState((m) => ({ ...m, [ev.id]: kind }));
    setReadIds((prev) => new Set(prev).add(ev.id));
    const topic = ev.meeting?.topic ?? ev.subject;
    const type: ActionType =
      kind === "accept"
        ? "meeting_accept"
        : kind === "decline"
          ? "meeting_decline"
          : "meeting_reschedule";
    log(
      type,
      ev.id,
      { topic },
      `${topic}: ${kind === "accept" ? "katılıyorsun" : kind === "decline" ? "reddettin" : "erteleme istedin"}`
    );
    if (kind === "accept" && ev.meeting?.outcome) {
      const at = ev.meeting.time ? secondForVirtual(rt, ev.meeting.time) : clockRef.current + 30;
      setPendingOutcomes((prev) => [
        ...prev,
        {
          id: `${ev.id}-notes`,
          channel: "document",
          atSecond: Math.max(clockRef.current + 20, at),
          npcId: ev.npcId,
          subject: `Toplantı notu: ${topic}`,
          body: ev.meeting!.outcome!,
          priority: "medium",
        },
      ]);
      setToast(
        `Toplantı takvimine eklendi (${ev.meeting.time || "yakında"}). Notlar toplantıdan sonra düşecek.`
      );
    } else if (kind === "accept") {
      setToast("Toplantı takvimine eklendi.");
    } else if (kind === "decline") {
      setToast("Davet reddedildi. Önemli bilgiyi başka yoldan almayı unutma.");
    } else {
      setToast("Erteleme talebi gönderildi.");
    }
  }

  function submitEscale() {
    if (!escaleFor) return;
    log(
      "escalate",
      escaleFor,
      { target: escaleTarget, reason: escaleReason },
      `${escaleTarget}'e eskale ettin`
    );
    setEscaleFor(null);
    setToast(`${escaleTarget}'e eskale edildi`);
  }

  function submitTask() {
    if (!taskFor) return;
    log(
      "create_task",
      taskFor,
      { title: taskTitle.trim(), description: taskDesc.trim(), assignee: taskAssignee },
      `Görev oluşturdun: ${taskTitle.trim()}, ${taskAssignee}`
    );
    setTaskFor(null);
    setToast(`Görev oluşturuldu: ${taskTitle.trim()}`);
  }

  // ── Baskı yanıtı ─────────────────────────────────────────────────────
  function pressureChoose(optionId: string) {
    const opt = rt.pressure?.options?.find((o) => o.id === optionId);
    setPressure((p) => ({
      ...p,
      choiceId: optionId,
      respondedAtSec: p.respondedAtSec ?? clockRef.current,
    }));
    log(
      "pressure_choice",
      PRESSURE_ID,
      { text: opt?.text ?? optionId },
      `Baskı anında karar verdin: ${opt?.text ?? ""}`
    );
    setReadIds((prev) => new Set(prev).add(PRESSURE_ID));
  }
  function pressureReply(text: string) {
    setPressure((p) => ({ ...p, text, respondedAtSec: p.respondedAtSec ?? clockRef.current }));
    log("pressure_reply", PRESSURE_ID, { text }, "Baskı anına yazılı yanıt verdin");
    setReadIds((prev) => new Set(prev).add(PRESSURE_ID));
    if (pressureEvent) {
      sendReply(pressureEvent, text);
    }
    setPressureOpen(false);
    setToast("Yanıtın gönderildi.");
  }

  // ── Sıradaki olaya atla ─────────────────────────────────────────────
  const nextEventSec = useMemo(() => {
    const cands = [
      ...rt.events.map((e) => e.atSecond),
      ...pendingOutcomes.map((e) => e.atSecond),
      ...(rt.pressure && pressure.firedAtSec === null
        ? [Math.ceil((rt.pressure.triggerPercent / 100) * rt.realDurationSec)]
        : []),
    ].filter((s) => s > simSec + 0.5);
    return cands.length ? Math.min(...cands) : null;
  }, [rt, pendingOutcomes, pressure.firedAtSec, simSec]);

  // ── Sıradaki adım ipucu ──────────────────────────────────────────────
  const handledIds = useMemo(
    () =>
      new Set(
        actions
          .filter((a) =>
            [
              "reply",
              "escalate",
              "create_task",
              "meeting_accept",
              "meeting_decline",
              "meeting_reschedule",
            ].includes(a.type)
          )
          .map((a) => a.mailId)
      ),
    [actions]
  );
  const nextStep = useMemo(() => {
    if (pressure.firedAtSec !== null && pressure.respondedAtSec === null)
      return "Baskı anına yanıt ver";
    const pendingMeeting = delivered.find((e) => e.channel === "meeting" && !meetingState[e.id]);
    if (pendingMeeting)
      return `Toplantı davetini yanıtla: ${pendingMeeting.meeting?.topic ?? pendingMeeting.subject}`;
    const unreadImportant = delivered.find(
      (e) => !readIds.has(e.id) && (e.priority === "urgent" || e.priority === "high")
    );
    if (unreadImportant) return `Önemli mesajı oku: ${senderName(unreadImportant)}`;
    const needsReply = delivered.find(
      (e) => e.requiresResponse && e.npcId && !handledIds.has(e.id)
    );
    if (needsReply) return `Yanıt bekleyen mesaj: ${senderName(needsReply)}, ${needsReply.subject}`;
    const pct = taskCompletion(rt, answers);
    if (pct < 100) return `${rt.deliverableTitle}, %${pct} tamamlandı`;
    return "Hazırsın, teslim edebilirsin";
  }, [pressure, delivered, meetingState, readIds, handledIds, rt, answers, senderName]);

  coachInputRef.current = {
    rt,
    level: levelKey,
    virtualTime: vNow,
    delivered,
    readIds,
    handledIds,
    meetingAnswered: new Set(Object.keys(meetingState)),
    answers,
    taskPct: taskCompletion(rt, answers),
    pressurePending: pressure.firedAtSec !== null && pressure.respondedAtSec === null,
    docTitles: [
      ...rt.documents.filter((d) => (d.atSecond ?? 0) <= simSec).map((d) => d.title),
      ...Object.values(generatedDocs).map((d) => d.title),
    ],
    missingDocEvents,
    senderName,
  };

  // ── Teslim ───────────────────────────────────────────────────────────
  async function submit() {
    if (submitting) return;
    const blocker = submitBlocker(rt, answers);
    if (blocker) {
      setToast(blocker);
      return;
    }
    setSubmitting(true);
    setPaused(true);
    const submittedSec = clockRef.current;
    const time = assessTime(rt, submittedSec, actions, pressure);
    const ci = choiceImpact(rt, answers, pressure);
    const text = deliverableText(rt, answers);

    let core: Omit<Dimensions, "zaman">;
    let notes: DimensionNote[] = [];
    let summary = "";
    let strengths: string[] = [];
    let improvements: string[] = [];
    let source: SimulationResult["evaluationSource"] = "rules";

    if (rt.task.kind === "multiple-choice") {
      core = choiceDimensions(ci.sum, ci.answered, ci.total);
      const bestCount = ci.decisions.filter((d) => d.best).length;
      summary = `${ci.decisions.length} karardan ${bestCount} tanesinde en güçlü seçeneği tercih ettin.`;
      strengths = ci.decisions
        .filter((d) => d.best)
        .slice(0, 3)
        .map((d) => d.chosen);
      improvements = ci.decisions
        .filter((d) => !d.best)
        .slice(0, 3)
        .map((d) => d.feedback);
      const noteFor = (k: keyof typeof core) =>
        core[k] >= 7.5
          ? "Kararların bu alanda güçlü bir refleks gösteriyor."
          : core[k] >= 5
            ? "Doğru yöndesin; bazı kararlarda daha iyi seçenek vardı."
            : "Bu alandaki kararları geri bildirimlerle birlikte tekrar gözden geçir.";
      notes = (["analitik", "paydas", "oncelik", "iletisim"] as const).map((k) => ({
        key: k,
        label: DIMENSION_LABELS[k],
        score: core[k],
        note: noteFor(k),
      }));
    } else {
      let r: EvaluationResult | null = null;
      try {
        const res = await fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenarioId: rt.scenarioId,
            scenarioTitle: rt.title,
            levelKey,
            levelTitle: levelLabel,
            levelDescription: rt.task.description,
            taskDescription: rt.brief,
            taskKind: rt.task.kind,
            taskTitle: rt.task.title,
            minWords: rt.task.kind === "short-report" ? rt.task.minWords : undefined,
            sections:
              rt.task.kind === "brd"
                ? rt.task.sections.map((s) => ({
                    label: s.label,
                    text: answers.sections[s.id] ?? "",
                    required: s.required,
                  }))
                : undefined,
            deliverable: text,
            expectedKeyPoints: rt.objectives,
            evaluationCriteria: rt.evaluationCriteria,
            actionLog: actions,
            pressure:
              rt.pressure && pressure.firedAtSec !== null
                ? {
                    subject: rt.pressure.subject,
                    body: rt.pressure.body,
                    reply: pressure.text || undefined,
                    choice: rt.pressure.options?.find((o) => o.id === pressure.choiceId)?.text,
                  }
                : null,
            timeline: activity.slice(-25).map((a) => `${a.virtualTime} ${a.label}`),
            npcNames: rt.npcs.map((n) => n.name),
          }),
        });
        const data = (await res.json()) as {
          result?: EvaluationResult;
          source?: "ai" | "heuristic";
        };
        r = data.result ?? null;
        source = data.source === "ai" ? "ai" : "heuristic";
      } catch {
        r = null;
      }
      if (!r) {
        setSubmitting(false);
        setPaused(false);
        setToast("Değerlendirme yapılamadı. Bağlantını kontrol edip tekrar dene.");
        return;
      }
      const blend = (base: number, extra: number | undefined, w = 0.2) =>
        extra === undefined ? base : base * (1 - w) + extra * w;
      const p = ci.sum; // baskı seçeneği varsa küçük etki
      core = {
        analitik: clamp10(r.analitik + p.analitik * 0.3),
        paydas: clamp10(blend(r.paydas, r.aksiyon_dogrulugu) + p.paydas * 0.3),
        oncelik: clamp10(r.oncelik + p.oncelik * 0.3),
        iletisim: clamp10(blend(r.iletisim, r.aksiyon_disiplini, 0.15) + p.iletisim * 0.3),
      };
      notes = [
        {
          key: "analitik",
          label: DIMENSION_LABELS.analitik,
          score: core.analitik,
          note: r.analitik_aciklama,
        },
        {
          key: "paydas",
          label: DIMENSION_LABELS.paydas,
          score: core.paydas,
          note: r.paydas_aciklama,
        },
        {
          key: "oncelik",
          label: DIMENSION_LABELS.oncelik,
          score: core.oncelik,
          note: r.oncelik_aciklama,
        },
        {
          key: "iletisim",
          label: DIMENSION_LABELS.iletisim,
          score: core.iletisim,
          note: r.iletisim_aciklama,
        },
      ];
      summary = r.genel_yorum;
      strengths = r.guclu_yonler;
      improvements = r.gelistirilecek_yonler;
    }

    notes.push({
      key: "zaman",
      label: DIMENSION_LABELS.zaman,
      score: time.score,
      note: time.notes.join(" "),
    });
    const dims: Dimensions = { ...core, zaman: time.score };
    const overall = overallScore(dims);
    const grade = gradeFor(overall);
    if (time.unansweredUrgent.length > 0) {
      improvements = [
        ...improvements,
        `Yanıtsız kalan önemli mesajlar: ${time.unansweredUrgent.slice(0, 3).join(", ")}`,
      ].slice(0, 5);
    }

    const result: SimulationResult = {
      id: newResultId(),
      scenarioId: rt.scenarioId,
      scenarioTitle: rt.title,
      levelKey,
      levelId,
      createdAt: Date.now(),
      durationSec: Math.round((Date.now() - startedAt.current) / 1000),
      submittedVirtualTime: time.submittedVirtualTime,
      deadline: rt.deadline,
      late: time.late,
      dimensions: dims,
      notes,
      overall,
      grade,
      summary: summary || GRADE_TEXT[grade],
      strengths,
      improvements,
      decisions: ci.decisions,
      timeline: [
        ...activity,
        { virtualTime: time.submittedVirtualTime, label: "Teslim ettin" },
      ].slice(-40),
      deliverableText: text,
      sampleSolution: rt.sampleSolution,
      evaluationSource: source,
      stats: {
        messagesReceived: delivered.length,
        replies: actions.filter((a) => a.type === "reply").length,
        escalations: actions.filter((a) => a.type === "escalate").length,
        tasksCreated: actions.filter((a) => a.type === "create_task").length,
        coachUses: actions.filter((a) => a.type === "ask_coach").length,
        meetingsAccepted: actions.filter((a) => a.type === "meeting_accept").length,
        pressureHandled: pressure.respondedAtSec !== null,
        pressureResponseVirtualMin: time.pressureResponseVirtualMin,
      },
    };
    await saveResult(result);
    clearDraft(rt.scenarioId, levelKey);
    router.push(`/sonuc/${result.id}`);
  }

  // ── Görünüm yardımcıları ─────────────────────────────────────────────
  const dayPct = Math.min(100, Math.round(dayPercent(rt, simSec)));
  const taskPct = taskCompletion(rt, answers);
  const overtime = simSec >= rt.realDurationSec;
  const remainingVirtual = Math.round(
    virtualMinuteAt(rt, rt.realDurationSec) - virtualMinuteAt(rt, simSec)
  );
  const pressureRemaining =
    rt.pressure && pressure.firedAtSec !== null
      ? Math.round(
          rt.pressure.responseWindowVirtualMin -
            (virtualMinuteAt(rt, simSec) - virtualMinuteAt(rt, pressure.firedAtSec))
        )
      : 0;
  const docs = rt.documents.filter((d) => (d.atSecond ?? 0) <= simSec);
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "Tümü" },
    { id: "email", label: "Mail" },
    { id: "slack", label: "Slack" },
    { id: "meeting", label: "Toplantı" },
    { id: "alert", label: "Uyarı" },
  ];

  // ── Alt bileşenler ───────────────────────────────────────────────────
  const InboxList = (
    <>
      <div className="flex items-center justify-between border-b border-border-soft bg-white/40 px-4 py-3">
        <h2 className="text-xs font-semibold text-primary">Gelen Kutusu</h2>
        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">
          {unread} yeni
        </span>
      </div>
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-border-soft px-3 py-2">
        {filters.map((f) => {
          const count =
            f.id === "all" ? delivered.length : delivered.filter((e) => e.channel === f.id).length;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-9 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors lg:min-h-0 lg:px-2.5 lg:py-1 ${
                filter === f.id ? "bg-primary text-white" : "text-on-surface-variant hover:bg-white"
              }`}
            >
              {f.label} {count > 0 && <span className="opacity-70">{count}</span>}
            </button>
          );
        })}
      </div>
      <div className="flex-1 overflow-y-auto">
        {visible.length === 0 && (
          <p className="p-6 text-center text-xs text-on-surface-variant">
            Bu kanalda henüz mesaj yok.
          </p>
        )}
        {visible.map((e) => {
          const isUnread = !readIds.has(e.id);
          const meta = CHANNEL_META[e.channel];
          const color = (e.npcId && npcById[e.npcId]?.color) || "#4B585A";
          const name = senderName(e);
          const handled = handledIds.has(e.id) || !!meetingState[e.id];
          return (
            <button
              key={e.id}
              onClick={() => openEvent(e.id)}
              className={`relative w-full border-b border-border-soft p-3.5 text-left transition-colors hover:bg-white ${
                activeId === e.id ? "bg-white" : isUnread ? "bg-white/70" : "opacity-80"
              } ${e.id === PRESSURE_ID ? "bg-red-50" : ""}`}
            >
              {isUnread && (
                <span
                  className="absolute bottom-0 left-0 top-0 w-1 rounded-r"
                  style={{ background: color }}
                />
              )}
              <div className="mb-1 flex items-center gap-2.5 pl-1">
                <span
                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ background: e.npcId ? color : "#9A8F7E" }}
                >
                  {e.npcId ? initials(name) : meta.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs ${isUnread ? "font-bold text-on-surface" : "font-semibold text-on-surface-variant"}`}
                  >
                    {name}
                  </p>
                  <p className="text-xs text-on-surface-variant">{virtualTimeAt(rt, e.atSecond)}</p>
                </div>
                <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${meta.tone}`}>
                  {meta.label}
                </span>
              </div>
              <p className="truncate pl-1 text-xs font-semibold text-on-surface">{e.subject}</p>
              <div className="mt-0.5 flex items-center gap-2 pl-1">
                <p className="line-clamp-1 flex-1 text-xs text-on-surface-variant">{e.body}</p>
                {e.priority && (e.priority === "urgent" || e.priority === "high") && (
                  <span className={`text-xs font-bold ${PRIORITY_META[e.priority].tone}`}>
                    {PRIORITY_META[e.priority].label}
                  </span>
                )}
                {handled && <span className="text-xs text-primary">✓</span>}
              </div>
            </button>
          );
        })}
      </div>
    </>
  );

  const Reader = active ? (
    <div className="flex h-full flex-col">
      <div className="flex-shrink-0 border-b border-border-soft bg-white/50 px-5 py-4">
        <button
          onClick={() => setMobileTab("gelen")}
          className="mb-2 text-xs font-semibold text-primary lg:hidden"
        >
          ← Gelen kutusu
        </button>
        <div className="mb-1 flex items-center gap-2">
          <span
            className={`rounded px-1.5 py-0.5 text-xs font-bold ${CHANNEL_META[active.channel].tone}`}
          >
            {CHANNEL_META[active.channel].label}
          </span>
          {active.priority && (
            <span className={`text-xs font-bold ${PRIORITY_META[active.priority].tone}`}>
              {PRIORITY_META[active.priority].label} öncelik
            </span>
          )}
          <span className="ml-auto text-xs text-on-surface-variant">
            {virtualTimeAt(rt, active.atSecond)}
          </span>
        </div>
        <h3 className="text-base font-semibold text-on-surface">{active.subject}</h3>
        <p className="text-xs text-on-surface-variant">
          {senderName(active)}
          {active.npcId && npcById[active.npcId]?.role ? `, ${npcById[active.npcId].role}` : ""}
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {!active.npcId || !histories[active.id] ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-on-surface">
            {active.body}
          </p>
        ) : (
          histories[active.id].map((m, j) => (
            <div key={j} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[90%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "rounded-br-sm bg-primary text-white"
                    : "rounded-bl-sm border border-border-soft bg-white text-on-surface"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))
        )}
        {rt.documents
          .filter((d) => d.eventId === active.id)
          .map((d) => (
            <button
              key={d.id}
              onClick={() => openSimDoc(d)}
              className="flex w-full items-center gap-3 border border-border-soft bg-white p-3 text-left hover:border-primary"
            >
              <span
                aria-hidden
                className="h-10 w-8 shrink-0 border border-border-soft bg-[#FBEFC9]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{d.title}</span>
                <span className="text-xs text-on-surface-variant">
                  Ekli belge, açmak için tıkla
                </span>
              </span>
            </button>
          ))}
        {active.channel === "document" && docEvents.some((e) => e.id === active.id) && (
          <div className="rounded-md border border-border-soft bg-white p-4">
            {generatedDocs[active.id] ? (
              <button
                onClick={() => setOpenDoc(generatedDocs[active.id])}
                className="w-full text-left"
              >
                <p className="text-xs font-semibold text-on-surface-variant">Ek belge</p>
                <p className="mt-1 text-sm font-semibold text-on-surface">
                  {generatedDocs[active.id].title}
                </p>
                <p className="mt-1 line-clamp-3 text-xs text-on-surface-variant">
                  {generatedDocs[active.id].content.replace(/##\s*/g, "").slice(0, 260)}
                </p>
                <p className="mt-2 text-xs font-semibold text-primary">Belgeyi aç</p>
              </button>
            ) : docStatus[active.id] === "error" ? (
              <div className="text-xs text-on-surface-variant">
                Ek belge şu an yüklenemedi.{" "}
                <button onClick={() => fetchDoc(active)} className="font-semibold text-primary">
                  Tekrar dene
                </button>
              </div>
            ) : (
              <p className="text-xs text-on-surface-variant">Ek belge yükleniyor…</p>
            )}
          </div>
        )}

        {replyingId === active.id && (
          <p className="text-xs text-on-surface-variant">
            {senderName(active).split(" ")[0]} yazıyor…
          </p>
        )}

        {active.channel === "meeting" && (
          <div className="rounded-md border border-[#35616E]/30 bg-[#35616E]/5 p-4">
            <p className="text-xs font-bold text-[#35616E]">{active.meeting?.topic}</p>
            {active.meeting?.time && (
              <p className="text-xs text-on-surface-variant">
                Önerilen saat: {active.meeting.time}
              </p>
            )}
            {meetingState[active.id] ? (
              <p className="mt-2 text-xs font-semibold text-primary">
                {meetingState[active.id] === "accept"
                  ? "Katılıyorsun"
                  : meetingState[active.id] === "decline"
                    ? "Reddettin"
                    : "Erteleme istedin"}
              </p>
            ) : (
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => respondMeeting(active, "accept")}
                  className="min-h-11 rounded-lg bg-[#35616E] px-4 text-xs font-semibold text-white lg:min-h-0 lg:py-1.5"
                >
                  Katıl
                </button>
                <button
                  onClick={() => respondMeeting(active, "reschedule")}
                  className="min-h-11 rounded-lg border border-[#35616E]/40 px-4 text-xs font-semibold text-[#35616E] lg:min-h-0 lg:py-1.5"
                >
                  Ertele
                </button>
                <button
                  onClick={() => respondMeeting(active, "decline")}
                  className="min-h-11 rounded-lg border border-border-soft px-4 text-xs font-semibold text-on-surface-variant lg:min-h-0 lg:py-1.5"
                >
                  Reddet
                </button>
              </div>
            )}
          </div>
        )}

        {active.id === PRESSURE_ID && pressure.respondedAtSec === null && (
          <button
            onClick={() => setPressureOpen(true)}
            className="w-full rounded-lg bg-red-700 py-2 text-xs font-bold text-white"
          >
            Baskı anına yanıt ver
          </button>
        )}
        <div ref={threadEnd} />
      </div>

      {active.npcId && (
        <div className="flex-shrink-0 border-t border-border-soft bg-white/60">
          <div id="guide-actions" className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 py-2">
            {[
              {
                label: "Eskale Et",
                fn: () => {
                  setEscaleFor(active.id);
                  setEscaleTarget("");
                  setEscaleReason("");
                },
              },
              {
                label: "Görev Oluştur",
                fn: () => {
                  setTaskFor(active.id);
                  setTaskTitle("");
                  setTaskDesc("");
                  setTaskAssignee("");
                },
              },
              { label: "Bilgi İste", fn: () => bilgiIste(active) },
              {
                label: `Coach'a Sor${coachHakki === Infinity ? "" : ` (${coachHakki})`}`,
                fn: () =>
                  askCoach(
                    `${senderName(active)} şunu yazdı: "${active.body.slice(0, 120)}…". Nasıl yaklaşmalıyım?`,
                    active
                  ),
                disabled: coachHakki <= 0,
              },
            ].map((b) => (
              <button
                key={b.label}
                onClick={b.fn}
                disabled={b.disabled}
                className="min-h-9 flex-shrink-0 whitespace-nowrap rounded-full border border-primary/30 px-3 text-xs font-semibold text-primary hover:bg-primary/5 disabled:opacity-40 lg:min-h-0 lg:py-1"
              >
                {b.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 px-4 pb-3">
            <textarea
              value={inputs[active.id] ?? ""}
              onChange={(e) => setInputs((p) => ({ ...p, [active.id]: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendReply(active);
                }
              }}
              rows={2}
              placeholder={`Yanıtını yaz… (Enter gönderir)`}
              disabled={replyingId !== null}
              className="flex-1 resize-none rounded-lg border border-border-soft bg-white px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
            />
            <button
              onClick={() => sendReply(active)}
              disabled={replyingId !== null || !(inputs[active.id] ?? "").trim()}
              className="rounded-lg bg-primary px-3 text-xs font-bold text-white hover:bg-primary-light disabled:opacity-40"
            >
              Gönder
            </button>
          </div>
        </div>
      )}
    </div>
  ) : (
    <div id="guide-mail-content" className="flex h-full flex-col overflow-y-auto p-6">
      <p className="mb-2 text-xs font-semibold text-on-surface-variant">{rt.company}</p>
      <p className="mb-5 text-base leading-relaxed text-on-surface-variant">{rt.brief}</p>
      {rt.objectives.length > 0 && (
        <div className="mb-5 rounded-r-lg border-l-4 border-primary bg-background-warm p-4">
          <p className="mb-2 text-xs font-semibold text-on-surface-variant">Hedefler</p>
          <ul className="space-y-1.5">
            {rt.objectives.map((o, i) => (
              <li key={i} className="flex gap-2 text-sm text-on-surface-variant">
                <span className="font-bold text-primary">{i + 1}.</span>
                {o}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-on-surface-variant">
        Mesai {rt.dayStart}&apos;da başladı, teslim saati <strong>{rt.deadline}</strong>. Gün içinde
        yeni mailler, Slack mesajları, toplantı davetleri ve beklenmedik bir baskı anı gelecek.
        Okumak için gelen kutusundan bir mesaj seç.
      </p>
    </div>
  );

  const CoachPanel = (
    <div id="guide-coach" className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border-soft bg-white/40 px-4 py-3">
        <h2 className="text-xs font-semibold text-primary">Coach</h2>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
          {coachHakki === Infinity ? "∞ hak" : `${coachHakki} hak`}
        </span>
      </div>
      <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
        {coachMessages.length === 0 && (
          <p className="text-xs text-on-surface-variant">
            {levelKey === "senior"
              ? "Hazırsın. Gerektiğinde sor."
              : "Bir mesajda “Coach'a Sor”u kullan ya da aşağıya yaz."}
          </p>
        )}
        {coachMessages.map((m) => (
          <div
            key={m.id}
            className={`rounded-lg border p-2.5 text-xs leading-relaxed ${
              m.isProactive ? "border-amber-200 bg-amber-50" : "border-primary/20 bg-primary/5"
            }`}
          >
            {m.isProactive ? (
              <p className="mb-1 text-xs font-bold text-amber-700">Coach önerisi</p>
            ) : m.question ? (
              <p className="mb-1 text-xs font-bold text-primary">Sen: {m.question.slice(0, 80)}</p>
            ) : null}
            <p className="text-on-surface-variant">{m.response ?? "Düşünüyor…"}</p>
          </div>
        ))}
        <div className="pt-2">
          <p className="mb-2 text-xs font-semibold text-on-surface-variant">Günün akışı</p>
          <ol className="space-y-1">
            {activity
              .slice(-12)
              .reverse()
              .map((a, i) => (
                <li key={i} className="flex gap-2 text-xs text-on-surface-variant">
                  <span className="tabular-nums text-primary">{a.virtualTime}</span>
                  <span className="line-clamp-2">{a.label}</span>
                </li>
              ))}
          </ol>
        </div>
      </div>
      {coachHakki > 0 && (
        <div className="flex gap-1.5 border-t border-border-soft p-3">
          <input
            value={coachInput}
            onChange={(e) => setCoachInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                askCoach(coachInput);
                setCoachInput("");
              }
            }}
            placeholder="Coach'a sor…"
            disabled={coachLoading}
            className="flex-1 rounded-lg border border-border-soft bg-white px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            onClick={() => {
              askCoach(coachInput);
              setCoachInput("");
            }}
            disabled={coachLoading || !coachInput.trim()}
            className="rounded-lg bg-primary px-2.5 text-xs font-bold text-white disabled:opacity-40"
          >
            Gönder
          </button>
        </div>
      )}
    </div>
  );

  const DocsList = (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-on-surface-variant">Mevcut belgeler</p>
      {docEvents.map((e) =>
        generatedDocs[e.id] ? (
          <button
            key={e.id}
            onClick={() => setOpenDoc(generatedDocs[e.id])}
            className="flex w-full items-center gap-3 rounded-lg border border-border-soft bg-white p-4 text-left hover:border-primary/30"
          >
            <span className="text-lg">▤</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-on-surface">
                {generatedDocs[e.id].title}
              </span>
              <span className="text-xs text-on-surface-variant">{senderName(e)} gönderdi</span>
            </span>
            <span className="text-on-surface-variant">›</span>
          </button>
        ) : (
          <div
            key={e.id}
            className="flex items-center gap-3 rounded-lg border border-dashed border-border-soft bg-white/60 p-4 text-sm text-on-surface-variant"
          >
            <span className="text-lg">▤</span>
            <span className="flex-1 truncate">{e.subject}</span>
            {docStatus[e.id] === "error" ? (
              <button onClick={() => fetchDoc(e)} className="text-xs font-semibold text-primary">
                Tekrar dene
              </button>
            ) : (
              <span className="text-xs">yükleniyor…</span>
            )}
          </div>
        )
      )}
      {docs.length === 0 && docEvents.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border-soft py-8 text-center text-sm text-on-surface-variant">
          Bu seviye için belge yok.
        </p>
      ) : (
        docs.map((d) => (
          <button
            key={d.id}
            data-doc={d.id}
            onClick={() => openSimDoc(d)}
            className="flex w-full items-center gap-3 border border-border-soft bg-white p-4 text-left hover:border-primary"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-on-surface">{d.title}</span>
              <span className="text-xs text-on-surface-variant">
                {d.rich
                  ? `${DOC_KIND_LABEL[d.rich.kind]}, ${d.rich.owner}`
                  : recordLabel(d.artefact)}
              </span>
            </span>
            {!seenDocs.has(d.id) && (
              <span className="shrink-0 bg-[#F6DE9A] px-2 py-0.5 text-xs font-medium text-[#3B2F04]">
                Yeni
              </span>
            )}
          </button>
        ))
      )}
    </div>
  );

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background-warm font-sans text-on-surface">
      <OnboardingTour levelId={levelId} level={levelKey} />

      {/* ÜST BAR */}
      <header className="z-20 flex flex-shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-soft bg-background-warm px-3 py-2 lg:h-16 lg:flex-nowrap lg:px-5 lg:py-0">
        <Link href="/" className="hidden text-lg font-semibold text-primary lg:block">
          Analist Rehberi
        </Link>
        <div id="guide-timer" className="flex items-center gap-2 lg:gap-3">
          <div className="text-center leading-none">
            <p
              className={`text-2xl font-bold tabular-nums ${overtime ? "text-red-700" : "text-primary"}`}
            >
              {vNow}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-on-surface-variant">
              Teslim {rt.deadline}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-border-soft bg-white/60 p-0.5">
            <button
              onClick={() => setPaused(!paused)}
              title={paused ? "Devam et" : "Duraklat"}
              className="flex h-10 w-8 items-center justify-center rounded-full text-primary hover:bg-primary/10 lg:h-7 lg:w-7"
            >
              {paused ? (
                <Play size={14} fill="currentColor" />
              ) : (
                <Pause size={14} fill="currentColor" />
              )}
            </button>
            {([1, 2, 4] as Speed[]).map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`${s === 2 ? "max-[385px]:hidden" : ""} h-10 min-w-9 rounded-full px-2 text-xs font-bold lg:h-7 lg:min-w-0 ${speed === s ? "bg-primary text-white" : "text-on-surface-variant hover:bg-primary/10"}`}
              >
                {s}x
              </button>
            ))}
            <button
              onClick={() => nextEventSec !== null && jumpTo(nextEventSec)}
              disabled={nextEventSec === null}
              title="Sıradaki olaya atla"
              aria-label="Sıradaki olaya atla"
              className="h-10 min-w-9 rounded-full px-2 text-xs font-bold text-on-surface-variant hover:bg-primary/10 disabled:opacity-30 lg:h-7 lg:min-w-0"
            >
              <SkipForward size={15} />
            </button>
          </div>
        </div>

        <div className="order-last w-full lg:order-none lg:max-w-md lg:flex-1">
          <div className="mb-1 flex justify-between text-xs font-semibold text-on-surface-variant">
            <span>
              Mesai %{dayPct}
              {overtime ? ", mesai bitti" : `, ${Math.max(0, remainingVirtual)} dk kaldı`}
            </span>
            <span>Görev %{taskPct}</span>
          </div>
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-border-soft">
            <div
              className={`absolute inset-y-0 left-0 rounded-full ${overtime ? "bg-red-400" : "bg-primary/30"}`}
              style={{ width: `${dayPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${taskPct}%` }}
            />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1 lg:gap-2">
          <span className="hidden rounded-full border border-primary/20 px-2.5 py-1 text-xs font-semibold text-primary sm:inline">
            {levelLabel}
          </span>
          <button
            onClick={() => document.dispatchEvent(new CustomEvent("guide:restart"))}
            title="Rehberi tekrar başlat"
            aria-label="Rehberi tekrar başlat"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-xs font-bold text-primary hover:bg-primary/10 lg:h-7 lg:w-7"
          >
            ?
          </button>
          <Link
            href={`/simulasyon/${rt.scenarioId}/${levelId}`}
            className="flex min-h-11 items-center px-1 text-sm font-semibold text-on-surface-variant hover:text-primary lg:min-h-0"
          >
            Çık
          </Link>
        </div>
      </header>

      {aiDown && (
        <div className="flex flex-shrink-0 items-center justify-center gap-3 bg-secondary/10 px-4 py-1.5 text-center text-xs font-semibold text-secondary">
          <span>
            {aiDown}{" "}
            <span className="font-medium">
              Kişiler ve coach hazır kurallarla cevap veriyor, puan da kurallara göre hesaplanıyor.
            </span>
          </span>
          <button
            onClick={() => setAiDown(null)}
            className="opacity-70 hover:opacity-100"
            aria-label="Kapat"
          >
            ✕
          </button>
        </div>
      )}
      {(paused || clock.hidden) && !draftOffer && (
        <div className="flex-shrink-0 bg-amber-50 px-4 py-1.5 text-center text-xs font-semibold text-amber-800">
          Saat durdu{clock.hidden ? " (sekme arka planda)" : ""}. Devam etmek için oynat düğmesine
          bas.
        </div>
      )}
      {overtime && (
        <div className="flex-shrink-0 bg-red-50 px-4 py-1.5 text-center text-xs font-semibold text-red-800">
          Teslim saati ({rt.deadline}) geçti. Ne kadar erken teslim edersen zaman puanın o kadar az
          düşer.
        </div>
      )}

      {/* MOBİL SEKME */}
      <div className="flex h-12 flex-shrink-0 border-b border-border-soft lg:hidden">
        {(
          [
            ["gelen", `Gelen${unread ? ` (${unread})` : ""}`],
            ["mesaj", "Mesaj"],
            ["gorev", "Görev"],
            ["coach", "Coach"],
          ] as [MobileTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setMobileTab(id)}
            className={`flex-1 text-xs font-semibold ${mobileTab === id ? "border-b-2 border-primary text-primary" : "text-on-surface-variant"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <main className="flex flex-1 overflow-hidden">
        <aside
          id="guide-inbox"
          className={`${mobileTab === "gelen" ? "flex" : "hidden"} w-full flex-shrink-0 flex-col overflow-hidden border-r border-border-soft bg-background-tint lg:flex lg:w-72`}
        >
          {InboxList}
        </aside>

        <section
          className={`${mobileTab === "mesaj" ? "flex" : "hidden"} w-full flex-shrink-0 flex-col overflow-hidden border-r border-border-soft bg-background-tint/60 lg:flex lg:w-[340px] xl:w-[360px]`}
        >
          {Reader}
        </section>

        <section
          id="guide-task"
          className={`${mobileTab === "gorev" ? "flex" : "hidden"} flex-1 flex-col overflow-hidden lg:flex`}
        >
          <div className="flex-shrink-0 border-b border-border-soft bg-white/40 px-5 py-2.5">
            <p className="truncate text-xs text-on-surface-variant">
              <span className="mr-2 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">
                Sıradaki adım
              </span>
              {nextStep}
            </p>
          </div>
          <div
            id="guide-task-tabs"
            className="no-scrollbar flex flex-shrink-0 gap-5 overflow-x-auto border-b border-border-soft bg-white/30 px-5"
          >
            {(
              [
                ["gorev", "Görev"],
                ["brief", "Brief"],
                [
                  "dokumanlar",
                  `Dokümanlar${docs.length + docEvents.length ? ` (${docs.length + docEvents.length})` : ""}`,
                ],
                ["araclar", "Araçlar"],
                ["coach", "Coach"],
              ] as [CenterTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setCenterTab(id)}
                className={`whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold ${id === "coach" ? "hidden lg:block xl:hidden" : ""} ${
                  centerTab === id
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-primary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-5 lg:p-7">
            <div className="mx-auto max-w-2xl">
              {centerTab === "gorev" && (
                <TaskPanel
                  task={rt.task}
                  levelKey={levelKey}
                  answers={answers}
                  onChange={(a) => {
                    const newlyAnswered = Object.keys(a.choices).find((k) => !answers.choices[k]);
                    if (newlyAnswered && rt.task.kind === "multiple-choice") {
                      const q = rt.task.questions.find((x) => x.id === newlyAnswered);
                      log(
                        "answer_question",
                        newlyAnswered,
                        { question: q?.question, option: a.choices[newlyAnswered] },
                        `Karar verdin: ${q?.question.slice(0, 60) ?? ""}…`
                      );
                    }
                    setAnswers(a);
                  }}
                  deliveredIds={deliveredIds}
                  events={allEvents}
                  disabled={submitting}
                  onActivity={() => (lastActivityRef.current = Date.now())}
                />
              )}
              {centerTab === "brief" && (
                <div className="space-y-4">
                  <p className="text-base leading-relaxed text-on-surface-variant">{rt.brief}</p>
                  {rt.evaluationCriteria.length > 0 && (
                    <div className="rounded-r-lg border-l-4 border-primary bg-background-tint p-4">
                      <p className="mb-2 text-xs font-semibold text-on-surface-variant">
                        Nasıl değerlendirileceksin
                      </p>
                      <ul className="list-disc space-y-1 pl-4 text-sm text-on-surface-variant">
                        {rt.evaluationCriteria.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              {centerTab === "dokumanlar" && DocsList}
              {centerTab === "araclar" && (
                <ToolsPanel
                  state={tools}
                  onChange={(t) => {
                    setTools(t);
                    lastActivityRef.current = Date.now();
                  }}
                  npcs={rt.npcs}
                  task={rt.task}
                  onInsert={insertToTask}
                />
              )}
              {centerTab === "coach" && (
                <div className="h-[60vh] rounded-md border border-border-soft bg-background-tint">
                  {CoachPanel}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-border-soft bg-white/60 px-4 py-3 backdrop-blur-md lg:px-7">
            <span className="text-xs text-on-surface-variant">
              {lastSavedAt
                ? `Taslak otomatik kaydedildi, ${new Date(lastSavedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`
                : "Taslak otomatik kaydedilir"}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => doSaveDraft(true)}
                className="whitespace-nowrap rounded-lg border border-primary px-3 py-2 text-xs font-semibold text-primary hover:bg-background-tint lg:px-4 lg:text-sm"
              >
                Taslağı Kaydet
              </button>
              <button
                onClick={submit}
                disabled={submitting}
                className="whitespace-nowrap rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white shadow-md shadow-primary/20 hover:bg-primary-light disabled:opacity-50 lg:px-5 lg:text-sm"
              >
                {submitting ? "Değerlendiriliyor…" : "Teslim et"}
              </button>
            </div>
          </div>
        </section>

        <aside
          className={`${mobileTab === "coach" ? "flex" : "hidden"} w-full flex-shrink-0 flex-col overflow-hidden border-l border-border-soft bg-background-tint xl:flex xl:w-72`}
        >
          {CoachPanel}
        </aside>
      </main>

      {/* TASLAK GERİ YÜKLEME */}
      {draftOffer && (
        <div
          id="taslak-sorusu"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
        >
          <div className="w-full max-w-sm rounded-md bg-background-warm p-6 shadow-2xl">
            <h3 className="mb-2 text-lg font-semibold text-primary">Kaydedilmiş taslağın var</h3>
            <p className="mb-5 text-sm text-on-surface-variant">
              {new Date(draftOffer.savedAt).toLocaleString("tr-TR", {
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              tarihli taslağın sanal saat {virtualTimeAt(rt, draftOffer.simSec)}&apos;da kalmış.
              Kaldığın yerden devam etmek ister misin?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setAnswers(draftOffer.answers);
                  const ses = draftOffer.session;
                  if (ses) {
                    // Zaten gelmiş mesajlar için tekrar bildirim çıkmasın
                    [...rt.events, ...ses.dynamicEvents]
                      .filter((e) => e.atSecond <= draftOffer.simSec)
                      .forEach((e) => seenRef.current.add(e.id));
                    if (ses.pressure.firedAtSec !== null) seenRef.current.add(PRESSURE_ID);
                    setActions(ses.actions);
                    setHistories(ses.histories);
                    setReadIds(new Set(ses.readIds));
                    setDynamicEvents(ses.dynamicEvents);
                    setPendingOutcomes(ses.pendingOutcomes);
                    setMeetingState(ses.meetingState);
                    setActivity(ses.activity);
                    setPressure(ses.pressure);
                    setTools(ses.tools);
                    setSeenDocs(new Set(ses.seenDocs));
                    setCoachHakki(ses.coachHakki ?? COACH_HAKS[levelKey]);
                  }
                  setSimSec(draftOffer.simSec);
                  setDraftOffer(null);
                  setPaused(false);
                  setToast("Taslağın geri yüklendi");
                }}
                className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-white"
              >
                Devam et
              </button>
              <button
                onClick={() => {
                  clearDraft(rt.scenarioId, levelKey);
                  setDraftOffer(null);
                  setPaused(false);
                }}
                className="flex-1 rounded-lg border border-border-soft py-2.5 text-sm font-semibold text-on-surface-variant"
              >
                Baştan başla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BASKI ANI */}
      {rt.pressure && (
        <PressureModal
          open={pressureOpen}
          pressure={rt.pressure}
          senderName={senderName(rt.pressure)}
          remainingVirtualMin={pressureRemaining}
          chosenId={pressure.choiceId}
          onChoose={pressureChoose}
          onReply={pressureReply}
          onClose={() => setPressureOpen(false)}
        />
      )}

      {/* ESKALE */}
      <Dialog open={escaleFor !== null} onOpenChange={(o) => !o && setEscaleFor(null)}>
        <DialogContent className="max-w-sm rounded-md border-border-soft bg-background-warm">
          <DialogHeader>
            <DialogTitle className="text-lg text-primary">Eskale Et</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <select
              value={escaleTarget}
              onChange={(e) => setEscaleTarget(e.target.value)}
              className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="">Kime?</option>
              {rt.npcs
                .filter((n) => n.id !== allEvents.find((e) => e.id === escaleFor)?.npcId)
                .map((n) => (
                  <option key={n.id} value={n.name}>
                    {n.name}, {n.role}
                  </option>
                ))}
            </select>
            <textarea
              value={escaleReason}
              onChange={(e) => setEscaleReason(e.target.value.slice(0, 300))}
              rows={3}
              placeholder="Gerekçe (en az 30 karakter): neden eskale ediyorsun, ne bekliyorsun?"
              className="w-full resize-none rounded-lg border border-border-soft bg-white px-3 py-2 text-sm outline-none"
            />
            <button
              onClick={submitEscale}
              disabled={!escaleTarget || escaleReason.trim().length < 30}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              Eskale Et
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* GÖREV */}
      <Dialog open={taskFor !== null} onOpenChange={(o) => !o && setTaskFor(null)}>
        <DialogContent className="max-w-sm rounded-md border-border-soft bg-background-warm">
          <DialogHeader>
            <DialogTitle className="text-lg text-primary">Görev Oluştur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value.slice(0, 80))}
              placeholder="Görev başlığı (net ve eyleme dönük)"
              className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm outline-none"
            />
            <textarea
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value.slice(0, 300))}
              rows={3}
              placeholder="Açıklama (opsiyonel)"
              className="w-full resize-none rounded-lg border border-border-soft bg-white px-3 py-2 text-sm outline-none"
            />
            <select
              value={taskAssignee}
              onChange={(e) => setTaskAssignee(e.target.value)}
              className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="">Atanan</option>
              {rt.npcs.map((n) => (
                <option key={n.id} value={n.name}>
                  {n.name}, {n.role}
                </option>
              ))}
            </select>
            <button
              onClick={submitTask}
              disabled={!taskTitle.trim() || !taskAssignee}
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              Oluştur
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <DocViewer doc={activeDoc} onClose={() => setActiveDoc(null)} />

      <ArtefactModal artefact={activeArtefact} onClose={() => setActiveArtefact(null)} />

      <Dialog open={openDoc !== null} onOpenChange={(o) => !o && setOpenDoc(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto rounded-md border-border-soft bg-background-warm">
          <DialogHeader>
            <DialogTitle className="text-lg text-primary">{openDoc?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-1 text-sm leading-relaxed text-on-surface">
            {openDoc?.content.split("\n").map((line, i) =>
              line.startsWith("## ") ? (
                <h4 key={i} className="pt-3 text-base font-semibold text-primary">
                  {line.slice(3)}
                </h4>
              ) : line.includes(" | ") ? (
                <div
                  key={i}
                  className="grid auto-cols-fr grid-flow-col gap-2 border-b border-border-soft py-1 text-xs tabular-nums"
                >
                  {line.split(" | ").map((c, j) => (
                    <span key={j}>{c.replace(/^\|\s*|\s*\|$/g, "")}</span>
                  ))}
                </div>
              ) : line.trim() ? (
                <p key={i}>{line}</p>
              ) : null
            )}
          </div>
        </DialogContent>
      </Dialog>

      {toast && (
        <div className="fixed left-1/2 top-3 z-40 w-max max-w-[calc(100vw-24px)] -translate-x-1/2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg lg:bottom-20 lg:top-auto lg:z-[60]">
          {toast}
        </div>
      )}
      {submitting && (
        <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-background-warm/90">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-lg text-on-surface-variant">Günün değerlendiriliyor…</p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Teslim: {fromMinutes(virtualMinuteAt(rt, simSec))}
          </p>
        </div>
      )}
    </div>
  );
}

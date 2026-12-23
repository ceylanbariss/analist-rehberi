// Deterministik puanlama: çoktan seçmeli kararlar, zaman yönetimi, harf notu.
import { fromMinutes, toMinutes, virtualMinuteAt, type ClockSpec } from "./clock";
import type {
  ActionEntry,
  DecisionRecap,
  Dimensions,
  Grade,
  ScoreImpact,
  SimRuntime,
  TaskAnswers,
} from "./types";

export const DIMENSION_LABELS: Record<keyof Dimensions, string> = {
  analitik: "Analitik Düşünme",
  paydas: "Paydaş Yönetimi",
  oncelik: "Önceliklendirme",
  iletisim: "İletişim",
  zaman: "Zaman Yönetimi",
};

export const clamp10 = (n: number) => Math.round(Math.min(10, Math.max(0, n)) * 10) / 10;

export interface PressureState {
  firedAtSec: number | null;
  respondedAtSec: number | null;
  choiceId: string | null;
  text: string;
}

function addImpact(acc: ScoreImpact, i: ScoreImpact) {
  acc.analitik += i.analitik;
  acc.paydas += i.paydas;
  acc.oncelik += i.oncelik;
  acc.iletisim += i.iletisim;
}

/** Seçimlerin (sorular + baskı seçeneği) toplam etkisi ve karar özeti */
export function choiceImpact(
  rt: SimRuntime,
  answers: TaskAnswers,
  pressure: PressureState
): { sum: ScoreImpact; decisions: DecisionRecap[]; answered: number; total: number } {
  const sum: ScoreImpact = { analitik: 0, paydas: 0, oncelik: 0, iletisim: 0 };
  const decisions: DecisionRecap[] = [];
  let answered = 0;
  let total = 0;
  if (rt.task.kind === "multiple-choice") {
    for (const q of rt.task.questions) {
      total++;
      const opt = q.options.find((o) => o.id === answers.choices[q.id]);
      if (!opt) {
        decisions.push({
          question: q.question,
          chosen: "Yanıtlanmadı",
          feedback: "Bu karar verilmedi.",
          best: false,
        });
        continue;
      }
      answered++;
      addImpact(sum, opt.impact);
      decisions.push({
        question: q.question,
        chosen: opt.text,
        feedback: opt.feedback,
        best: !!opt.best,
      });
    }
  }
  if (rt.pressure?.options && pressure.choiceId) {
    const opt = rt.pressure.options.find((o) => o.id === pressure.choiceId);
    if (opt) {
      addImpact(sum, opt.impact);
      decisions.push({
        question: `Baskı anı: ${rt.pressure.subject}`,
        chosen: opt.text,
        feedback: opt.feedback,
        best: !!opt.best,
      });
    }
  }
  return { sum, decisions, answered, total };
}

/** Stajyer: seçimlerden 0–10 boyut puanı */
export function choiceDimensions(sum: ScoreImpact, answered: number, total: number) {
  const completion = total > 0 ? answered / total : 1;
  const f = (v: number) => clamp10((4 + 0.75 * v) * (0.6 + 0.4 * completion));
  return {
    analitik: f(sum.analitik),
    paydas: f(sum.paydas),
    oncelik: f(sum.oncelik),
    iletisim: f(sum.iletisim),
  };
}

export interface TimeAssessment {
  score: number;
  late: boolean;
  lateMinutes: number;
  submittedVirtualTime: string;
  pressureResponseVirtualMin: number | null;
  unansweredUrgent: string[];
  notes: string[];
}

/** Mesajın yanıtlandığı/ele alındığı kabul edilen aksiyonlar */
const HANDLING: ActionEntry["type"][] = [
  "reply",
  "escalate",
  "create_task",
  "meeting_accept",
  "meeting_decline",
  "meeting_reschedule",
];

export function assessTime(
  rt: SimRuntime,
  submittedSec: number,
  actions: ActionEntry[],
  pressure: PressureState
): TimeAssessment {
  const spec: ClockSpec = rt;
  const submittedMin = virtualMinuteAt(spec, submittedSec);
  const deadlineMin = toMinutes(rt.deadline);
  const lateMinutes = Math.max(0, Math.round(submittedMin - deadlineMin));
  const notes: string[] = [];
  let score = 10;

  if (lateMinutes > 0) {
    const pen = Math.min(4, Math.ceil(lateMinutes / 30));
    score -= pen;
    notes.push(`Teslim saatini ${lateMinutes} dk geçtin.`);
  } else {
    notes.push(`Teslimi ${fromMinutes(submittedMin)}'de, süre içinde yaptın.`);
  }

  let pressureResponseVirtualMin: number | null = null;
  if (rt.pressure && pressure.firedAtSec !== null) {
    if (pressure.respondedAtSec === null) {
      score -= 3;
      notes.push("Baskı anına hiç yanıt vermedin.");
    } else {
      pressureResponseVirtualMin = Math.round(
        virtualMinuteAt(spec, pressure.respondedAtSec) - virtualMinuteAt(spec, pressure.firedAtSec)
      );
      if (pressureResponseVirtualMin > rt.pressure.responseWindowVirtualMin) {
        score -= 1.5;
        notes.push(
          `Baskı anına ${pressureResponseVirtualMin} sanal dakikada yanıt verdin (beklenen: ${rt.pressure.responseWindowVirtualMin} dk).`
        );
      } else {
        notes.push(
          pressureResponseVirtualMin < 1
            ? "Baskı anına hemen yanıt verdin."
            : `Baskı anına ${pressureResponseVirtualMin} sanal dakikada yanıt verdin.`
        );
      }
    }
  }

  const handled = new Set(actions.filter((a) => HANDLING.includes(a.type)).map((a) => a.mailId));
  const unansweredUrgent = rt.events
    .filter(
      (e) =>
        e.atSecond <= submittedSec &&
        (e.requiresResponse || e.priority === "urgent" || e.channel === "meeting") &&
        e.npcId &&
        !handled.has(e.id)
    )
    .map((e) => e.subject);
  if (unansweredUrgent.length > 0) {
    score -= Math.min(3, unansweredUrgent.length);
    notes.push(`${unansweredUrgent.length} önemli mesaj/davet yanıtsız kaldı.`);
  }

  return {
    score: clamp10(score),
    late: lateMinutes > 0,
    lateMinutes,
    submittedVirtualTime: fromMinutes(submittedMin),
    pressureResponseVirtualMin,
    unansweredUrgent,
    notes,
  };
}

export function overallScore(d: Dimensions): number {
  return Math.round((d.analitik + d.paydas + d.oncelik + d.iletisim) * 2 + d.zaman * 2);
}

export function gradeFor(overall: number): Grade {
  if (overall >= 85) return "A";
  if (overall >= 70) return "B";
  if (overall >= 55) return "C";
  if (overall >= 40) return "D";
  return "F";
}

export const GRADE_TEXT: Record<Grade, string> = {
  A: "Mükemmel: kıdemli bir analist gibi davrandın.",
  B: "Güçlü: birkaç noktayı cilalarsan çok iyi.",
  C: "Yeterli: temel doğru, derinlik ve tutarlılık eksik.",
  D: "Gelişmeli: önceliklendirme ve iletişimi tekrar çalış.",
  F: "Başlangıç: senaryoyu tekrar oynayıp geri bildirimleri uygula.",
};

export function wordCount(s: string): number {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

/** Görev tamamlanma yüzdesi (ilerleme çubuğu için) */
export function taskCompletion(rt: SimRuntime, a: TaskAnswers): number {
  const t = rt.task;
  if (t.kind === "multiple-choice") {
    if (t.questions.length === 0) return 100;
    return Math.round(
      (t.questions.filter((q) => a.choices[q.id]).length / t.questions.length) * 100
    );
  }
  if (t.kind === "short-report") {
    return Math.min(100, Math.round((wordCount(a.report) / Math.max(1, t.minWords)) * 100));
  }
  const req = t.sections.filter((s) => s.required);
  const pool = req.length > 0 ? req : t.sections;
  const filled = pool.filter((s) => wordCount(a.sections[s.id] ?? "") >= 15).length;
  return Math.round((filled / Math.max(1, pool.length)) * 100);
}

/** Teslim edilebilir mi? (gönder butonu için) — hata mesajı veya null */
export function submitBlocker(rt: SimRuntime, a: TaskAnswers): string | null {
  const t = rt.task;
  if (t.kind === "multiple-choice") {
    const unlockedUnanswered = t.questions.filter((q) => !a.choices[q.id]).length;
    if (unlockedUnanswered === t.questions.length) return "En az bir karar sorusunu yanıtla.";
    return null;
  }
  if (t.kind === "short-report") {
    const w = wordCount(a.report);
    if (w < Math.min(60, t.minWords))
      return `Rapor çok kısa (${w} kelime). En az ${t.minWords} kelime hedefle.`;
    return null;
  }
  const missing = t.sections.filter((s) => s.required && wordCount(a.sections[s.id] ?? "") < 5);
  if (missing.length > Math.floor(t.sections.filter((s) => s.required).length / 2))
    return `Zorunlu bölümlerin çoğu boş: ${missing.map((m) => m.label).join(", ")}`;
  return null;
}

/** Değerlendirmeye gönderilecek düz metin */
export function deliverableText(rt: SimRuntime, a: TaskAnswers): string {
  const t = rt.task;
  if (t.kind === "multiple-choice") {
    return t.questions
      .map((q) => {
        const o = q.options.find((x) => x.id === a.choices[q.id]);
        return `S: ${q.question}\nC: ${o ? o.text : "(yanıtlanmadı)"}`;
      })
      .join("\n\n");
  }
  if (t.kind === "short-report") return a.report.trim();
  return t.sections
    .map((s) => `## ${s.label}\n${(a.sections[s.id] ?? "").trim() || "(boş bırakıldı)"}`)
    .join("\n\n");
}

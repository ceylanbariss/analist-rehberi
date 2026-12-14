// Sanal saat yardımcıları — "HH:MM" <-> dakika ve gerçek saniye <-> sanal dakika.

export function toMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return NaN;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function fromMinutes(total: number): string {
  const t = Math.max(0, Math.round(total));
  const h = Math.floor(t / 60) % 24;
  const m = t % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export interface ClockSpec {
  dayStart: string;
  deadline: string;
  realDurationSec: number;
}

/** 1 gerçek saniyede kaç sanal dakika geçer */
export function virtualPerSecond(spec: ClockSpec): number {
  const span = toMinutes(spec.deadline) - toMinutes(spec.dayStart);
  return span / Math.max(1, spec.realDurationSec);
}

export function virtualMinuteAt(spec: ClockSpec, simSec: number): number {
  return toMinutes(spec.dayStart) + simSec * virtualPerSecond(spec);
}

export function virtualTimeAt(spec: ClockSpec, simSec: number): string {
  return fromMinutes(virtualMinuteAt(spec, simSec));
}

/** "HH:MM" sanal saatin simülasyonda kaçıncı gerçek saniyeye denk geldiği */
export function secondForVirtual(spec: ClockSpec, hhmm: string): number {
  const v = toMinutes(hhmm);
  if (Number.isNaN(v)) return 0;
  const delta = v - toMinutes(spec.dayStart);
  if (delta <= 0) return 0;
  return Math.round(delta / virtualPerSecond(spec));
}

/** Mesainin yüzde kaçının geçtiği (0–100, teslimden sonra 100'ü geçebilir) */
export function dayPercent(spec: ClockSpec, simSec: number): number {
  return (simSec / Math.max(1, spec.realDurationSec)) * 100;
}

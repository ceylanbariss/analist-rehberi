"use client";

import { useEffect } from "react";
import type {
  Artefact,
  ArtefactType,
  JiraArtefact,
  IncidentArtefact,
  MeetingArtefact,
  EmailArtefact,
  UATArtefact,
  RequirementArtefact,
  BugArtefact,
} from "@/types/admin";

// ── Config ────────────────────────────────────────────────────────────────

const TYPE_META: Record<ArtefactType, { label: string; accent: string; light: string }> = {
  jira: { label: "Jira kaydı", accent: "#0052CC", light: "#E8F0FE" },
  incident: { label: "Olay raporu", accent: "#DE350B", light: "#FFEBE6" },
  meeting: { label: "Toplantı notu", accent: "#00875A", light: "#E3FCEF" },
  email: { label: "E-posta zinciri", accent: "#4B585A", light: "#F4F5F7" },
  uat: { label: "UAT geri bildirimi", accent: "#6554C0", light: "#EAE6FF" },
  requirement: { label: "Gereksinim dokümanı", accent: "#FF8B00", light: "#FFFAE6" },
  bug: { label: "Hata kaydı", accent: "#BF2600", light: "#FFEBE6" },
};

// ── Status / severity badge helpers ──────────────────────────────────────

function statusColor(status: string): { bg: string; text: string } {
  const s = status.toLowerCase();
  if (
    s.includes("done") ||
    s.includes("resolved") ||
    s.includes("closed") ||
    s.includes("approved") ||
    s.includes("kapatıldı") ||
    s.includes("çözüldü")
  )
    return { bg: "#E3FCEF", text: "#00875A" };
  if (
    s.includes("progress") ||
    s.includes("review") ||
    s.includes("inceleniyor") ||
    s.includes("in")
  )
    return { bg: "#FFFAE6", text: "#FF8B00" };
  if (
    s.includes("rejected") ||
    s.includes("fail") ||
    s.includes("kritik") ||
    s.includes("p1") ||
    s.includes("açık") ||
    s.includes("open")
  )
    return { bg: "#FFEBE6", text: "#DE350B" };
  return { bg: "#F4F5F7", text: "#4B585A" };
}

function Badge({ text, style }: { text: string; style?: { bg: string; text: string } }) {
  const s = style ?? statusColor(text);
  return (
    <span
      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{ background: s.bg, color: s.text }}
    >
      {text}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h4 className="mb-2 text-xs font-semibold text-[#4B585A]">{children}</h4>;
}

function MetaRow({ label, value }: { label: string; value?: string | number }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-32 shrink-0 font-medium text-[#4B585A]">{label}</span>
      <span className="text-[#1C2426]">{value}</span>
    </div>
  );
}

// ── Templates ─────────────────────────────────────────────────────────────

function JiraTemplate({ a }: { a: JiraArtefact }) {
  const m = a.metadata;
  const c = a.content;
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start gap-2">
        <span className="rounded bg-[#E8F0FE] px-2 py-0.5 text-sm font-bold tabular-nums text-[#0052CC]">
          {m.jiraId || "—"}
        </span>
        <Badge text={m.status} />
        <Badge text={m.priority} style={{ bg: "#FFFAE6", text: "#FF8B00" }} />
        {(m.labels ?? []).map((l) => (
          <span key={l} className="rounded-full bg-[#F4F5F7] px-2 py-0.5 text-xs text-[#4B585A]">
            {l}
          </span>
        ))}
      </div>

      {/* Meta grid */}
      <div className="space-y-2 rounded-lg bg-[#EEF1F0] p-4">
        <MetaRow label="Reporter" value={m.reporter} />
        <MetaRow label="Assignee" value={m.assignee || "Atanmamış"} />
        <MetaRow label="Sprint" value={m.sprint} />
        <MetaRow label="Story Points" value={m.storyPoints} />
        <MetaRow label="Oluşturulma" value={m.created} />
        <MetaRow label="Güncellenme" value={m.updated} />
      </div>

      {/* Description */}
      {c.description && (
        <div>
          <SectionTitle>Açıklama</SectionTitle>
          <p className="text-sm leading-relaxed text-[#1C2426]">{c.description}</p>
        </div>
      )}

      {/* Acceptance Criteria */}
      {c.acceptanceCriteria.length > 0 && (
        <div>
          <SectionTitle>Kabul Kriterleri</SectionTitle>
          <ul className="space-y-2">
            {c.acceptanceCriteria.map((ac, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-[#0052CC] text-[11px] text-[#0052CC]">
                  ✓
                </span>
                <span>{ac}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Comments */}
      {(c.comments ?? []).length > 0 && (
        <div>
          <SectionTitle>Yorumlar</SectionTitle>
          <div className="space-y-3">
            {(c.comments ?? []).map((cm, i) => (
              <div key={i} className="rounded-lg border border-[#CBD3D3] p-3">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0052CC] text-[11px] font-bold text-white">
                    {cm.author.charAt(0)}
                  </span>
                  <span className="text-sm font-semibold text-[#1C2426]">{cm.author}</span>
                  {cm.role && <span className="text-xs text-[#4B585A]">· {cm.role}</span>}
                  <span className="ml-auto text-xs text-[#5F6C6E]">{cm.date}</span>
                </div>
                <p className="text-sm leading-relaxed text-[#1C2426]">{cm.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function IncidentTemplate({ a }: { a: IncidentArtefact }) {
  const m = a.metadata;
  const c = a.content;
  const sevColor = m.severity.includes("P1")
    ? "#DE350B"
    : m.severity.includes("P2")
      ? "#FF8B00"
      : "#4B585A";
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="rounded px-2.5 py-1 text-sm font-bold"
          style={{ background: "#FFEBE6", color: sevColor }}
        >
          {m.severity}
        </span>
        <Badge text={m.status} />
        {m.affectedUsers && (
          <span className="text-sm text-[#4B585A]">👥 {m.affectedUsers} etkilendi</span>
        )}
      </div>

      {/* Meta */}
      <div className="space-y-2 rounded-lg bg-[#EEF1F0] p-4">
        <MetaRow label="Incident ID" value={m.incidentId} />
        <MetaRow label="Bildiren" value={m.reportedBy} />
        <MetaRow label="Başlangıç" value={m.startTime} />
        <MetaRow label="Çözüm" value={m.resolvedTime} />
        <MetaRow label="Toplam Süre" value={m.duration} />
      </div>

      {/* Summary */}
      {c.summary && (
        <div>
          <SectionTitle>Özet</SectionTitle>
          <p className="text-sm leading-relaxed text-[#1C2426]">{c.summary}</p>
        </div>
      )}

      {/* Timeline */}
      {c.timeline.length > 0 && (
        <div>
          <SectionTitle>Olay Zaman Çizelgesi</SectionTitle>
          <div className="relative ml-2 space-y-0">
            {c.timeline.map((ev, i) => (
              <div key={i} className="flex gap-4 pb-4">
                <div className="flex flex-col items-center">
                  <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#DE350B]" />
                  {i < c.timeline.length - 1 && <div className="mt-1 w-0.5 flex-1 bg-[#CBD3D3]" />}
                </div>
                <div className="pb-0">
                  <span className="text-xs font-bold tabular-nums text-[#DE350B]">{ev.time}</span>
                  <p className="text-sm text-[#1C2426]">{ev.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Impact */}
      {c.impact && (
        <div className="rounded-lg border border-[#FFEBE6] bg-[#FFF5F3] p-4">
          <SectionTitle>Etki</SectionTitle>
          <p className="text-sm text-[#1C2426]">{c.impact}</p>
        </div>
      )}

      {/* Root Cause */}
      {c.rootCause && (
        <div>
          <SectionTitle>Kök Neden</SectionTitle>
          <p className="text-sm leading-relaxed text-[#1C2426]">{c.rootCause}</p>
        </div>
      )}

      {/* Prevention */}
      {c.preventionMeasures.length > 0 && (
        <div>
          <SectionTitle>Önleme Tedbirleri</SectionTitle>
          <ul className="space-y-1.5">
            {c.preventionMeasures.map((m, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00875A]" />
                {m}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MeetingTemplate({ a }: { a: MeetingArtefact }) {
  const m = a.metadata;
  const c = a.content;
  return (
    <div className="space-y-6">
      {/* Meta */}
      <div className="space-y-2 rounded-lg bg-[#EEF1F0] p-4">
        <MetaRow label="Tarih & Saat" value={m.date} />
        <MetaRow label="Konum" value={m.location} />
        <MetaRow label="Organizatör" value={m.organizer} />
        <MetaRow label="Moderatör" value={m.facilitator} />
      </div>

      {/* Attendees */}
      {c.attendees.length > 0 && (
        <div>
          <SectionTitle>Katılımcılar</SectionTitle>
          <div className="space-y-2">
            {c.attendees.map((att, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-[#CBD3D3] px-3 py-2"
              >
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ background: att.present ? "#00875A" : "#5F6C6E" }}
                >
                  {att.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <span className="text-sm font-medium text-[#1C2426]">{att.name}</span>
                  <span className="ml-2 text-xs text-[#4B585A]">{att.role}</span>
                  {att.note && <span className="ml-2 text-xs text-[#5F6C6E]">({att.note})</span>}
                </div>
                <Badge
                  text={att.present ? "Katıldı" : "Katılmadı"}
                  style={
                    att.present
                      ? { bg: "#E3FCEF", text: "#00875A" }
                      : { bg: "#F4F5F7", text: "#5F6C6E" }
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agenda */}
      {c.agenda.length > 0 && (
        <div>
          <SectionTitle>Gündem</SectionTitle>
          <ol className="space-y-1.5">
            {c.agenda.map((item, i) => (
              <li key={i} className="flex gap-2.5 text-sm">
                <span className="font-bold text-[#00875A]">{i + 1}.</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Notes */}
      {c.notes && (
        <div>
          <SectionTitle>Toplantı Notları</SectionTitle>
          <p className="rounded-lg bg-[#EEF1F0] p-3 text-sm leading-relaxed text-[#1C2426]">
            {c.notes}
          </p>
        </div>
      )}

      {/* Action Items */}
      {c.actionItems.length > 0 && (
        <div>
          <SectionTitle>Aksiyon Maddeleri</SectionTitle>
          <div className="space-y-2">
            {c.actionItems.map((ai, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg border border-[#CBD3D3] px-3 py-2.5"
              >
                <div
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 text-[11px] ${ai.done ? "border-[#00875A] bg-[#00875A] text-white" : "border-[#CBD3D3]"}`}
                >
                  {ai.done && "✓"}
                </div>
                <div className="flex-1">
                  <p
                    className={`text-sm ${ai.done ? "text-[#5F6C6E] line-through" : "text-[#1C2426]"}`}
                  >
                    {ai.item}
                  </p>
                  <p className="text-xs text-[#4B585A]">
                    {ai.owner} · Son: {ai.due}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EmailTemplate({ a }: { a: EmailArtefact }) {
  const m = a.metadata;
  const c = a.content;
  return (
    <div className="space-y-4">
      {/* Email header */}
      <div className="space-y-1.5 rounded-lg border border-[#CBD3D3] bg-[#EEF1F0] p-4">
        <div className="flex gap-2 text-sm">
          <span className="w-14 shrink-0 font-semibold text-[#4B585A]">Kimden:</span>
          <span className="text-[#1C2426]">{m.from}</span>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="w-14 shrink-0 font-semibold text-[#4B585A]">Kime:</span>
          <span className="text-[#1C2426]">{m.to}</span>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="w-14 shrink-0 font-semibold text-[#4B585A]">Konu:</span>
          <span className="font-medium text-[#1C2426]">{m.subject}</span>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="w-14 shrink-0 font-semibold text-[#4B585A]">Tarih:</span>
          <span className="text-[#4B585A]">{m.date}</span>
        </div>
      </div>

      {/* Body */}
      <div className="rounded-lg border border-[#CBD3D3] bg-white p-4">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#1C2426]">{c.body}</p>
      </div>

      {/* Reply chain */}
      {(c.replies ?? []).length > 0 && (
        <div>
          <SectionTitle>Yanıt Zinciri</SectionTitle>
          <div className="space-y-3">
            {(c.replies ?? []).map((reply, i) => (
              <div key={i} className="ml-4 rounded-lg border-l-4 border-[#4B585A] bg-[#F4F5F7] p-3">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#1C2426]">{reply.from}</span>
                  <span className="ml-auto text-xs text-[#5F6C6E]">{reply.date}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#1C2426]">
                  {reply.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function UATTemplate({ a }: { a: UATArtefact }) {
  const m = a.metadata;
  const c = a.content;
  const verdictOk = c.overallVerdict === "Approved";
  return (
    <div className="space-y-6">
      {/* Header verdict */}
      <div className="flex flex-wrap items-center gap-3">
        <span
          className="rounded-lg px-4 py-2 text-sm font-bold"
          style={
            verdictOk
              ? { background: "#E3FCEF", color: "#00875A" }
              : { background: "#FFEBE6", color: "#DE350B" }
          }
        >
          {verdictOk ? "✓ APPROVED" : "✗ REJECTED"}
        </span>
        <Badge text={m.status} />
      </div>

      {/* Meta */}
      <div className="space-y-2 rounded-lg bg-[#EEF1F0] p-4">
        <MetaRow label="Test ID" value={m.testId} />
        <MetaRow label="Versiyon" value={m.version} />
        <MetaRow label="Test Eden" value={m.tester} />
        <MetaRow label="Tarih" value={m.date} />
        <MetaRow label="Ortam" value={m.environment} />
      </div>

      {/* Test cases */}
      {c.testCases.length > 0 && (
        <div>
          <SectionTitle>Test Senaryoları</SectionTitle>
          <div className="overflow-hidden rounded-lg border border-[#CBD3D3]">
            <table className="w-full text-sm">
              <thead className="bg-[#EEF1F0]">
                <tr>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-[#4B585A]">ID</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-[#4B585A]">
                    Test
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-[#4B585A]">
                    Beklenen
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-[#4B585A]">
                    Gerçekleşen
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-[#4B585A]">
                    Sonuç
                  </th>
                </tr>
              </thead>
              <tbody>
                {c.testCases.map((tc, i) => (
                  <tr key={i} className="border-t border-[#CBD3D3]">
                    <td className="px-3 py-2.5 text-xs tabular-nums text-[#4B585A]">{tc.id}</td>
                    <td className="px-3 py-2.5">{tc.description}</td>
                    <td className="px-3 py-2.5 text-[#4B585A]">{tc.expected}</td>
                    <td className="px-3 py-2.5 text-[#4B585A]">{tc.actual}</td>
                    <td className="px-3 py-2.5">
                      <Badge
                        text={tc.status}
                        style={
                          tc.status === "Pass"
                            ? { bg: "#E3FCEF", text: "#00875A" }
                            : { bg: "#FFEBE6", text: "#DE350B" }
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comments */}
      {c.comments && (
        <div>
          <SectionTitle>Yorumlar</SectionTitle>
          <p className="rounded-lg bg-[#EEF1F0] p-3 text-sm leading-relaxed text-[#1C2426]">
            {c.comments}
          </p>
        </div>
      )}
    </div>
  );
}

function RequirementTemplate({ a }: { a: RequirementArtefact }) {
  const m = a.metadata;
  const c = a.content;
  return (
    <div className="space-y-6">
      {/* Meta */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded bg-[#FFFAE6] px-2.5 py-0.5 text-sm font-bold tabular-nums text-[#FF8B00]">
          {m.reqId || "—"}
        </span>
        <Badge text={m.status} />
      </div>
      <div className="space-y-2 rounded-lg bg-[#EEF1F0] p-4">
        <MetaRow label="Yazar" value={m.author} />
        <MetaRow label="Tarih" value={m.date} />
      </div>

      {/* Description */}
      {c.description && (
        <div>
          <SectionTitle>Açıklama</SectionTitle>
          <p className="text-sm leading-relaxed text-[#1C2426]">{c.description}</p>
        </div>
      )}

      {/* AC */}
      {c.acceptanceCriteria.length > 0 && (
        <div>
          <SectionTitle>Kabul Kriterleri</SectionTitle>
          <ul className="space-y-2">
            {c.acceptanceCriteria.map((ac, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-[#FF8B00] text-[11px] text-[#FF8B00]">
                  ✓
                </span>
                {ac}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Dependencies */}
      {(c.dependencies ?? []).length > 0 && (
        <div>
          <SectionTitle>Bağımlılıklar</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {(c.dependencies ?? []).map((dep, i) => (
              <span
                key={i}
                className="rounded-full bg-[#FFFAE6] px-3 py-1 text-xs font-medium text-[#FF8B00]"
              >
                {dep}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BugTemplate({ a }: { a: BugArtefact }) {
  const m = a.metadata;
  const c = a.content;
  const sevBg =
    m.severity === "Critical" ? "#FFEBE6" : m.severity === "High" ? "#FFF5F0" : "#FFFAE6";
  const sevClr =
    m.severity === "Critical" ? "#BF2600" : m.severity === "High" ? "#DE350B" : "#FF8B00";
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded bg-[#FFEBE6] px-2.5 py-0.5 text-sm font-bold tabular-nums text-[#BF2600]">
          {m.bugId || "—"}
        </span>
        <span
          className="rounded px-2.5 py-0.5 text-sm font-semibold"
          style={{ background: sevBg, color: sevClr }}
        >
          {m.severity}
        </span>
        <Badge text={m.status} />
      </div>

      {/* Meta */}
      <div className="space-y-2 rounded-lg bg-[#EEF1F0] p-4">
        <MetaRow label="Bildiren" value={m.reporter} />
        <MetaRow label="Atanan" value={m.assignee} />
        <MetaRow label="Tarih" value={m.date} />
        <MetaRow label="Ortam" value={m.environment} />
      </div>

      {/* Steps */}
      {c.stepsToReproduce.length > 0 && (
        <div>
          <SectionTitle>Yeniden Üretme Adımları</SectionTitle>
          <ol className="space-y-1.5">
            {c.stepsToReproduce.map((step, i) => (
              <li key={i} className="flex gap-2.5 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#BF2600] text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Expected vs Actual */}
      <div className="grid gap-4 sm:grid-cols-2">
        {c.expected && (
          <div className="rounded-lg border border-[#E3FCEF] bg-[#E3FCEF]/40 p-3">
            <SectionTitle>Beklenen Davranış</SectionTitle>
            <p className="text-sm text-[#1C2426]">{c.expected}</p>
          </div>
        )}
        {c.actual && (
          <div className="rounded-lg border border-[#FFEBE6] bg-[#FFEBE6]/40 p-3">
            <SectionTitle>Gerçekleşen Davranış</SectionTitle>
            <p className="text-sm text-[#1C2426]">{c.actual}</p>
          </div>
        )}
      </div>

      {/* Additional info */}
      {c.additionalInfo && (
        <div>
          <SectionTitle>Ek Bilgi</SectionTitle>
          <p className="text-sm leading-relaxed text-[#1C2426]">{c.additionalInfo}</p>
        </div>
      )}
    </div>
  );
}

// ── ArtefactModal (main export) ───────────────────────────────────────────

interface Props {
  artefact: Artefact | null;
  onClose: () => void;
}

export function ArtefactModal({ artefact, onClose }: Props) {
  useEffect(() => {
    if (!artefact) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [artefact, onClose]);

  if (!artefact) return null;
  const meta = TYPE_META[artefact.type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="false"
        aria-label={artefact.title}
        className="flex max-h-[92vh] w-full flex-col rounded-t-md bg-white shadow-2xl md:max-w-3xl md:rounded-md"
      >
        {/* Modal header */}
        <div
          className="flex items-start gap-3 rounded-t-md px-5 py-4"
          style={{ background: meta.light }}
        >
          {/* Mobile back button */}
          <button
            type="button"
            aria-label="Kapat"
            onClick={onClose}
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/70 text-sm md:hidden"
          >
            ✕
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold" style={{ color: meta.accent }}>
              {meta.label}
            </p>
            <h3 className="font-semibold leading-snug text-[#1C2426]">{artefact.title}</h3>
          </div>
          {/* Desktop close */}
          <button
            type="button"
            aria-label="Kapat"
            onClick={onClose}
            className="hidden h-7 w-7 items-center justify-center rounded-full bg-white/70 text-sm text-[#4B585A] hover:bg-white md:flex"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {artefact.type === "jira" && <JiraTemplate a={artefact} />}
          {artefact.type === "incident" && <IncidentTemplate a={artefact} />}
          {artefact.type === "meeting" && <MeetingTemplate a={artefact} />}
          {artefact.type === "email" && <EmailTemplate a={artefact} />}
          {artefact.type === "uat" && <UATTemplate a={artefact} />}
          {artefact.type === "requirement" && <RequirementTemplate a={artefact} />}
          {artefact.type === "bug" && <BugTemplate a={artefact} />}
        </div>
      </div>
    </div>
  );
}

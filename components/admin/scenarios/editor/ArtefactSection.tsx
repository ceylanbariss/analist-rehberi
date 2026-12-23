"use client";

import { useState } from "react";
import type {
  Artefact,
  ArtefactType,
  ArtefactComment,
  ArtefactTimelineEvent,
  ArtefactActionItem,
  ArtefactAttendee,
  ArtefactTestCase,
  ArtefactReply,
  JiraArtefact,
  IncidentArtefact,
  MeetingArtefact,
  EmailArtefact,
  UATArtefact,
  RequirementArtefact,
  BugArtefact,
} from "@/types/admin";
import { createEmptyArtefact } from "@/types/admin";

const TYPE_CONFIG: Record<ArtefactType, { label: string; color: string; bg: string }> = {
  jira: { label: "Jira Ticket", color: "#0052CC", bg: "#E8F0FE" },
  incident: { label: "Incident Report", color: "#DE350B", bg: "#FFEBE6" },
  meeting: { label: "Meeting Notes", color: "#00875A", bg: "#E3FCEF" },
  email: { label: "Email Chain", color: "#4B585A", bg: "#F4F5F7" },
  uat: { label: "UAT Feedback", color: "#6554C0", bg: "#EAE6FF" },
  requirement: { label: "Requirement Doc", color: "#FF8B00", bg: "#FFFAE6" },
  bug: { label: "Bug Report", color: "#BF2600", bg: "#FFEBE6" },
};

const TYPE_ICONS: Record<ArtefactType, string> = {
  jira: "🎯",
  incident: "🚨",
  meeting: "📅",
  email: "📧",
  uat: "🧪",
  requirement: "📋",
  bug: "🐛",
};

// ── Shared field helpers ──────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#4B585A]">{label}</label>
      {children}
    </div>
  );
}

const inp =
  "w-full rounded-md border border-[#CBD3D3] px-2.5 py-1.5 text-sm outline-none focus:border-[#2C5A66]";
const ta =
  "w-full resize-y rounded-md border border-[#CBD3D3] px-2.5 py-1.5 text-sm outline-none focus:border-[#2C5A66]";

function ArrayField<T>({
  label,
  items,
  onChange,
  renderItem,
  createItem,
  addLabel = "Ekle",
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (
    item: T,
    index: number,
    update: (v: T) => void,
    remove: () => void
  ) => React.ReactNode;
  createItem: () => T;
  addLabel?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#4B585A]">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, createItem()])}
          className="rounded px-2 py-0.5 text-xs font-medium text-[#2C5A66] hover:bg-[#2C5A66]/10"
        >
          + {addLabel}
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, i) =>
          renderItem(
            item,
            i,
            (v) => onChange(items.map((x, j) => (j === i ? v : x))),
            () => onChange(items.filter((_, j) => j !== i))
          )
        )}
        {items.length === 0 && (
          <p className="rounded-md border border-dashed border-[#CBD3D3] py-2 text-center text-xs text-[#5F6C6E]">
            Henüz yok
          </p>
        )}
      </div>
    </div>
  );
}

function StringArrayField({
  label,
  items,
  onChange,
  placeholder = "",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  return (
    <ArrayField
      label={label}
      items={items}
      onChange={onChange}
      createItem={() => ""}
      renderItem={(item, i, update, remove) => (
        <div key={i} className="flex gap-1.5">
          <input
            value={item}
            onChange={(e) => update(e.target.value)}
            placeholder={placeholder}
            className={inp + " flex-1"}
          />
          <button
            type="button"
            onClick={remove}
            className="rounded px-2 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
          >
            ✕
          </button>
        </div>
      )}
    />
  );
}

// ── Type-specific forms ───────────────────────────────────────────────────

function JiraForm({
  draft,
  onChange,
}: {
  draft: JiraArtefact;
  onChange: (a: JiraArtefact) => void;
}) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Jira ID">
          <input
            value={m.jiraId}
            onChange={(e) => um({ jiraId: e.target.value })}
            placeholder="PROJ-247"
            className={inp}
          />
        </Field>
        <Field label="Status">
          <select value={m.status} onChange={(e) => um({ status: e.target.value })} className={inp}>
            {["To Do", "In Progress", "In Review", "Done", "Blocked"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Priority">
          <select
            value={m.priority}
            onChange={(e) => um({ priority: e.target.value })}
            className={inp}
          >
            {["Low", "Medium", "High", "Critical"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Story Points">
          <input
            type="number"
            value={m.storyPoints ?? 0}
            onChange={(e) => um({ storyPoints: Number(e.target.value) })}
            className={inp}
          />
        </Field>
        <Field label="Reporter">
          <input
            value={m.reporter}
            onChange={(e) => um({ reporter: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Assignee">
          <input
            value={m.assignee}
            onChange={(e) => um({ assignee: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Sprint">
          <input
            value={m.sprint ?? ""}
            onChange={(e) => um({ sprint: e.target.value })}
            placeholder="Sprint 14"
            className={inp}
          />
        </Field>
        <Field label="Labels (virgülle)">
          <input
            value={(m.labels ?? []).join(", ")}
            onChange={(e) =>
              um({
                labels: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            placeholder="UX, backend"
            className={inp}
          />
        </Field>
        <Field label="Oluşturulma">
          <input
            value={m.created}
            onChange={(e) => um({ created: e.target.value })}
            placeholder="15 Oca 2024"
            className={inp}
          />
        </Field>
        <Field label="Güncellenme">
          <input
            value={m.updated}
            onChange={(e) => um({ updated: e.target.value })}
            placeholder="20 Oca 2024"
            className={inp}
          />
        </Field>
      </div>
      <Field label="Açıklama">
        <textarea
          value={c.description}
          onChange={(e) => uc({ description: e.target.value })}
          rows={3}
          className={ta}
        />
      </Field>
      <StringArrayField
        label="Kabul Kriterleri"
        items={c.acceptanceCriteria}
        onChange={(v) => uc({ acceptanceCriteria: v })}
        placeholder="Kriter..."
      />
      <ArrayField<ArtefactComment>
        label="Yorumlar"
        items={c.comments ?? []}
        onChange={(v) => uc({ comments: v })}
        createItem={() => ({ author: "", role: "", date: "", text: "" })}
        addLabel="Yorum Ekle"
        renderItem={(item, i, update, remove) => (
          <div key={i} className="space-y-1.5 rounded-md border border-[#CBD3D3] p-2">
            <div className="flex gap-2">
              <input
                value={item.author}
                onChange={(e) => update({ ...item, author: e.target.value })}
                placeholder="Yazar"
                className={inp + " flex-1"}
              />
              <input
                value={item.role ?? ""}
                onChange={(e) => update({ ...item, role: e.target.value })}
                placeholder="Rol"
                className={inp + " w-32"}
              />
              <input
                value={item.date}
                onChange={(e) => update({ ...item, date: e.target.value })}
                placeholder="18 Oca 2024"
                className={inp + " w-32"}
              />
              <button
                type="button"
                onClick={remove}
                className="rounded px-1.5 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
              >
                ✕
              </button>
            </div>
            <textarea
              value={item.text}
              onChange={(e) => update({ ...item, text: e.target.value })}
              rows={2}
              placeholder="Yorum metni..."
              className={ta}
            />
          </div>
        )}
      />
    </div>
  );
}

function IncidentForm({
  draft,
  onChange,
}: {
  draft: IncidentArtefact;
  onChange: (a: IncidentArtefact) => void;
}) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Incident ID">
          <input
            value={m.incidentId}
            onChange={(e) => um({ incidentId: e.target.value })}
            placeholder="INC-2024-089"
            className={inp}
          />
        </Field>
        <Field label="Severity">
          <select
            value={m.severity}
            onChange={(e) => um({ severity: e.target.value })}
            className={inp}
          >
            {["P1 — Kritik", "P2 — Yüksek", "P3 — Orta", "P4 — Düşük"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select value={m.status} onChange={(e) => um({ status: e.target.value })} className={inp}>
            {["Açık", "İnceleniyor", "Çözüldü", "Kapatıldı"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Bildiren">
          <input
            value={m.reportedBy}
            onChange={(e) => um({ reportedBy: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Etkilenen Kullanıcı">
          <input
            value={m.affectedUsers ?? ""}
            onChange={(e) => um({ affectedUsers: e.target.value })}
            placeholder="~1.200"
            className={inp}
          />
        </Field>
        <Field label="Başlangıç Zamanı">
          <input
            value={m.startTime}
            onChange={(e) => um({ startTime: e.target.value })}
            placeholder="19 Oca 2024, 14:23"
            className={inp}
          />
        </Field>
        <Field label="Çözüm Zamanı">
          <input
            value={m.resolvedTime ?? ""}
            onChange={(e) => um({ resolvedTime: e.target.value })}
            placeholder="19 Oca 2024, 16:41"
            className={inp}
          />
        </Field>
        <Field label="Süre">
          <input
            value={m.duration ?? ""}
            onChange={(e) => um({ duration: e.target.value })}
            placeholder="2 saat 18 dakika"
            className={inp}
          />
        </Field>
      </div>
      <Field label="Özet">
        <textarea
          value={c.summary}
          onChange={(e) => uc({ summary: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
      <ArrayField<ArtefactTimelineEvent>
        label="Zaman Çizelgesi"
        items={c.timeline}
        onChange={(v) => uc({ timeline: v })}
        createItem={() => ({ time: "", event: "" })}
        addLabel="Olay Ekle"
        renderItem={(item, i, update, remove) => (
          <div key={i} className="flex gap-2">
            <input
              value={item.time}
              onChange={(e) => update({ ...item, time: e.target.value })}
              placeholder="14:23"
              className={inp + " w-24"}
            />
            <input
              value={item.event}
              onChange={(e) => update({ ...item, event: e.target.value })}
              placeholder="Olay açıklaması"
              className={inp + " flex-1"}
            />
            <button
              type="button"
              onClick={remove}
              className="rounded px-1.5 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
            >
              ✕
            </button>
          </div>
        )}
      />
      <Field label="Etki">
        <textarea
          value={c.impact}
          onChange={(e) => uc({ impact: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
      <Field label="Kök Neden">
        <textarea
          value={c.rootCause}
          onChange={(e) => uc({ rootCause: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
      <StringArrayField
        label="Önleme Tedbirleri"
        items={c.preventionMeasures}
        onChange={(v) => uc({ preventionMeasures: v })}
        placeholder="Tedbir..."
      />
    </div>
  );
}

function MeetingForm({
  draft,
  onChange,
}: {
  draft: MeetingArtefact;
  onChange: (a: MeetingArtefact) => void;
}) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Tarih & Saat">
          <input
            value={m.date}
            onChange={(e) => um({ date: e.target.value })}
            placeholder="22 Oca 2024, 10:00–11:30"
            className={inp}
          />
        </Field>
        <Field label="Konum / Link">
          <input
            value={m.location ?? ""}
            onChange={(e) => um({ location: e.target.value })}
            placeholder="Toplantı Odası B / Zoom"
            className={inp}
          />
        </Field>
        <Field label="Organizatör">
          <input
            value={m.organizer}
            onChange={(e) => um({ organizer: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Moderatör">
          <input
            value={m.facilitator ?? ""}
            onChange={(e) => um({ facilitator: e.target.value })}
            className={inp}
          />
        </Field>
      </div>
      <ArrayField<ArtefactAttendee>
        label="Katılımcılar"
        items={c.attendees}
        onChange={(v) => uc({ attendees: v })}
        createItem={() => ({ name: "", role: "", present: true, note: "" })}
        addLabel="Katılımcı Ekle"
        renderItem={(item, i, update, remove) => (
          <div key={i} className="flex items-center gap-2">
            <input
              value={item.name}
              onChange={(e) => update({ ...item, name: e.target.value })}
              placeholder="Ad Soyad"
              className={inp + " flex-1"}
            />
            <input
              value={item.role}
              onChange={(e) => update({ ...item, role: e.target.value })}
              placeholder="Rol"
              className={inp + " w-36"}
            />
            <select
              value={item.present ? "true" : "false"}
              onChange={(e) => update({ ...item, present: e.target.value === "true" })}
              className={inp + " w-28"}
            >
              <option value="true">Katıldı</option>
              <option value="false">Katılmadı</option>
            </select>
            <input
              value={item.note ?? ""}
              onChange={(e) => update({ ...item, note: e.target.value })}
              placeholder="Not"
              className={inp + " w-28"}
            />
            <button
              type="button"
              onClick={remove}
              className="rounded px-1.5 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
            >
              ✕
            </button>
          </div>
        )}
      />
      <StringArrayField
        label="Gündem"
        items={c.agenda}
        onChange={(v) => uc({ agenda: v })}
        placeholder="Gündem maddesi..."
      />
      <Field label="Toplantı Notları">
        <textarea
          value={c.notes}
          onChange={(e) => uc({ notes: e.target.value })}
          rows={3}
          className={ta}
        />
      </Field>
      <ArrayField<ArtefactActionItem>
        label="Aksiyon Maddeleri"
        items={c.actionItems}
        onChange={(v) => uc({ actionItems: v })}
        createItem={() => ({ item: "", owner: "", due: "", done: false })}
        addLabel="Aksiyon Ekle"
        renderItem={(item, i, update, remove) => (
          <div key={i} className="flex items-center gap-2">
            <input
              value={item.item}
              onChange={(e) => update({ ...item, item: e.target.value })}
              placeholder="Aksiyon"
              className={inp + " flex-1"}
            />
            <input
              value={item.owner}
              onChange={(e) => update({ ...item, owner: e.target.value })}
              placeholder="Sorumlu"
              className={inp + " w-32"}
            />
            <input
              value={item.due}
              onChange={(e) => update({ ...item, due: e.target.value })}
              placeholder="Son tarih"
              className={inp + " w-28"}
            />
            <select
              value={item.done ? "true" : "false"}
              onChange={(e) => update({ ...item, done: e.target.value === "true" })}
              className={inp + " w-24"}
            >
              <option value="false">Açık</option>
              <option value="true">Tamamlandı</option>
            </select>
            <button
              type="button"
              onClick={remove}
              className="rounded px-1.5 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
            >
              ✕
            </button>
          </div>
        )}
      />
    </div>
  );
}

function EmailForm({
  draft,
  onChange,
}: {
  draft: EmailArtefact;
  onChange: (a: EmailArtefact) => void;
}) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Gönderen">
          <input
            value={m.from}
            onChange={(e) => um({ from: e.target.value })}
            placeholder="Ayşe Kaya <ayse@firma.com>"
            className={inp}
          />
        </Field>
        <Field label="Alıcı">
          <input value={m.to} onChange={(e) => um({ to: e.target.value })} className={inp} />
        </Field>
        <Field label="Konu">
          <input
            value={m.subject}
            onChange={(e) => um({ subject: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Tarih">
          <input
            value={m.date}
            onChange={(e) => um({ date: e.target.value })}
            placeholder="20 Oca 2024, 09:15"
            className={inp}
          />
        </Field>
      </div>
      <Field label="E-posta İçeriği">
        <textarea
          value={c.body}
          onChange={(e) => uc({ body: e.target.value })}
          rows={5}
          className={ta}
        />
      </Field>
      <ArrayField<ArtefactReply>
        label="Yanıtlar"
        items={c.replies ?? []}
        onChange={(v) => uc({ replies: v })}
        createItem={() => ({ from: "", date: "", body: "" })}
        addLabel="Yanıt Ekle"
        renderItem={(item, i, update, remove) => (
          <div key={i} className="space-y-1.5 rounded-md border border-[#CBD3D3] p-2">
            <div className="flex gap-2">
              <input
                value={item.from}
                onChange={(e) => update({ ...item, from: e.target.value })}
                placeholder="Gönderen"
                className={inp + " flex-1"}
              />
              <input
                value={item.date}
                onChange={(e) => update({ ...item, date: e.target.value })}
                placeholder="Tarih"
                className={inp + " w-36"}
              />
              <button
                type="button"
                onClick={remove}
                className="rounded px-1.5 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
              >
                ✕
              </button>
            </div>
            <textarea
              value={item.body}
              onChange={(e) => update({ ...item, body: e.target.value })}
              rows={2}
              placeholder="Yanıt metni..."
              className={ta}
            />
          </div>
        )}
      />
    </div>
  );
}

function UATForm({ draft, onChange }: { draft: UATArtefact; onChange: (a: UATArtefact) => void }) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Test ID">
          <input
            value={m.testId}
            onChange={(e) => um({ testId: e.target.value })}
            placeholder="UAT-TC-014"
            className={inp}
          />
        </Field>
        <Field label="Versiyon">
          <input
            value={m.version}
            onChange={(e) => um({ version: e.target.value })}
            placeholder="v0.8.2-beta"
            className={inp}
          />
        </Field>
        <Field label="Test Eden">
          <input
            value={m.tester}
            onChange={(e) => um({ tester: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Tarih">
          <input
            value={m.date}
            onChange={(e) => um({ date: e.target.value })}
            placeholder="23 Oca 2024"
            className={inp}
          />
        </Field>
        <Field label="Ortam">
          <input
            value={m.environment}
            onChange={(e) => um({ environment: e.target.value })}
            placeholder="Staging"
            className={inp}
          />
        </Field>
        <Field label="Durum">
          <select value={m.status} onChange={(e) => um({ status: e.target.value })} className={inp}>
            {["In Review", "Approved", "Rejected"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <ArrayField<ArtefactTestCase>
        label="Test Senaryoları"
        items={c.testCases}
        onChange={(v) => uc({ testCases: v })}
        createItem={() => ({ id: "", description: "", expected: "", actual: "", status: "Pass" })}
        addLabel="Test Case Ekle"
        renderItem={(item, i, update, remove) => (
          <div key={i} className="space-y-1.5 rounded-md border border-[#CBD3D3] p-2">
            <div className="flex gap-2">
              <input
                value={item.id}
                onChange={(e) => update({ ...item, id: e.target.value })}
                placeholder="TC-01"
                className={inp + " w-20"}
              />
              <input
                value={item.description}
                onChange={(e) => update({ ...item, description: e.target.value })}
                placeholder="Açıklama"
                className={inp + " flex-1"}
              />
              <select
                value={item.status}
                onChange={(e) => update({ ...item, status: e.target.value as "Pass" | "Fail" })}
                className={inp + " w-20"}
              >
                <option>Pass</option>
                <option>Fail</option>
              </select>
              <button
                type="button"
                onClick={remove}
                className="rounded px-1.5 text-xs text-[#DE350B] hover:bg-[#FFEBE6]"
              >
                ✕
              </button>
            </div>
            <input
              value={item.expected}
              onChange={(e) => update({ ...item, expected: e.target.value })}
              placeholder="Beklenen..."
              className={inp}
            />
            <input
              value={item.actual}
              onChange={(e) => update({ ...item, actual: e.target.value })}
              placeholder="Gerçekleşen..."
              className={inp}
            />
          </div>
        )}
      />
      <Field label="Genel Karar">
        <select
          value={c.overallVerdict}
          onChange={(e) => uc({ overallVerdict: e.target.value as "Approved" | "Rejected" })}
          className={inp}
        >
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </Field>
      <Field label="Yorumlar">
        <textarea
          value={c.comments ?? ""}
          onChange={(e) => uc({ comments: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
    </div>
  );
}

function RequirementForm({
  draft,
  onChange,
}: {
  draft: RequirementArtefact;
  onChange: (a: RequirementArtefact) => void;
}) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Gereksinim ID">
          <input
            value={m.reqId}
            onChange={(e) => um({ reqId: e.target.value })}
            placeholder="REQ-042"
            className={inp}
          />
        </Field>
        <Field label="Yazar">
          <input
            value={m.author}
            onChange={(e) => um({ author: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Tarih">
          <input
            value={m.date}
            onChange={(e) => um({ date: e.target.value })}
            placeholder="20 Oca 2024"
            className={inp}
          />
        </Field>
        <Field label="Durum">
          <select value={m.status} onChange={(e) => um({ status: e.target.value })} className={inp}>
            {["Draft", "Review", "Approved", "Deprecated"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Açıklama">
        <textarea
          value={c.description}
          onChange={(e) => uc({ description: e.target.value })}
          rows={4}
          className={ta}
        />
      </Field>
      <StringArrayField
        label="Kabul Kriterleri"
        items={c.acceptanceCriteria}
        onChange={(v) => uc({ acceptanceCriteria: v })}
        placeholder="Kriter..."
      />
      <StringArrayField
        label="Bağımlılıklar"
        items={c.dependencies ?? []}
        onChange={(v) => uc({ dependencies: v })}
        placeholder="REQ-010..."
      />
    </div>
  );
}

function BugForm({ draft, onChange }: { draft: BugArtefact; onChange: (a: BugArtefact) => void }) {
  const m = draft.metadata;
  const c = draft.content;
  const um = (p: Partial<typeof m>) => onChange({ ...draft, metadata: { ...m, ...p } });
  const uc = (p: Partial<typeof c>) => onChange({ ...draft, content: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Bug ID">
          <input
            value={m.bugId}
            onChange={(e) => um({ bugId: e.target.value })}
            placeholder="BUG-2024-112"
            className={inp}
          />
        </Field>
        <Field label="Severity">
          <select
            value={m.severity}
            onChange={(e) => um({ severity: e.target.value })}
            className={inp}
          >
            {["Critical", "High", "Medium", "Low"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select value={m.status} onChange={(e) => um({ status: e.target.value })} className={inp}>
            {["Open", "In Progress", "Fixed", "Verified", "Closed"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Bildiren">
          <input
            value={m.reporter}
            onChange={(e) => um({ reporter: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Atanan">
          <input
            value={m.assignee ?? ""}
            onChange={(e) => um({ assignee: e.target.value })}
            className={inp}
          />
        </Field>
        <Field label="Tarih">
          <input
            value={m.date}
            onChange={(e) => um({ date: e.target.value })}
            placeholder="21 Oca 2024"
            className={inp}
          />
        </Field>
        <Field label="Ortam">
          <input
            value={m.environment}
            onChange={(e) => um({ environment: e.target.value })}
            placeholder="Production / Staging"
            className={inp}
          />
        </Field>
      </div>
      <StringArrayField
        label="Yeniden Üretme Adımları"
        items={c.stepsToReproduce}
        onChange={(v) => uc({ stepsToReproduce: v })}
        placeholder="Adım..."
      />
      <Field label="Beklenen Davranış">
        <textarea
          value={c.expected}
          onChange={(e) => uc({ expected: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
      <Field label="Gerçekleşen Davranış">
        <textarea
          value={c.actual}
          onChange={(e) => uc({ actual: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
      <Field label="Ek Bilgi">
        <textarea
          value={c.additionalInfo ?? ""}
          onChange={(e) => uc({ additionalInfo: e.target.value })}
          rows={2}
          className={ta}
        />
      </Field>
    </div>
  );
}

// ── Main ArtefactSection ──────────────────────────────────────────────────

interface Props {
  documents: Artefact[];
  onChange: (documents: Artefact[]) => void;
}

type ModalState =
  | { mode: "closed" }
  | { mode: "pick-type" }
  | { mode: "edit"; draft: Artefact; isNew: boolean };

export function ArtefactSection({ documents, onChange }: Props) {
  const [modal, setModal] = useState<ModalState>({ mode: "closed" });

  function openNew() {
    setModal({ mode: "pick-type" });
  }

  function pickType(type: ArtefactType) {
    setModal({ mode: "edit", draft: createEmptyArtefact(type), isNew: true });
  }

  function openEdit(artefact: Artefact) {
    setModal({ mode: "edit", draft: { ...artefact }, isNew: false });
  }

  function remove(id: string) {
    onChange(documents.filter((d) => d.id !== id));
  }

  function save() {
    if (modal.mode !== "edit") return;
    const { draft, isNew } = modal;
    if (isNew) {
      onChange([...documents, draft]);
    } else {
      onChange(documents.map((d) => (d.id === draft.id ? draft : d)));
    }
    setModal({ mode: "closed" });
  }

  function updateDraft(updated: Artefact) {
    if (modal.mode !== "edit") return;
    setModal({ ...modal, draft: updated });
  }

  const isOpen = modal.mode !== "closed";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#4B585A]">Dokümanlar</h3>
        <button
          type="button"
          onClick={openNew}
          className="rounded border border-[#2C5A66] px-3 py-1.5 text-xs font-medium text-[#2C5A66] hover:bg-[#2C5A66]/5"
        >
          Doküman ekle
        </button>
      </div>

      {/* Artefact list */}
      {documents.length === 0 ? (
        <p className="rounded border border-dashed border-[#CBD3D3] py-6 text-center text-sm text-[#5F6C6E]">
          Bu seviye için henüz doküman yok.
        </p>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => {
            const cfg = TYPE_CONFIG[doc.type];
            return (
              <div
                key={doc.id}
                className="flex items-center gap-3 rounded border border-[#CBD3D3] bg-white px-4 py-3"
              >
                <span className="text-lg">{TYPE_ICONS[doc.type]}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#1C2426]">
                    {doc.title || "(Başlıksız)"}
                  </p>
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    {cfg.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(doc)}
                  className="rounded px-2.5 py-1 text-xs font-medium text-[#2C5A66] hover:bg-[#2C5A66]/5"
                >
                  Düzenle
                </button>
                <button
                  type="button"
                  onClick={() => remove(doc.id)}
                  className="rounded px-2.5 py-1 text-xs font-medium text-[#DE350B] hover:bg-[#FFEBE6]"
                >
                  Sil
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal({ mode: "closed" });
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-md bg-white shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-[#CBD3D3] px-6 py-4">
              <h3 className="font-semibold text-[#1C2426]">
                {modal.mode === "pick-type"
                  ? "Artefact Tipi Seç"
                  : modal.mode === "edit"
                    ? `${modal.isNew ? "Yeni" : "Düzenle"} — ${TYPE_CONFIG[modal.draft.type].label}`
                    : ""}
              </h3>
              <button
                type="button"
                onClick={() => setModal({ mode: "closed" })}
                className="text-[#4B585A] hover:text-[#1C2426]"
              >
                ✕
              </button>
            </div>

            {/* Modal body */}
            <div className="flex-1 overflow-y-auto p-6">
              {modal.mode === "pick-type" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(Object.keys(TYPE_CONFIG) as ArtefactType[]).map((type) => {
                    const cfg = TYPE_CONFIG[type];
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => pickType(type)}
                        className="flex items-center gap-3 rounded border border-[#CBD3D3] p-4 text-left transition-colors hover:border-[#2C5A66] hover:bg-[#2C5A66]/5"
                      >
                        <span className="text-2xl">{TYPE_ICONS[type]}</span>
                        <div>
                          <p className="text-sm font-semibold text-[#1C2426]">{cfg.label}</p>
                          <span
                            className="inline-block rounded-full px-2 py-0.5 text-xs font-medium"
                            style={{ background: cfg.bg, color: cfg.color }}
                          >
                            {type}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {modal.mode === "edit" && (
                <div className="space-y-4">
                  {/* Title field - always present */}
                  <Field label="Başlık">
                    <input
                      value={modal.draft.title}
                      onChange={(e) => updateDraft({ ...modal.draft, title: e.target.value })}
                      placeholder="Artefact başlığı..."
                      className={inp}
                    />
                  </Field>

                  {/* Type-specific form */}
                  {modal.draft.type === "jira" && (
                    <JiraForm draft={modal.draft} onChange={updateDraft} />
                  )}
                  {modal.draft.type === "incident" && (
                    <IncidentForm draft={modal.draft} onChange={updateDraft} />
                  )}
                  {modal.draft.type === "meeting" && (
                    <MeetingForm draft={modal.draft} onChange={updateDraft} />
                  )}
                  {modal.draft.type === "email" && (
                    <EmailForm draft={modal.draft} onChange={updateDraft} />
                  )}
                  {modal.draft.type === "uat" && (
                    <UATForm draft={modal.draft} onChange={updateDraft} />
                  )}
                  {modal.draft.type === "requirement" && (
                    <RequirementForm draft={modal.draft} onChange={updateDraft} />
                  )}
                  {modal.draft.type === "bug" && (
                    <BugForm draft={modal.draft} onChange={updateDraft} />
                  )}
                </div>
              )}
            </div>

            {/* Modal footer */}
            {modal.mode === "edit" && (
              <div className="flex justify-end gap-2 border-t border-[#CBD3D3] px-6 py-4">
                <button
                  type="button"
                  onClick={() => setModal({ mode: "closed" })}
                  className="rounded px-4 py-2 text-sm text-[#4B585A] hover:bg-[#F4F5F7]"
                >
                  İptal
                </button>
                <button
                  type="button"
                  onClick={save}
                  className="rounded bg-[#2C5A66] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                  {modal.isNew ? "Ekle" : "Kaydet"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

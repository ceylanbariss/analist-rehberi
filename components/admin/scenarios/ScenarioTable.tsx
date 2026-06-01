"use client";

import { StatusBadge } from "@/components/admin/scenarios/StatusBadge";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import { db } from "@/lib/firebase";
import type { AdminScenario, ScenarioStatus } from "@/types/admin";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { CheckCircle2, Copy, ImageIcon, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { uploadScenarioThumbnail } from "@/lib/scenarios/upload-thumbnail";

const sectorColors: Record<string, string> = {
  fintech: "bg-[#E8F5E9] text-[#2E7D32]",
  "e-ticaret": "bg-[#FBE9E7] text-[#C77B5C]",
  "sağlık tech": "bg-[#E3F2FD] text-[#1565C0]",
  eğitim: "bg-[#F3E5F5] text-[#6A1B9A]",
  lojistik: "bg-[#FFF3E0] text-[#E65100]",
};

function sectorBadge(sector: string) {
  const key = sector.toLowerCase();
  const cls = sectorColors[key] ?? "bg-[#F2EEE6] text-[#767676]";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{sector}</span>;
}

function LevelDots({ scenario }: { scenario: AdminScenario }) {
  const levels = ["stajyer", "mid", "senior"] as const;
  return (
    <div className="flex items-center gap-1.5" title="Stajyer / Mid / Senior">
      {levels.map((l) => {
        const filled = scenario.levels[l]?.blocks?.length > 0;
        return (
          <span
            key={l}
            className={`h-2.5 w-2.5 rounded-full border ${
              filled ? "border-[#32533B] bg-[#32533B]" : "border-[#C8C0B0] bg-transparent"
            }`}
            title={l}
          />
        );
      })}
    </div>
  );
}

interface ActionsMenuProps {
  scenario: AdminScenario;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ScenarioStatus) => void;
  onPhotoUploaded?: (id: string, url: string) => void;
}

function ActionsMenu({ scenario, onDelete, onStatusChange, onPhotoUploaded }: ActionsMenuProps) {
  const { role } = useAdminAuth();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadScenarioThumbnail(scenario.id, file);
      onPhotoUploaded?.(scenario.id, url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Fotoğraf yüklenemedi.";
      setUploadError(msg);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const allStatusOptions: { label: string; value: ScenarioStatus }[] = [
    { label: "Taslak yap", value: "draft" },
    { label: "İncelemeye al", value: "review" },
    { label: "Yayınla", value: "published" },
    { label: "Arşivle", value: "archived" },
  ];
  const statusOptions = allStatusOptions.filter((o) => o.value !== scenario.status);

  function handleOpen() {
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    }
    setOpen((v) => !v);
  }

  return (
    <div className="relative">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handlePhotoSelect}
      />
      <button
        ref={btnRef}
        onClick={handleOpen}
        className="rounded p-1 text-[#A0A0A0] hover:bg-[#F2EEE6] hover:text-[#32533B]"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="fixed z-20 w-56 rounded-lg border border-[#E8E2D4] bg-white py-1 shadow-md"
            style={{ top: pos.top, right: pos.right }}
          >
            {uploadError && (
              <div className="mx-2 mb-1 rounded bg-red-50 px-2 py-1.5 text-xs text-red-700">
                {uploadError}
              </div>
            )}
            <Link
              href={`/admin/senaryolar/${scenario.id}`}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[#1A1A1A] hover:bg-[#FAF8F3]"
              onClick={() => setOpen(false)}
            >
              <Pencil size={13} /> Düzenle
            </Link>
            <button
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#1A1A1A] hover:bg-[#FAF8F3]"
              onClick={() => {
                setOpen(false);
              }}
            >
              <Copy size={13} /> Kopyala
            </button>
            <button
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#1A1A1A] hover:bg-[#FAF8F3] disabled:opacity-50"
              disabled={uploading}
              onClick={() => {
                setOpen(false);
                fileInputRef.current?.click();
              }}
            >
              <ImageIcon size={13} />
              {uploading
                ? "Yükleniyor..."
                : scenario.thumbnailUrl
                  ? "Kapak Fotoğrafını Değiştir"
                  : "Kapak Fotoğrafı Ekle"}
            </button>
            {statusOptions.map((o) => (
              <button
                key={o.value}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#1A1A1A] hover:bg-[#FAF8F3]"
                onClick={() => {
                  onStatusChange(scenario.id, o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </button>
            ))}
            {(role === "admin" || role === "super_admin") && (
              <button
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                onClick={() => {
                  onDelete(scenario.id);
                  setOpen(false);
                }}
              >
                <Trash2 size={13} /> Sil
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

interface Props {
  scenarios: AdminScenario[];
  onRefresh: () => void;
}

export function ScenarioTable({ scenarios, onRefresh }: Props) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  function handlePhotoUploaded() {
    setToastMsg("Kapak fotoğrafı güncellendi");
    setTimeout(() => setToastMsg(null), 3000);
    onRefresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Bu senaryoyu silmek istediğinizden emin misiniz?")) return;
    await updateDoc(doc(db, "scenarios", id), { status: "archived" });
    onRefresh();
  }

  async function handleStatusChange(id: string, status: ScenarioStatus) {
    const payload: Record<string, unknown> = { status, updatedAt: serverTimestamp() };
    if (status === "published") payload.publishedAt = serverTimestamp();
    await updateDoc(doc(db, "scenarios", id), payload);
    if (status === "published") {
      setToastMsg("Senaryo yayınlandı");
      setTimeout(() => setToastMsg(null), 3000);
    }
    onRefresh();
  }

  if (scenarios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#E8E2D4] bg-white py-20">
        <FileTextIcon />
        <p className="mt-4 text-base font-medium text-[#1A1A1A]">Henüz senaryo eklenmemiş</p>
        <p className="mt-1 text-sm text-[#767676]">İlk senaryonu oluşturarak başla.</p>
        <Link
          href="/admin/senaryolar/yeni"
          className="mt-6 flex items-center gap-2 rounded-lg bg-[#C77B5C] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          + İlk Senaryonu Oluştur
        </Link>
      </div>
    );
  }

  return (
    <>
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-[#32533B] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 size={15} />
          {toastMsg}
        </div>
      )}
      <div className="overflow-hidden rounded-xl border border-[#E8E2D4] bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#F2EEE6]">
              {["Başlık", "Sektör", "Seviyeler", "Durum", "Son Güncelleme", ""].map((h) => (
                <th
                  key={h}
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#767676]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s, i) => (
              <tr
                key={s.id}
                className={`border-b border-[#E8E2D4] hover:bg-[#FAF8F3] ${
                  i === scenarios.length - 1 ? "border-b-0" : ""
                }`}
              >
                <td className="px-6 py-3">
                  <Link
                    href={`/admin/senaryolar/${s.id}`}
                    className="font-medium text-[#1A1A1A] hover:text-[#32533B]"
                  >
                    {s.title || "(başlıksız)"}
                  </Link>
                </td>
                <td className="px-6 py-3">{sectorBadge(s.sector || "—")}</td>
                <td className="px-6 py-3">
                  <LevelDots scenario={s} />
                </td>
                <td className="px-6 py-3">
                  <StatusBadge status={s.status} />
                </td>
                <td className="px-6 py-3 text-[#767676]">
                  {s.updatedAt
                    ? formatDistanceToNow(s.updatedAt.toDate(), {
                        addSuffix: true,
                        locale: tr,
                      })
                    : "—"}
                </td>
                <td className="px-6 py-3">
                  <ActionsMenu
                    scenario={s}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    onPhotoUploaded={handlePhotoUploaded}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function FileTextIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#C8C0B0" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

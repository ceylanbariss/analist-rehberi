"use client";

import { StatusBadge } from "@/components/admin/scenarios/StatusBadge";
import { useAdminAuth } from "@/components/admin/AdminGuard";
import { db } from "@/lib/firebase";
import type { AdminScenario, ScenarioStatus } from "@/types/admin";
import { addDoc, collection, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { CheckCircle2, Copy, ImageIcon, MoreHorizontal, Pencil } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { uploadScenarioThumbnail } from "@/lib/scenarios/upload-thumbnail";

const sectorColors: Record<string, string> = {
  fintech: "bg-[#E3EBED] text-[#35616E]",
  "e-ticaret": "bg-[#E3EBED] text-[#35616E]",
  "sağlık tech": "bg-[#E1E9E8] text-[#35616E]",
  eğitim: "bg-[#E6E4EC] text-[#5D5478]",
  lojistik: "bg-[#F0E1D8] text-[#8A3F1F]",
};

function sectorBadge(sector: string) {
  const key = sector.toLowerCase();
  const cls = sectorColors[key] ?? "bg-[#DCE2E1] text-[#4B585A]";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{sector}</span>;
}

function LevelDots({ scenario }: { scenario: AdminScenario }) {
  const levels = ["stajyer", "mid", "senior"] as const;
  return (
    <div
      className="flex items-center gap-1.5"
      title="İçeriği hazır seviyeler: stajyer, mid, senior"
    >
      {levels.map((l) => {
        const filled = (scenario.levels?.[l]?.blocks?.length ?? 0) > 0;
        return (
          <span
            key={l}
            className={`h-2.5 w-2.5 rounded-full border ${
              filled ? "border-[#2C5A66] bg-[#2C5A66]" : "border-[#9CA8A9] bg-transparent"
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
  onCopy: (scenario: AdminScenario) => void;
  onStatusChange: (id: string, status: ScenarioStatus) => void;
  onPhotoUploaded?: (id: string, url: string) => void;
}

function ActionsMenu({ scenario, onCopy, onStatusChange, onPhotoUploaded }: ActionsMenuProps) {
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
      setPos({
        top: Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - 330)),
        right: window.innerWidth - rect.right,
      });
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
        aria-label={`${scenario.title || "Senaryo"} için işlemler`}
        className="grid h-11 w-11 place-items-center rounded text-[#4B585A] hover:bg-[#DCE2E1] hover:text-[#2C5A66]"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="fixed z-20 w-56 rounded border border-[#CBD3D3] bg-white py-1 shadow-md"
            style={{ top: pos.top, right: pos.right }}
          >
            {uploadError && (
              <div className="mx-2 mb-1 rounded bg-red-50 px-2 py-1.5 text-xs text-red-700">
                {uploadError}
              </div>
            )}
            <Link
              href={`/admin/senaryolar/${scenario.id}`}
              className="flex items-center gap-2 px-3 py-3 text-sm text-[#1C2426] hover:bg-[#E9EDEC]"
              onClick={() => setOpen(false)}
            >
              <Pencil size={13} /> Düzenle
            </Link>
            <button
              className="flex w-full items-center gap-2 px-3 py-3 text-sm text-[#1C2426] hover:bg-[#E9EDEC]"
              onClick={() => {
                onCopy(scenario);
                setOpen(false);
              }}
            >
              <Copy size={13} /> Kopyala
            </button>
            <button
              className="flex w-full items-center gap-2 px-3 py-3 text-sm text-[#1C2426] hover:bg-[#E9EDEC] disabled:opacity-50"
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
                  ? "Kapak fotoğrafını değiştir"
                  : "Kapak fotoğrafı ekle"}
            </button>
            {statusOptions.map((o) => (
              <button
                key={o.value}
                className="flex w-full items-center gap-2 px-3 py-3 text-sm text-[#1C2426] hover:bg-[#E9EDEC]"
                onClick={() => {
                  onStatusChange(scenario.id, o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

interface Props {
  scenarios: AdminScenario[];
  /** Senaryo var ama arama ya da süzgeç sonuç vermedi */
  filtered?: boolean;
  onRefresh: () => void;
}

export function ScenarioTable({ scenarios, filtered, onRefresh }: Props) {
  const { user } = useAdminAuth();
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  function handlePhotoUploaded() {
    setToastMsg("Kapak fotoğrafı güncellendi");
    setTimeout(() => setToastMsg(null), 3000);
    onRefresh();
  }

  async function handleCopy(s: AdminScenario) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...rest } = s;
    try {
      await addDoc(collection(db, "scenarios"), {
        ...rest,
        title: `${s.title} (kopya)`,
        slug: `${s.slug || s.id}-kopya-${Date.now().toString(36)}`,
        status: "draft",
        publishedAt: null,
        createdBy: user?.uid ?? "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setToastMsg("Kopya taslak olarak eklendi");
    } catch {
      setToastMsg("Kopyalanamadı, tekrar dene");
    }
    setTimeout(() => setToastMsg(null), 3000);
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

  if (scenarios.length === 0 && filtered) {
    return (
      <p className="rounded-md bg-white px-5 py-16 text-center text-sm text-[#4B585A]">
        Bu aramaya uyan senaryo yok. Süzgeci değiştir ya da aramayı temizle.
      </p>
    );
  }

  if (scenarios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-[#CBD3D3] bg-white py-20">
        <FileTextIcon />
        <p className="mt-4 text-base font-medium text-[#1C2426]">Henüz senaryo eklenmemiş</p>
        <p className="mt-1 text-sm text-[#4B585A]">İlk senaryonu oluşturarak başla.</p>
        <Link
          href="/admin/senaryolar/yeni"
          className="mt-6 flex items-center gap-2 rounded bg-[#1C2426] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          + İlk Senaryonu Oluştur
        </Link>
      </div>
    );
  }

  return (
    <>
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded bg-[#2C5A66] px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 size={15} />
          {toastMsg}
        </div>
      )}
      <ul className="space-y-3 lg:hidden">
        {scenarios.map((s) => (
          <li key={s.id} className="rounded-md bg-white p-4">
            <div className="flex items-start gap-2">
              <Link
                href={`/admin/senaryolar/${s.id}`}
                className="min-w-0 flex-1 py-2 text-base font-semibold leading-snug text-[#1C2426]"
              >
                {s.title || "(başlıksız)"}
              </Link>
              <ActionsMenu
                scenario={s}
                onCopy={handleCopy}
                onStatusChange={handleStatusChange}
                onPhotoUploaded={handlePhotoUploaded}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={s.status} />
              {s.sector && sectorBadge(s.sector)}
              <LevelDots scenario={s} />
            </div>
            {s.updatedAt && (
              <p className="mt-3 text-sm text-[#4B585A]">
                {formatDistanceToNow(s.updatedAt.toDate(), { addSuffix: true, locale: tr })}{" "}
                güncellendi
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-md border border-[#CBD3D3] bg-white lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#DCE2E1]">
              {["Başlık", "Sektör", "Seviyeler", "Durum", "Son güncelleme", ""].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-[#4B585A]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s, i) => (
              <tr
                key={s.id}
                className={`border-b border-[#CBD3D3] hover:bg-[#E9EDEC] ${
                  i === scenarios.length - 1 ? "border-b-0" : ""
                }`}
              >
                <td className="px-6 py-3">
                  <Link
                    href={`/admin/senaryolar/${s.id}`}
                    className="font-medium text-[#1C2426] hover:text-[#2C5A66]"
                  >
                    {s.title || "(başlıksız)"}
                  </Link>
                </td>
                <td className="px-6 py-3">{sectorBadge(s.sector || "Yok")}</td>
                <td className="px-6 py-3">
                  <LevelDots scenario={s} />
                </td>
                <td className="px-6 py-3">
                  <StatusBadge status={s.status} />
                </td>
                <td className="px-6 py-3 text-[#4B585A]">
                  {s.updatedAt
                    ? formatDistanceToNow(s.updatedAt.toDate(), {
                        addSuffix: true,
                        locale: tr,
                      })
                    : "Yok"}
                </td>
                <td className="px-6 py-3">
                  <ActionsMenu
                    scenario={s}
                    onCopy={handleCopy}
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
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#9CA8A9" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

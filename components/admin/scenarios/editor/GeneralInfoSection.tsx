"use client";

import type { AdminScenario, ScenarioDifficulty } from "@/types/admin";
import { slugify } from "@/types/admin";
import { uploadScenarioThumbnail } from "@/lib/scenarios/upload-thumbnail";
import { useRef, useState } from "react";

const SECTORS = ["Fintech", "E-ticaret", "Sağlık Tech", "Eğitim", "Lojistik", "Diğer"];

const DIFFICULTIES: { value: ScenarioDifficulty; label: string }[] = [
  { value: "kolay", label: "Kolay" },
  { value: "orta", label: "Orta" },
  { value: "zor", label: "Zor" },
];

const THUMBNAIL_COLORS = ["#32533B", "#4A6B52", "#5C7BC7", "#7B5CC7", "#C75C7B", "#5CC77B"];

interface Props {
  scenarioId?: string;
  data: AdminScenario;
  onChange: (partial: Partial<AdminScenario>) => void;
}

export function GeneralInfoSection({ scenarioId, data, onChange }: Props) {
  const [customSector, setCustomSector] = useState(
    SECTORS.includes(data.sector) ? "" : data.sector
  );
  const [companyOpen, setCompanyOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !scenarioId) return;
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadScenarioThumbnail(scenarioId, file);
      onChange({ thumbnailUrl: url });
    } catch {
      setUploadError("Fotoğraf yüklenemedi. Tekrar deneyin.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleTitleChange(title: string) {
    onChange({ title, slug: slugify(title) });
  }

  function handleSectorChange(sector: string) {
    if (sector === "Diğer") {
      onChange({ sector: customSector });
    } else {
      onChange({ sector });
    }
  }

  const selectedSector = SECTORS.includes(data.sector) ? data.sector : data.sector ? "Diğer" : "";

  return (
    <section id="genel-bilgiler" className="rounded-xl border border-[#E8E2D4] bg-white p-8">
      <h2 className="font-newsreader mb-6 text-xl font-semibold text-[#1A1A1A]">Genel Bilgiler</h2>

      <div className="space-y-5">
        {/* Başlık */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">Senaryo Başlığı</label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Yeni Raporlama Modülü"
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#32533B]"
          />
          {data.slug && (
            <p className="mt-1 text-xs text-[#A0A0A0]">
              slug: <span className="text-[#32533B]">{data.slug}</span>
            </p>
          )}
        </div>

        {/* Sektör */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">Sektör</label>
          <select
            value={selectedSector}
            onChange={(e) => handleSectorChange(e.target.value)}
            className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#32533B]"
          >
            <option value="">Seç...</option>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {selectedSector === "Diğer" && (
            <input
              type="text"
              className="mt-2 w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
              placeholder="Sektör adı girin"
              value={customSector}
              onChange={(e) => {
                setCustomSector(e.target.value);
                onChange({ sector: e.target.value });
              }}
            />
          )}
        </div>

        {/* Özet */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">Senaryo Özeti</label>
          <div className="relative">
            <textarea
              value={data.description}
              onChange={(e) => onChange({ description: e.target.value })}
              maxLength={300}
              rows={3}
              placeholder="Bu senaryoda kullanıcı, XYZ şirketinde bir gün geçirecek ve..."
              className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#32533B]"
            />
            <span className="absolute bottom-2 right-3 text-xs text-[#A0A0A0]">
              {data.description?.length ?? 0}/300
            </span>
          </div>
        </div>

        {/* Şirket Bilgisi */}
        <div className="rounded-lg border border-[#E8E2D4]">
          <button
            type="button"
            onClick={() => setCompanyOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-[#1A1A1A]"
          >
            Şirket Bilgisi
            <span className="text-[#A0A0A0]">{companyOpen ? "▲" : "▼"}</span>
          </button>
          {companyOpen && (
            <div className="space-y-3 border-t border-[#E8E2D4] p-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#767676]">Şirket Adı</label>
                <input
                  type="text"
                  value={data.company.name}
                  onChange={(e) => onChange({ company: { ...data.company, name: e.target.value } })}
                  placeholder="TechCorp A.Ş."
                  className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#767676]">
                  Şirket Büyüklüğü
                </label>
                <input
                  type="text"
                  value={data.company.size}
                  onChange={(e) => onChange({ company: { ...data.company, size: e.target.value } })}
                  placeholder="500 kişi"
                  className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#767676]">
                  Şirket Tanımı
                </label>
                <textarea
                  value={data.company.description}
                  onChange={(e) =>
                    onChange({
                      company: { ...data.company, description: e.target.value },
                    })
                  }
                  rows={2}
                  placeholder="Türkiye'nin önde gelen fintech şirketlerinden..."
                  className="w-full resize-none rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Zorluk & Süre */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">Genel Zorluk</label>
            <select
              value={data.difficulty}
              onChange={(e) => onChange({ difficulty: e.target.value as ScenarioDifficulty })}
              className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2.5 text-sm outline-none focus:border-[#32533B]"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div />
        </div>

        {/* Tahmini Süre */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[#1A1A1A]">
            Tahmini Süre (dakika)
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(["stajyer", "mid", "senior"] as const).map((l) => (
              <div key={l}>
                <label className="mb-1 block text-xs capitalize text-[#767676]">{l}</label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={data.estimatedDuration[l]}
                  onChange={(e) =>
                    onChange({
                      estimatedDuration: {
                        ...data.estimatedDuration,
                        [l]: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-lg border border-[#E8E2D4] px-3 py-2 text-sm outline-none focus:border-[#32533B]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Kapak Fotoğrafı */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[#1A1A1A]">Kapak Fotoğrafı</label>

          {/* Preview */}
          {data.thumbnailUrl ? (
            <div className="relative mb-3 h-44 w-full overflow-hidden rounded-lg border border-[#E8E2D4]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.thumbnailUrl}
                alt="Kapak fotoğrafı"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange({ thumbnailUrl: "" })}
                className="absolute right-2 top-2 rounded bg-black/50 px-2 py-1 text-xs font-medium text-white hover:bg-black/70"
              >
                Kaldır
              </button>
            </div>
          ) : (
            <div
              className="mb-3 flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-[#E8E2D4]"
              style={{ background: data.thumbnailColor ? `${data.thumbnailColor}22` : "#f5f3ef" }}
            >
              <span className="text-sm text-[#A0A0A0]">Henüz fotoğraf yok</span>
            </div>
          )}

          {/* Upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileSelect}
            disabled={!scenarioId || uploading}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!scenarioId || uploading}
            className="rounded-lg border border-[#32533B] px-4 py-2 text-sm font-medium text-[#32533B] transition-colors hover:bg-[#32533B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading
              ? "Yükleniyor..."
              : data.thumbnailUrl
                ? "Fotoğrafı Değiştir"
                : "Fotoğraf Yükle"}
          </button>
          {!scenarioId && (
            <p className="mt-1.5 text-xs text-[#A0A0A0]">
              Fotoğraf yüklemek için önce senaryoyu kaydedin.
            </p>
          )}
          {uploadError && <p className="mt-1.5 text-xs text-red-500">{uploadError}</p>}
        </div>

        {/* Renk */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[#1A1A1A]">Thumbnail Rengi</label>
          <div className="flex items-center gap-2">
            {THUMBNAIL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ thumbnailColor: c })}
                style={{ backgroundColor: c }}
                className={`h-7 w-7 rounded-full transition-transform ${
                  data.thumbnailColor === c ? "scale-125 ring-2 ring-[#32533B] ring-offset-1" : ""
                }`}
              />
            ))}
            <input
              type="color"
              value={data.thumbnailColor}
              onChange={(e) => onChange({ thumbnailColor: e.target.value })}
              className="h-7 w-7 cursor-pointer rounded-full border-0"
              title="Özel renk"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

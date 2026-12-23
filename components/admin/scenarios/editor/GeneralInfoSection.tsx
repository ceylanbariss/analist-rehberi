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

const THUMBNAIL_COLORS = ["#2C5A66", "#1C2426", "#5C7BC7", "#7B5CC7", "#C75C7B", "#5CC77B"];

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
    <section
      id="genel-bilgiler"
      className="scroll-mt-32 rounded-md border border-[#CBD3D3] bg-white p-4 sm:p-8 lg:scroll-mt-6"
    >
      <h2 className="mb-6 text-xl font-semibold text-[#1C2426]">Genel Bilgiler</h2>

      <div className="space-y-5">
        {/* Başlık */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1C2426]">Senaryo Başlığı</label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Yeni Raporlama Modülü"
            className="w-full rounded border border-[#CBD3D3] px-3 py-2.5 text-sm text-[#1C2426] outline-none focus:border-[#2C5A66]"
          />
          {data.slug && (
            <p className="mt-1 text-xs text-[#5F6C6E]">
              slug: <span className="text-[#2C5A66]">{data.slug}</span>
            </p>
          )}
        </div>

        {/* Sektör */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1C2426]">Sektör</label>
          <select
            value={selectedSector}
            onChange={(e) => handleSectorChange(e.target.value)}
            className="w-full rounded border border-[#CBD3D3] px-3 py-2.5 text-sm text-[#1C2426] outline-none focus:border-[#2C5A66]"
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
              className="mt-2 w-full rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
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
          <label className="mb-1.5 block text-sm font-medium text-[#1C2426]">Senaryo Özeti</label>
          <div className="relative">
            <textarea
              value={data.description}
              onChange={(e) => onChange({ description: e.target.value })}
              maxLength={300}
              rows={3}
              placeholder="Bu senaryoda kullanıcı, XYZ şirketinde bir gün geçirecek ve..."
              className="w-full resize-none rounded border border-[#CBD3D3] px-3 py-2.5 text-sm text-[#1C2426] outline-none focus:border-[#2C5A66]"
            />
            <span className="absolute bottom-2 right-3 text-xs text-[#5F6C6E]">
              {data.description?.length ?? 0}/300
            </span>
          </div>
        </div>

        {/* Şirket Bilgisi */}
        <div className="rounded border border-[#CBD3D3]">
          <button
            type="button"
            onClick={() => setCompanyOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-[#1C2426]"
          >
            Şirket Bilgisi
            <span className="text-[#5F6C6E]">{companyOpen ? "Kapat" : "Aç"}</span>
          </button>
          {companyOpen && (
            <div className="space-y-3 border-t border-[#CBD3D3] p-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#4B585A]">Şirket Adı</label>
                <input
                  type="text"
                  value={data.company.name}
                  onChange={(e) => onChange({ company: { ...data.company, name: e.target.value } })}
                  placeholder="TechCorp A.Ş."
                  className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#4B585A]">
                  Şirket Büyüklüğü
                </label>
                <input
                  type="text"
                  value={data.company.size}
                  onChange={(e) => onChange({ company: { ...data.company, size: e.target.value } })}
                  placeholder="500 kişi"
                  className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#4B585A]">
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
                  className="w-full resize-none rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Zorluk & Süre */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1C2426]">Genel Zorluk</label>
            <select
              value={data.difficulty}
              onChange={(e) => onChange({ difficulty: e.target.value as ScenarioDifficulty })}
              className="w-full rounded border border-[#CBD3D3] px-3 py-2.5 text-sm outline-none focus:border-[#2C5A66]"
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
          <label className="mb-2 block text-sm font-medium text-[#1C2426]">
            Tahmini Süre (dakika)
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(["stajyer", "mid", "senior"] as const).map((l) => (
              <div key={l}>
                <label className="mb-1 block text-xs capitalize text-[#4B585A]">{l}</label>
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
                  className="w-full rounded border border-[#CBD3D3] px-3 py-2 text-sm outline-none focus:border-[#2C5A66]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Kapak Fotoğrafı */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[#1C2426]">Kapak Fotoğrafı</label>

          {/* Preview */}
          {data.thumbnailUrl ? (
            <div className="relative mb-3 h-44 w-full overflow-hidden rounded border border-[#CBD3D3]">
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
              className="mb-3 flex h-32 w-full items-center justify-center rounded border-2 border-dashed border-[#CBD3D3]"
              style={{ background: data.thumbnailColor ? `${data.thumbnailColor}22` : "#E9EDEC" }}
            >
              <span className="text-sm text-[#5F6C6E]">Henüz fotoğraf yok</span>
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
            className="rounded border border-[#2C5A66] px-4 py-2 text-sm font-medium text-[#2C5A66] transition-colors hover:bg-[#2C5A66] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading
              ? "Yükleniyor..."
              : data.thumbnailUrl
                ? "Fotoğrafı Değiştir"
                : "Fotoğraf Yükle"}
          </button>
          {!scenarioId && (
            <p className="mt-1.5 text-xs text-[#5F6C6E]">
              Fotoğraf yüklemek için önce senaryoyu kaydedin.
            </p>
          )}
          {uploadError && <p className="mt-1.5 text-xs text-red-500">{uploadError}</p>}
        </div>

        {/* Renk */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[#1C2426]">Kapak rengi</label>
          <div className="flex items-center gap-2">
            {THUMBNAIL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ thumbnailColor: c })}
                style={{ backgroundColor: c }}
                className={`h-7 w-7 rounded-full transition-transform ${
                  data.thumbnailColor === c ? "scale-125 ring-2 ring-[#2C5A66] ring-offset-1" : ""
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

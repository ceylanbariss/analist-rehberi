"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import { checkSlugConflicts, importScenarios } from "@/lib/scenarios/import-utils";
import { uploadScenarioThumbnail } from "@/lib/scenarios/upload-thumbnail";
import {
  parseJSONInput,
  validateScenarioData,
  type BatchValidationResult,
  type ImportItemResult,
  type ScenarioValidationResult,
} from "@/lib/scenarios/import-schema";
import { slugify } from "@/types/admin";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileJson,
  ImageIcon,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";

const COPY_PROMPT = `Analist Rehberi platformu için gerçekçi bir iş analisti simülasyon senaryosu üret. Daha önce ürettiğin senaryolardan farklı bir sektör ve problem tipi seç.

Aşağıdaki JSON formatına birebir uy. Sadece geçerli JSON döndür, açıklama veya markdown ekleme.

SEKTÖR HAVUZU (her seferinde farklı birini seç):
Fintech, E-ticaret, Sağlık Tech, SaaS/B2B, Lojistik, Sigorta, Eğitim Tech, Üretim/ERP, Perakende, Telecom, Gayrimenkul Tech, HR Tech

PROBLEM TİPİ HAVUZU (her seferinde farklı):
Kriz yönetimi, Paydaş çatışması, Gereksinim analizi, Süreç optimizasyonu, Veri tutarsızlığı, Müşteri kaybı riski, Entegrasyon sorunu, Launch kararı, Önceliklendirme, Değişim yönetimi

ZORUNLU KURALLAR:
- slug: küçük harf + tire, Türkçe karakter yok (örn: fintech-kriz)
- status: her zaman "draft"
- difficulty: "kolay" | "orta" | "zor"
- evaluationCriteria weight toplamı kesinlikle 100 olmalı
- Tüm metinler Türkçe
- triggerAt: her seviyede 10 ile 90 arasında tam sayı olmalı (örn: 40, 50, 60) — 8, 9, 100 gibi değerler geçersizdir
- Her seviyede min 4 TimelineBlock
- stajyer deliverable: multiple_choice (4 seçenek, 1 doğru)
- mid deliverable: short_text
- senior deliverable: rich_text

JSON FORMAT:
{
  "slug": "string",
  "title": "string",
  "sector": "string",
  "description": "string (max 300 karakter)",
  "difficulty": "kolay" | "orta" | "zor",
  "thumbnailColor": "#hex",
  "status": "draft",
  "company": {
    "name": "string",
    "size": "string",
    "description": "string"
  },
  "estimatedDuration": {
    "stajyer": number,
    "mid": number,
    "senior": number
  },
  "npcs": [
    {
      "id": "string",
      "name": "string",
      "role": "string",
      "avatar": { "initials": "string (max 2)", "color": "#hex" },
      "personality": "string",
      "tone": "string",
      "typicalPhrases": ["string", "string", "string"],
      "systemPrompt": "string"
    }
  ],
  "levels": {
    "stajyer": {
      "briefing": "string",
      "objective": "string",
      "blocks": [
        {
          "type": "email" | "system_alert" | "meeting_request" | "document" | "task" | "slack_message",
          "order": number,
          "triggerDelay": number,
          "content": {
            "body": "string",
            "npcId": "string",
            "subject": "string",
            "priority": "low" | "medium" | "high" | "urgent",
            "requiresResponse": boolean,
            "responsePrompt": "string",
            "alertLevel": "info" | "warning" | "critical",
            "documentType": "string",
            "meetingTopic": "string",
            "proposedTime": "string"
          }
        }
      ],
      "deliverable": {
        "type": "multiple_choice",
        "title": "string",
        "description": "string",
        "options": [
          { "label": "A", "text": "string", "correct": boolean },
          { "label": "B", "text": "string", "correct": boolean },
          { "label": "C", "text": "string", "correct": boolean },
          { "label": "D", "text": "string", "correct": boolean }
        ]
      },
      "pressureEvent": {
        "triggerAt": number,
        "title": "string",
        "description": "string",
        "npcId": "string",
        "timeLimit": 0,
        "options": [
          { "label": "string", "action": "string" },
          { "label": "string", "action": "string" },
          { "label": "string", "action": "string" }
        ]
      },
      "documents": []
    },
    "mid": {
      "briefing": "string",
      "objective": "string",
      "blocks": [...],
      "deliverable": {
        "type": "short_text",
        "title": "string",
        "description": "string",
        "wordLimit": { "min": 80, "max": 250 }
      },
      "pressureEvent": { ... },
      "documents": []
    },
    "senior": {
      "briefing": "string",
      "objective": "string",
      "blocks": [...],
      "deliverable": {
        "type": "rich_text",
        "title": "string",
        "description": "string",
        "wordLimit": { "min": 150, "max": 500 },
        "template": ""
      },
      "pressureEvent": { ... },
      "documents": []
    }
  },
  "aiConfig": {
    "evaluationPrompt": "string",
    "evaluationCriteria": [
      { "id": "c1", "name": "string", "description": "string", "weight": number, "maxScore": 10 },
      { "id": "c2", "name": "string", "description": "string", "weight": number, "maxScore": 10 },
      { "id": "c3", "name": "string", "description": "string", "weight": number, "maxScore": 10 },
      { "id": "c4", "name": "string", "description": "string", "weight": number, "maxScore": 10 }
    ]
  }
}`;

interface Props {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

type ModalStep = "input" | "preview" | "result";

// ── Scenario preview card ─────────────────────────────────────────────────

function ScenarioPreviewCard({ result }: { result: ScenarioValidationResult }) {
  const [expanded, setExpanded] = useState(false);
  const errors = result.issues.filter((i) => i.severity === "error");
  const warnings = result.issues.filter((i) => i.severity === "warning");
  const p = result.parsed;

  const levelOk = (key: "stajyer" | "mid" | "senior") => {
    if (!p) return false;
    const l = p.levels[key];
    return !!(l.briefing && l.objective && l.blocks.length > 0);
  };

  return (
    <div
      className={`rounded-md border p-4 ${
        result.canImport ? "border-[#CBD3D3] bg-white" : "border-red-200 bg-red-50"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {result.canImport ? (
            <CheckCircle2 size={16} className="shrink-0 text-[#2C5A66]" />
          ) : (
            <AlertCircle size={16} className="shrink-0 text-red-500" />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1C2426]">
              {result.rawTitle ?? `Senaryo ${result.index + 1}`}
            </p>
            {result.rawSlug && <p className="text-xs text-[#4B585A]">{result.rawSlug}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="shrink-0 text-[#4B585A] hover:text-[#1C2426]"
        >
          {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>
      </div>

      {/* Summary row */}
      {p && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#4B585A]">
          <span>{p.sector}</span>
          <span>•</span>
          <span className="capitalize">{p.difficulty}</span>
          <span>•</span>
          <span>{p.npcs.length} kişi</span>
          <span>•</span>
          <span>
            Seviyeler:{" "}
            {(["stajyer", "mid", "senior"] as const).map((k) => (
              <span key={k} className={levelOk(k) ? "text-[#2C5A66]" : "text-[#1C2426]"}>
                {k}
                {k !== "senior" ? " " : ""}
              </span>
            ))}
          </span>
        </div>
      )}

      {/* Issues */}
      {result.issues.length > 0 && (
        <div className="mt-2 space-y-0.5">
          {/* Always show errors; show warnings only if expanded or no errors */}
          {[...errors, ...(expanded || errors.length === 0 ? warnings : [])].map((issue, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs">
              {issue.severity === "error" ? (
                <AlertCircle size={12} className="mt-0.5 shrink-0 text-red-500" />
              ) : (
                <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-500" />
              )}
              <span className={issue.severity === "error" ? "text-red-700" : "text-amber-700"}>
                {issue.path && (
                  <code className="mr-1 rounded bg-black/5 px-1 font-mono">{issue.path}</code>
                )}
                {issue.message}
              </span>
            </div>
          ))}
          {!expanded && warnings.length > 0 && errors.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="text-xs text-[#4B585A] underline"
            >
              +{warnings.length} uyarı göster
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Import result row ─────────────────────────────────────────────────────

function ImportResultRow({ item }: { item: ImportItemResult }) {
  const icons = {
    success: <CheckCircle2 size={14} className="text-[#2C5A66]" />,
    overwritten: <AlertTriangle size={14} className="text-amber-500" />,
    error: <AlertCircle size={14} className="text-red-500" />,
  };
  const labels = {
    success: "eklendi",
    overwritten: "üzerine yazıldı",
    error: "hata",
  };
  return (
    <div className="flex items-center gap-2 text-sm">
      {icons[item.status]}
      <span className="font-mono text-xs text-[#4B585A]">{item.slug}</span>
      <span className="text-[#1C2426]">{item.title}</span>
      <span
        className={`ml-auto text-xs ${
          item.status === "error"
            ? "text-red-600"
            : item.status === "overwritten"
              ? "text-amber-600"
              : "text-[#2C5A66]"
        }`}
      >
        {item.status === "error" ? item.message : labels[item.status]}
      </span>
    </div>
  );
}

// ── Overwrite confirmation dialog ─────────────────────────────────────────

function OverwriteDialog({
  conflicts,
  onConfirm,
  onCancel,
}: {
  conflicts: string[];
  onConfirm: (selected: Set<string>) => void;
  onCancel: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set(conflicts));
  const toggle = (slug: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-medium text-amber-800">
          Slug çakışması — aşağıdaki senaryolar zaten mevcut.
        </p>
        <p className="mt-1 text-xs text-amber-700">
          Üzerine yazılacak senaryoları seçin, seçmediğiniz senaryolar atlanır.
        </p>
      </div>
      <div className="space-y-2">
        {conflicts.map((slug) => (
          <label key={slug} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.has(slug)}
              onChange={() => toggle(slug)}
              className="accent-[#1C2426]"
            />
            <span className="font-mono text-xs">{slug}</span>
            <span className="text-[#4B585A]">üzerine yaz</span>
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-[#CBD3D3] px-4 py-2 text-sm text-[#4B585A] hover:bg-[#EEF1F0]"
        >
          İptal
        </button>
        <button
          type="button"
          onClick={() => onConfirm(selected)}
          className="rounded bg-[#1C2426] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Devam et
        </button>
      </div>
    </div>
  );
}

// ── Main modal ────────────────────────────────────────────────────────────

export function ImportScenarioModal({ open, onClose, onImported }: Props) {
  const { user } = useAdminAuth();
  const [tab, setTab] = useState<"file" | "paste">("file");
  const [jsonText, setJsonText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [validation, setValidation] = useState<BatchValidationResult | null>(null);
  const [step, setStep] = useState<ModalStep>("input");
  const [conflicts, setConflicts] = useState<string[] | null>(null);
  const [conflictMap, setConflictMap] = useState<Map<string, string>>(new Map());
  const [importing, setImporting] = useState(false);
  const [results, setResults] = useState<ImportItemResult[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyToast, setCopyToast] = useState(false);
  const [copiedPhoto, setCopiedPhoto] = useState(false);
  const [copyPhotoToast, setCopyPhotoToast] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [thumbUploaded, setThumbUploaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(COPY_PROMPT);
    setCopied(true);
    setCopyToast(true);
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setCopyToast(false), 3000);
  };

  const handleCopyPhotoPrompt = async () => {
    // In preview step use validation directly; in result step match against results
    const firstParsed = results
      ? validation?.scenarios.find(
          (s) => s.parsed && results.some((r) => r.slug === (s.parsed?.slug ?? s.rawSlug))
        )?.parsed
      : validation?.scenarios.find((s) => s.canImport && s.parsed)?.parsed;

    if (!firstParsed) return;
    const parsed = firstParsed;

    const title = parsed.title || "İş Senaryosu";
    const sector = parsed.sector || "";
    const companyName = parsed.company?.name || "";
    const description = parsed.description || "";
    const thumbnailColor = parsed.thumbnailColor || "";

    const colorHint = thumbnailColor
      ? `\nDominant accent color in the palette: ${thumbnailColor}`
      : "";
    const companyHint = companyName ? `\nCompany depicted: ${companyName}` : "";

    const photoPrompt = `Create a professional, photorealistic cover image for a business simulation scenario.

Scenario title: "${title}"
Sector: ${sector}${companyHint}
Context: ${description}${colorHint}

Visual requirements:
- Modern corporate office or sector-appropriate environment
- Professional, editorial photography style (no illustrations, no cartoons)
- Cinematic lighting, high production value
- Horizontal/landscape composition suitable for a card thumbnail (16:9)
- Convey the atmosphere of the scenario: tension, collaboration, or urgency as fits the context
- No text, no watermarks, no UI elements
- Photorealistic, high resolution`;

    await navigator.clipboard.writeText(photoPrompt);
    setCopiedPhoto(true);
    setCopyPhotoToast(true);
    setTimeout(() => setCopiedPhoto(false), 2000);
    setTimeout(() => setCopyPhotoToast(false), 3000);
  };

  const handleThumbnailSelect = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setThumbnailFile(file);
    setThumbUploaded(false);
    const url = URL.createObjectURL(file);
    setThumbnailPreview(url);
  };

  const reset = () => {
    setTab("file");
    setJsonText("");
    setFileName(null);
    setIsDragging(false);
    setParseError(null);
    setValidation(null);
    setStep("input");
    setConflicts(null);
    setConflictMap(new Map());
    setImporting(false);
    setResults(null);
    setCopiedPhoto(false);
    setCopyPhotoToast(false);
    setThumbnailFile(null);
    setThumbnailPreview(null);
    setUploadingThumb(false);
    setThumbUploaded(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const loadFile = useCallback((file: File) => {
    if (!file.name.endsWith(".json")) {
      setParseError("Yalnızca .json dosyaları desteklenir.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setJsonText((e.target?.result as string) ?? "");
      setFileName(file.name);
      setParseError(null);
      setValidation(null);
      setStep("input");
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) loadFile(file);
    },
    [loadFile]
  );

  const handlePreview = () => {
    setParseError(null);
    const { items, error } = parseJSONInput(jsonText.trim());
    if (error) {
      setParseError(error);
      return;
    }
    const result = validateScenarioData(items!);
    setValidation(result);
    setStep("preview");
  };

  const startImport = async (overwriteDecisions: Map<string, string>) => {
    if (!validation) return;
    setImporting(true);

    const importable = validation.scenarios
      .filter((s) => s.canImport && s.parsed)
      .map((s) => s.parsed!);

    const effectiveOverwriteMap = new Map<string, string>(Array.from(overwriteDecisions.entries()));

    const items = await importScenarios(importable, user?.uid ?? "", effectiveOverwriteMap);

    // Auto-upload thumbnail if user selected one in preview
    if (thumbnailFile) {
      const target = items.find((r) => r.status === "success" || r.status === "overwritten");
      if (target?.firestoreId) {
        setUploadingThumb(true);
        try {
          await uploadScenarioThumbnail(target.firestoreId, thumbnailFile);
          setThumbUploaded(true);
        } finally {
          setUploadingThumb(false);
        }
      }
    }

    setResults(items);
    setStep("result");
    setImporting(false);
    onImported();
  };

  const handleImport = async () => {
    if (!validation) return;
    const importable = validation.scenarios
      .filter((s) => s.canImport && s.parsed)
      .map((s) => s.parsed!);

    const slugs = importable.map((p) => p.slug?.trim() || slugify(p.title));
    const cMap = await checkSlugConflicts(slugs);

    if (cMap.size > 0) {
      setConflictMap(cMap);
      setConflicts(Array.from(cMap.keys()));
    } else {
      await startImport(new Map());
    }
  };

  const handleOverwriteConfirm = async (selected: Set<string>) => {
    // Only pass the conflicts the user confirmed
    const decisions = new Map<string, string>();
    Array.from(selected).forEach((slug) => {
      const id = conflictMap.get(slug);
      if (id) decisions.set(slug, id);
    });
    setConflicts(null);
    await startImport(decisions);
  };

  if (!open) return null;

  const importableCount = validation?.scenarios.filter((s) => s.canImport).length ?? 0;
  const canImport = importableCount > 0 && !importing;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-md bg-white shadow-2xl">
        {/* Header */}
        <div className="relative flex shrink-0 flex-col gap-3 border-b border-[#CBD3D3] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-[#1C2426]">JSON İçe Aktar</h2>
            <p className="text-xs text-[#4B585A]">
              Tek senaryo ya da birden fazla senaryo yükleyebilirsin
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="flex min-h-10 items-center gap-1.5 rounded border border-[#CBD3D3] px-3 text-xs text-[#4B585A] hover:bg-[#EEF1F0]"
            >
              {copied ? <Check size={13} className="text-[#2C5A66]" /> : <Copy size={13} />}
              Prompt Kopyala
            </button>
            <button
              type="button"
              onClick={handleCopyPhotoPrompt}
              disabled={!validation}
              title={
                !validation
                  ? "Senaryo önizlendikten sonra aktif olur"
                  : "Gemini için fotoğraf promptunu kopyala"
              }
              className="flex min-h-10 items-center gap-1.5 rounded border border-[#CBD3D3] px-3 text-xs text-[#4B585A] hover:bg-[#EEF1F0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copiedPhoto ? (
                <Check size={13} className="text-[#2C5A66]" />
              ) : (
                <ImageIcon size={13} />
              )}
              Fotoğraf Promptu
            </button>
            <a
              href="/scenario-template.json"
              download="scenario-template.json"
              className="flex min-h-10 items-center gap-1.5 rounded border border-[#CBD3D3] px-3 text-xs text-[#4B585A] hover:bg-[#EEF1F0]"
            >
              <Download size={13} />
              Örnek Şablon
            </a>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Kapat"
              className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded text-[#4B585A] hover:bg-[#DCE2E1] sm:static"
            >
              <X size={18} />
            </button>
          </div>
          {copyToast && (
            <div className="absolute right-0 top-full z-10 mt-2 max-w-full rounded bg-[#1C2426] px-4 py-2 text-xs text-white shadow-lg">
              Prompt kopyalandı. ChatGPT veya Claude&apos;a yapıştırabilirsiniz.
            </div>
          )}
          {copyPhotoToast && (
            <div className="absolute right-0 top-full z-10 mt-2 max-w-full rounded bg-[#1C2426] px-4 py-2 text-xs text-white shadow-lg">
              Fotoğraf promptu kopyalandı. Gemini&apos;e yapıştırabilirsiniz.
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {/* Overwrite confirmation overlay */}
          {conflicts && (
            <OverwriteDialog
              conflicts={conflicts}
              onConfirm={handleOverwriteConfirm}
              onCancel={() => setConflicts(null)}
            />
          )}

          {/* Input step */}
          {!conflicts && step === "input" && (
            <div className="space-y-4">
              {/* Tabs */}
              <div className="flex gap-1 rounded-md bg-[#DCE2E1] p-1">
                {(["file", "paste"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded py-2 text-sm font-medium transition-colors ${
                      tab === t
                        ? "bg-white text-[#1C2426] shadow-sm"
                        : "text-[#4B585A] hover:text-[#1C2426]"
                    }`}
                  >
                    {t === "file" ? <Upload size={14} /> : <FileJson size={14} />}
                    {t === "file" ? "Dosyadan Yükle" : "Yapıştır"}
                  </button>
                ))}
              </div>

              {tab === "file" ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed py-12 transition-colors ${
                    isDragging
                      ? "border-[#2C5A66] bg-[#E3EBED]"
                      : "border-[#CBD3D3] bg-[#EEF1F0] hover:border-[#2C5A66]"
                  }`}
                >
                  <FileJson
                    size={32}
                    className={isDragging ? "text-[#2C5A66]" : "text-[#5F6C6E]"}
                  />
                  {fileName ? (
                    <div className="text-center">
                      <p className="text-sm font-medium text-[#2C5A66]">{fileName}</p>
                      <p className="mt-0.5 text-xs text-[#4B585A]">Farklı dosya için tıklayın</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-sm font-medium text-[#1C2426]">
                        Dosya seç ya da buraya sürükle
                      </p>
                      <p className="mt-0.5 text-xs text-[#4B585A]">Yalnızca .json</p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) loadFile(file);
                    }}
                  />
                </div>
              ) : (
                <textarea
                  value={jsonText}
                  onChange={(e) => {
                    setJsonText(e.target.value);
                    setParseError(null);
                    setValidation(null);
                  }}
                  placeholder={`{\n  "title": "Senaryo Başlığı",\n  "sector": "Teknoloji",\n  "difficulty": "orta",\n  ...\n}`}
                  rows={14}
                  spellCheck={false}
                  className="w-full resize-none rounded-md border border-[#CBD3D3] bg-[#EEF1F0] px-4 py-3 font-mono text-xs text-[#1C2426] outline-none focus:border-[#2C5A66]"
                />
              )}

              {parseError && (
                <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3">
                  <AlertCircle size={14} className="mt-0.5 shrink-0 text-red-500" />
                  <p className="text-xs text-red-700">{parseError}</p>
                </div>
              )}
            </div>
          )}

          {/* Preview step */}
          {!conflicts && step === "preview" && validation && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#1C2426]">
                  {validation.scenarios.length} senaryo bulundu —{" "}
                  <span className="text-[#2C5A66]">{importableCount} içe aktarılabilir</span>
                  {validation.hasErrors && (
                    <span className="ml-1 text-red-600">
                      , {validation.scenarios.length - importableCount} hatalı
                    </span>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setStep("input")}
                  className="text-xs text-[#4B585A] underline"
                >
                  Geri dön
                </button>
              </div>
              <div className="space-y-2">
                {validation.scenarios.map((s) => (
                  <ScenarioPreviewCard key={s.index} result={s} />
                ))}
              </div>

              {/* Thumbnail upload — preview step */}
              <div className="space-y-2 rounded-md border border-[#CBD3D3] bg-[#EEF1F0] p-4">
                <p className="text-xs font-semibold text-[#1C2426]">
                  Kapak Fotoğrafı <span className="font-normal text-[#4B585A]">(isteğe bağlı)</span>
                </p>
                <p className="text-xs text-[#4B585A]">
                  Gemini ile ürettiğiniz görseli seçin — içe aktarmayla birlikte yüklenir.
                </p>

                {thumbnailPreview ? (
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbnailPreview}
                      alt="Önizleme"
                      className="h-16 w-28 rounded object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailFile(null);
                        setThumbnailPreview(null);
                      }}
                      className="text-xs text-[#4B585A] underline"
                    >
                      Değiştir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => thumbInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#CBD3D3] py-5 text-xs text-[#4B585A] hover:border-[#2C5A66] hover:bg-white"
                  >
                    <ImageIcon size={16} />
                    Fotoğraf seç
                  </button>
                )}

                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleThumbnailSelect(f);
                  }}
                />
              </div>
            </div>
          )}

          {/* Result step */}
          {!conflicts && step === "result" && results && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#1C2426]">İçe aktarma tamamlandı</p>
              <div className="divide-y divide-[#DCE2E1] rounded-md border border-[#CBD3D3] bg-white">
                {results.map((r, i) => (
                  <div key={i} className="px-4 py-3">
                    <ImportResultRow item={r} />
                  </div>
                ))}
              </div>

              {thumbnailFile && (
                <div className="flex items-center gap-2 text-xs">
                  {uploadingThumb ? (
                    <>
                      <Loader2 size={13} className="animate-spin text-[#4B585A]" />
                      <span className="text-[#4B585A]">Kapak fotoğrafı yükleniyor…</span>
                    </>
                  ) : thumbUploaded ? (
                    <>
                      <Check size={13} className="text-[#2C5A66]" />
                      <span className="text-[#2C5A66]">Kapak fotoğrafı yüklendi</span>
                    </>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#CBD3D3] px-6 py-4">
          {step === "result" ? (
            <button
              type="button"
              onClick={handleClose}
              className="rounded bg-[#2C5A66] px-5 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Kapat
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="rounded border border-[#CBD3D3] px-4 py-2 text-sm text-[#4B585A] hover:bg-[#EEF1F0]"
              >
                İptal
              </button>

              {step === "input" && (
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={!jsonText.trim()}
                  className="rounded bg-[#2C5A66] px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40"
                >
                  Önizle
                </button>
              )}

              {step === "preview" && (
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={!canImport}
                  className="flex items-center gap-2 rounded bg-[#1C2426] px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40"
                >
                  {importing && (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border border-white border-t-transparent" />
                  )}
                  İçe Aktar ({importableCount})
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

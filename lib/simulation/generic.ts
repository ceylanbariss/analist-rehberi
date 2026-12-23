// Firestore senaryolarında seviyeye uygun görev tanımlı değilse kullanılan genel içerik.
import type { BRDSection, ChoiceQuestion, LevelKey } from "./types";

export const DEFAULT_BRD_SECTIONS: BRDSection[] = [
  {
    id: "yonetici-ozeti",
    label: "Yönetici Özeti",
    placeholder:
      "Problem, etkisi, önerin ve karar beklenen nokta. Teknik olmayan bir okuyucu için 4-6 cümle.",
    required: true,
  },
  {
    id: "paydas-analizi",
    label: "Paydaş Analizi",
    placeholder:
      "Her paydaşın beklentisi, etkisi ve aralarındaki çatışmalar. Çatışmayı nasıl çözeceğini yaz.",
    required: true,
  },
  {
    id: "as-is",
    label: "Mevcut Durum (As-Is)",
    placeholder: "Bugünkü süreç nasıl işliyor, darboğazlar nerede? Veriye dayan.",
    required: true,
  },
  {
    id: "gereksinimler",
    label: "Fonksiyonel Gereksinimler (MoSCoW)",
    placeholder:
      "MUST / SHOULD / COULD / WON'T. 'Sistem ... yapmalıdır' formatında, test edilebilir yaz.",
    required: true,
  },
  {
    id: "kapsam-disi",
    label: "Kapsam Dışı",
    placeholder: "Bu fazda bilinçli olarak dışarıda bırakılanlar ve nedeni.",
    required: false,
  },
  {
    id: "riskler",
    label: "Risk Analizi",
    placeholder: "Risk, olasılığı, etkisi ve azaltma aksiyonu.",
    required: true,
  },
  {
    id: "kpi",
    label: "Başarı Metrikleri (KPI)",
    placeholder: "Baseline → hedef, ölçüm zamanı.",
    required: false,
  },
];

const imp = (analitik: number, paydas: number, oncelik: number, iletisim: number) => ({
  analitik,
  paydas,
  oncelik,
  iletisim,
});

/** Firestore stajyer seviyesinde çoktan seçmeli görev yoksa kullanılan genel karar soruları */
export function genericQuestions(
  firstEventId?: string,
  pressureNpcName = "ekip"
): ChoiceQuestion[] {
  return [
    {
      id: "gen-q1",
      unlockAfterEventId: firstEventId,
      question: "Gelen kutundaki ilk mailleri okudun. İlk adımın ne olmalı?",
      options: [
        {
          id: "a",
          text: "Hemen çözüm önerisi yazıp herkese gönderirim",
          feedback: "Problemi ve paydaş beklentilerini anlamadan çözüm önermek yeniden iş demek.",
          impact: imp(-1, -1, -1, 0),
        },
        {
          id: "b",
          text: "Mailleri aciliyet ve etkiye göre sıralar, belirsiz noktalar için ilgili kişiden bilgi isterim",
          feedback: "Doğru: önce önceliklendirme, sonra eksik bilgiyi doğru kaynaktan tamamlama.",
          impact: imp(2, 1, 2, 1),
          best: true,
        },
        {
          id: "c",
          text: "Yöneticime iletip ne yapacağımı sormayı beklerim",
          feedback:
            "Yönlendirme istemek bazen gerekir ama BA'dan ilk analizi kendisinin yapması beklenir.",
          impact: imp(-1, 0, -1, 0),
        },
      ],
    },
    {
      id: "gen-q2",
      question: "Bir paydaş, kapsamda olmayan yeni bir özellik istedi. Ne yaparsın?",
      options: [
        {
          id: "a",
          text: "Paydaşı memnun etmek için hemen kabul ederim",
          feedback:
            "Etki analizi yapılmadan kabul edilen talep kapsam kaymasına (scope creep) yol açar.",
          impact: imp(-1, 0, -2, 0),
        },
        {
          id: "b",
          text: "Etkisini (süre, maliyet, risk) çıkarır, karar vericiyle birlikte faz/öncelik kararı alırım",
          feedback: "Kapsam yönetiminin doğru yolu: veriye dayalı etki analizi ve şeffaf karar.",
          impact: imp(1, 1, 2, 1),
          best: true,
        },
        {
          id: "c",
          text: "Kapsam dışı olduğu için reddederim",
          feedback:
            "Gerekçesiz ret ilişkiyi bozar; talep değerli olabilir, sonraki faza alınabilir.",
          impact: imp(0, -2, 0, -1),
        },
      ],
    },
    {
      id: "gen-q3",
      question: `${pressureNpcName} kaynaklı bir teknik engel ortaya çıktı ve takvim risk altında. İlk ne yaparsın?`,
      options: [
        {
          id: "a",
          text: "Engelin etkisini ve seçenekleri netleştirip PM'e ve gerekirse müşteriye zamanında bildiririm",
          feedback: "Riskleri erken ve seçeneklerle birlikte iletmek güven inşa eder.",
          impact: imp(1, 2, 1, 1),
          best: true,
        },
        {
          id: "b",
          text: "Çözülene kadar kimseye söylemem",
          feedback: "Saklanan risk, en kötü anda ortaya çıkar. Şeffaflık BA'nın sorumluluğu.",
          impact: imp(0, -2, -1, -2),
        },
        {
          id: "c",
          text: "Teknik ekipten ne zaman çözüleceğine dair kesin tarih isterim",
          feedback:
            "Belirsizlik varken kesin tarih istemek gerçekçi değil; önce seçenekleri anlamak gerekir.",
          impact: imp(-1, 0, 0, 0),
        },
      ],
    },
  ];
}

export function defaultDeliverableTitle(level: LevelKey): string {
  if (level === "stajyer") return "Karar Senaryosu";
  if (level === "mid") return "Kısa Analiz Raporu";
  return "Business Requirements Document (BRD)";
}

const SECTION_HINTS: [RegExp, string][] = [
  [
    /özet/i,
    "Problem, etkisi, önerin ve beklediğin karar. Teknik olmayan biri de anlasın, 4-6 cümle.",
  ],
  [/mevcut|problem/i, "Bugün ne oluyor, nerede tıkanıyor? Belgelerdeki rakamları kullan."],
  [/paydaş/i, "Kim ne istiyor, istekler nerede çatışıyor, sen nasıl çözüyorsun?"],
  [/risk/i, "Risk, olasılığı, etkisi ve önlemi."],
  [/iletişim/i, "Kime, ne zaman, kim tarafından, hangi mesajla?"],
  [/geçiş/i, "Adımlar, tarihleri ve bir sonraki adıma geçme şartı."],
  [/öncelik/i, "Ölçütlerin, ağırlıkları ve bunlara göre sıralaman."],
  [/kaynak/i, "İş, sahibi, süresi ve maliyeti."],
  [/uzun vade|strateji/i, "30 gün, 90 gün ve 12 ay sonunda ne değişmiş olacak?"],
  [/başarı|ölçüt|kpi/i, "Bugünkü değer, hedef ve ölçüm zamanı."],
];

/** Admin panelde yazılan bölüm başlıklarını doldurulacak bölümlere çevirir */
export function sectionsFromTemplate(template?: string): BRDSection[] | null {
  const lines = (template ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l.length < 60);
  if (lines.length < 3) return null;
  return lines.map((label, idx) => ({
    id: `s${idx + 1}`,
    label,
    placeholder:
      SECTION_HINTS.find(([re]) => re.test(label))?.[1] ??
      "Bu bölümü belgelerdeki verilere dayanarak yaz.",
    required: idx < 5,
  }));
}

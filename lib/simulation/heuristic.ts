// Yapay zekâ erişilemezken kullanılan, metne bakan kural tabanlı yedek değerlendirme.
// Sabit "mock" puan yerine gerçek içeriğe göre puan üretir.
import type { EvaluationResult } from "@/lib/ai/evaluator";

interface HeuristicInput {
  deliverable: string;
  taskKind: "multiple-choice" | "short-report" | "brd";
  minWords?: number;
  sections?: { label: string; text: string; required: boolean }[];
  npcNames?: string[];
  actionCount: number;
  pressureReply?: string;
}

const clamp = (n: number) => Math.round(Math.min(10, Math.max(0, n)));

export function heuristicEvaluation(i: HeuristicInput): EvaluationResult {
  const text = i.deliverable;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lower = text.toLocaleLowerCase("tr-TR");
  const numbers = (text.match(/\d+[.,]?\d*\s*(%|saat|gün|dk|tl|m|k)?/gi) ?? []).length;
  const npcMentions = (i.npcNames ?? []).filter((n) =>
    lower.includes(n.split(" ")[0].toLocaleLowerCase("tr-TR"))
  ).length;
  const stakeholderWords = [
    "paydaş",
    "müşteri",
    "kullanıcı",
    "yönetim",
    "ekip",
    "danışman",
    "hasta",
  ].filter((w) => lower.includes(w)).length;
  const priorityWords = [
    "must",
    "should",
    "could",
    "öncelik",
    "mvp",
    "faz",
    "kapsam dışı",
    "kapsam",
  ].filter((w) => lower.includes(w)).length;
  const riskWords = ["risk", "kısıt", "bağımlılık", "varsayım"].filter((w) =>
    lower.includes(w)
  ).length;
  const structure = (text.match(/^\s*(\d+[.)]|[-•*]|##|[A-ZÇĞİÖŞÜ][^\n]{2,40}:)/gm) ?? []).length;

  const lengthFactor = i.minWords ? Math.min(1.2, words / i.minWords) : Math.min(1.2, words / 200);
  let sectionFactor = 1;
  if (i.sections?.length) {
    const req = i.sections.filter((s) => s.required);
    const filled = req.filter((s) => s.text.trim().split(/\s+/).length >= 25).length;
    sectionFactor = req.length ? filled / req.length : 1;
  }

  const analitik =
    clamp(3 + Math.min(4, numbers * 0.7) + riskWords * 0.6 + lengthFactor * 1.5) * sectionFactor;
  const paydas =
    clamp(3 + npcMentions * 1.2 + stakeholderWords * 0.6 + (i.pressureReply ? 1 : 0)) *
    (0.5 + sectionFactor / 2);
  const oncelik = clamp(3 + priorityWords * 1 + lengthFactor) * (0.5 + sectionFactor / 2);
  const iletisim =
    clamp(3 + Math.min(4, structure * 0.4) + lengthFactor * 2) * (0.6 + sectionFactor * 0.4);
  const aksiyon = clamp(Math.min(10, 2 + i.actionCount * 1.5));

  // Aynı cümleleri tekrar tekrar yapıştırmayı ödüllendirme
  const sentences = text
    .split(/[.!?\n]+/)
    .map((x) => x.trim().toLocaleLowerCase("tr-TR"))
    .filter((x) => x.length > 12);
  const uniqueRatio = sentences.length ? new Set(sentences).size / sentences.length : 1;
  const dup = uniqueRatio < 0.5 ? 0.45 + uniqueRatio * 0.5 : 1;
  const r = (n: number) => clamp(n * dup);
  return {
    analitik: r(analitik),
    analitik_aciklama:
      numbers >= 3
        ? "Metinde somut veri ve sayılar kullanılmış; analiz kanıta dayanıyor."
        : "Analiz daha çok genel ifadelerden oluşuyor; paydaşların paylaştığı verileri daha fazla kullanmalısın.",
    paydas: r(paydas),
    paydas_aciklama:
      npcMentions >= 2
        ? "Birden fazla paydaşın beklentisine değinilmiş."
        : "Paydaşların beklentileri ve aralarındaki çatışmalar yeterince ele alınmamış.",
    oncelik: r(oncelik),
    oncelik_aciklama:
      priorityWords >= 2
        ? "Kapsam ve öncelik kararları görünür."
        : "Neyin önce, neyin sonra yapılacağı ve kapsam sınırı net değil.",
    iletisim: r(iletisim),
    iletisim_aciklama:
      structure >= 4
        ? "Metin başlıklarla düzenlenmiş ve okunabilir."
        : "Metin daha yapılandırılmış olabilir (başlıklar, maddeler).",
    aksiyon_dogrulugu: aksiyon,
    aksiyon_dogrulugu_aciklama:
      i.actionCount > 0
        ? "Gün içinde paydaşlarla etkileşime geçtin."
        : "Gün boyunca hiç aksiyon almadın.",
    genel_yorum:
      "Bu değerlendirme, yapay zekâ değerlendiricisine ulaşılamadığı için metnin yapısı, veri kullanımı ve kapsamı üzerinden kural tabanlı olarak yapıldı.",
    guclu_yonler: [
      ...(numbers >= 3 ? ["Veriyle desteklenen çıkarımlar"] : []),
      ...(structure >= 4 ? ["Düzenli ve okunabilir yapı"] : []),
      ...(priorityWords >= 2 ? ["Kapsam ve öncelik farkındalığı"] : []),
    ].slice(0, 3),
    gelistirilecek_yonler: [
      ...(numbers < 3 ? ["Paydaşların paylaştığı sayısal verileri kullan"] : []),
      ...(npcMentions < 2 ? ["Her paydaşın beklentisini ayrı ayrı ele al"] : []),
      ...(riskWords === 0 ? ["Riskleri ve kısıtları açıkça yaz"] : []),
      ...(sectionFactor < 1 ? ["Zorunlu bölümleri eksiksiz doldur"] : []),
      ...(dup < 1 ? ["Her bölüme o bölüme özgü içerik yaz; aynı metni tekrarlama"] : []),
    ].slice(0, 3),
  };
}

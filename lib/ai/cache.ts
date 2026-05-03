import type { EvaluationResult } from "./evaluator";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class LRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private readonly maxSize: number;
  private readonly ttlMs: number;

  constructor(maxSize = 100, ttlMinutes = 30) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMinutes * 60 * 1000;
  }

  get(key: string): T | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    // Move to end (most recently used)
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T): void {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
    this.cache.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  clear(): void {
    this.cache.clear();
  }
}

export const npcResponseCache = new LRUCache<string>(200, 60);
export const evaluationCache = new LRUCache<EvaluationResult>(50, 120);

export function buildNPCCacheKey(
  npcId: string,
  userMessage: string,
  scenarioId: string,
  level: number
): string {
  return `npc:${npcId}:${scenarioId}:${level}:${userMessage.slice(0, 80)}`;
}

export function buildEvaluationCacheKey(
  scenarioId: string,
  levelIndex: number,
  deliverable: string
): string {
  const hash =
    deliverable.length + deliverable.charCodeAt(0) + deliverable.charCodeAt(deliverable.length - 1);
  return `eval:${scenarioId}:${levelIndex}:${hash}:${deliverable.slice(0, 60)}`;
}

// Dev mock responses — returned when NODE_ENV=development and no API key is set
export const devMockNPCResponses: Record<string, string[]> = {
  "ahmet-pm": [
    "Tamam, anlıyorum. Peki bu gereksinimi hangi paydaşa atayacağız? Öncelik sıralamasına bakmamız gerekiyor.",
    "İyi soru. Şu an scope'u netleştirmemiz lazım yoksa sprint planlaması çıkmaza girecek.",
    "Bunu müşteriyle de doğrulamamız gerekiyor. Selin'in teknik görüşünü aldın mı?",
    "Deadline yaklaşıyor. Bu maddeyi bugün kapatabilir miyiz?",
  ],
  "selin-dev": [
    "Teknik olarak bu mümkün ama legacy sistemde ciddi refactor gerektirir. En az 2 sprint.",
    "API entegrasyonunda şu an bir blocker var — dökümantasyon eksik. Alternatif inceliyorum.",
    "Test coverage olmadan bu modüle dokunmak riskli. Teknik borç birikmeye devam ediyor.",
    "Mimari kararı önce netleştirmemiz gerekiyor, sonra efor tahmini verebilirim.",
  ],
  "mert-data": [
    "Elimdeki veriye bakıldığında bu hipotezi destekleyen yeterli kanıt yok. Daha fazla veri lazım.",
    "Metrik tanımı henüz netleşmemiş. 'Başarı' nedir, nasıl ölçeceğiz?",
    "Bu analizi çalıştırdım — sonuçlar beklentiden farklı çıktı. Detayları paylaşayım.",
    "Dashboard'a bakıldığında bu özelliğin kullanım oranı zaten düşük. Önceliklendirmemeli miyiz?",
  ],
  "hakan-musteri": [
    "Saatlerdir bekliyoruz. Ne zaman net bir cevap alacağız?",
    "Bu bizim için kritik. Sözleşmede bu kapsama dahil olduğunu düşünüyorduk.",
    "Yöneticime rapor vermem gerekiyor — somut bir tarih istiyorum.",
    "Anladım ama bu beklentimizle örtüşmüyor. Alternatif çözüm öneriniz var mı?",
  ],
};

export const devMockEvaluation: EvaluationResult = {
  analitik: 7,
  analitik_aciklama: "Problem doğru tanımlanmış, ancak veri kanıtı daha güçlü olabilirdi.",
  paydas: 6,
  paydas_aciklama: "Ana paydaşlar belirtilmiş fakat çatışan çıkarlar ele alınmamış.",
  oncelik: 8,
  oncelik_aciklama: "Önceliklendirme mantıklı ve iş değerine dayalı yapılmış.",
  iletisim: 7,
  iletisim_aciklama: "Yazım açık ve anlaşılır, yapı biraz daha sistematik olabilirdi.",
  genel_yorum:
    "Genel olarak iyi bir analiz. Paydaş perspektiflerini daha derinlemesine ele alarak çıktını güçlendirebilirsin.",
  guclu_yonler: ["Net problem tanımı", "Mantıklı önceliklendirme"],
  gelistirilecek_yonler: ["Paydaş çatışmalarını ele alma", "Veri kanıtı kullanımı"],
};

export function getMockNPCResponse(npcId: string): string {
  const responses = devMockNPCResponses[npcId] ?? [
    "Bunu değerlendirmem gerekiyor. Kısa süre içinde geri döneceğim.",
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

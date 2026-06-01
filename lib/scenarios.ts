export type DifficultyId = "stajyer" | "mid-level" | "senior";

export interface Scenario {
  id: string;
  sector: string;
  title: string;
  description: string;
  difficulty: "BAŞLANGIÇ" | "ORTA SEVİYE" | "ZOR";
  duration: string;
  gradient: string;
  label: string;
  npcIds: string[];
  brief: string;
  objectives: string[];
  deliverables: string[];
  time: string;
  company: string;
  thumbnailUrl?: string;
}

export interface LevelConfig {
  id: DifficultyId;
  label: string;
  title: string;
  description: string;
  duration: string;
  detail: string;
  recommended?: boolean;
}

export const scenarios: Scenario[] = [
  {
    id: "fintech-kriz",
    sector: "FİNTECH",
    title: "TechCorp A.Ş.: Kriz Sabahı",
    description:
      "Canlıya çıkacak dashboard hatalı. PM bekliyor, yönetici soruyor, kullanıcılar şikâyet ediyor. Öncelikleri doğru sıralayabilecek misin?",
    difficulty: "ORTA SEVİYE",
    duration: "20–40 dk",
    gradient: "from-[#1B3A2D] to-[#2D5A3D]",
    label: "fintech / dashboard",
    npcIds: ["ahmet-pm", "selin-dev", "mert-data", "hakan-musteri"],
    time: "Pazartesi, 09:00",
    company: "TechCorp A.Ş.",
    thumbnailUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80",
    brief:
      "Sabah 09:00. TechCorp'un yeni raporlama modülü bugün canlıya çıkacaktı. Ancak son dakika testlerinde kritik bir veri tutarsızlığı tespit edildi. PM Ahmet seni acil toplantıya çağırıyor, yönetici Hakan Bey rapor bekliyor.",
    objectives: [
      "Veri tutarsızlığının kök nedenini belirle ve ekibe net bir problem tanımı sun.",
      "Paydaş beklentilerini öncelik sırasına göre yönet.",
    ],
    deliverables: [
      "Durum Değerlendirme Notu (Yönetim için)",
      "Aksiyon Planı ve Sorumluluk Matrisi",
    ],
  },
  {
    id: "ecommerce-kampanya",
    sector: "E-TİCARET",
    title: "ShopWave: Kampanya Gecesi",
    description:
      "Black Friday öncesi conversion rate düşüyor. Veri yorumla, stakeholder'lara sunum yap, aksiyon öner. Saatler sayıyor.",
    difficulty: "ZOR",
    duration: "25–45 dk",
    gradient: "from-[#5C3A1E] to-[#8B5E3C]",
    label: "e-ticaret / conversion",
    npcIds: ["ahmet-pm", "selin-dev", "mert-data"],
    time: "Cuma, 22:00",
    company: "ShopWave",
    thumbnailUrl: "/scenario-shopwave.jpg",
    brief:
      "Gece 22:00. Black Friday 48 saat sonra başlıyor ve checkout conversion rate son 3 günde %23 düşmüş. Tüm ekip senden acil analiz ve aksiyon planı bekliyor. Zaman daralıyor.",
    objectives: [
      "Conversion rate düşüşünün olası nedenlerini veriyle destekle.",
      "Black Friday öncesi uygulanabilecek kısa vadeli aksiyonları önceliklendir.",
    ],
    deliverables: ["Kök Neden Analizi Raporu", "Öncelikli Aksiyon Listesi (48 saatlik)"],
  },
  {
    id: "saglik-randevu",
    sector: "SAĞLIK TECH",
    title: "MedTrack: Süreç Optimizasyonu",
    description:
      "Farklı hastane yönetim sistemlerinin tek bir merkezi randevu platformuna entegrasyonu için gereksinimleri analiz et.",
    difficulty: "BAŞLANGIÇ",
    duration: "30 dk",
    gradient: "from-[#2D3A2E] to-[#4A6B52]",
    label: "sağlık / entegrasyon",
    npcIds: ["ahmet-pm", "mert-data"],
    time: "Salı, 10:00",
    company: "MedTrack",
    thumbnailUrl: "/scenario-medtrack.jpg",
    brief:
      "MedTrack 3 farklı hastane yönetim sistemini tek bir randevu platformunda birleştirmek istiyor. Teknik ekip hazır, ancak iş gereksinimleri henüz netleşmedi. Senden bir gereksinim analizi belgesi bekliyorlar.",
    objectives: [
      "Mevcut sistemler arasındaki entegrasyon boşluklarını tespit et.",
      "Kullanıcı iş akışını randevu yönetimi perspektifinden belgele.",
    ],
    deliverables: ["Gereksinim Analiz Dokümanı", "Entegrasyon Boşluk Raporu"],
  },
];

export const levels: LevelConfig[] = [
  {
    id: "stajyer",
    label: "STAJYER",
    title: "Rehberli Deneyim",
    description:
      "Yeni başlayanlar için optimize edilmiş, adım adım yönlendirmeler ve ipuçları içeren kontrollü bir süreç.",
    duration: "~20 dakika",
    detail: "Destekli analiz",
  },
  {
    id: "mid-level",
    label: "MID-LEVEL",
    title: "Serbest Cevap",
    description:
      "Kritik noktalarda geri bildirim alarak, kendi stratejini oluşturabileceğin dengeli bir meydan okuma.",
    duration: "~40 dakika",
    detail: "Kısmi otomasyon",
    recommended: true,
  },
  {
    id: "senior",
    label: "SENIOR",
    title: "Tam Simülasyon",
    description:
      "Hiçbir yardım almadan gerçek dünya stresini ve karmaşıklığını deneyimleyeceğin en üst düzey mod.",
    duration: "~75 dakika",
    detail: "Sıfır yönlendirme",
  },
];

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}

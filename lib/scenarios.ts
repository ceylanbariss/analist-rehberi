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
    title: "TechCorp: Raporlama Krizi",
    description:
      "47 yatırım danışmanı her Pazartesi saatlerce Excel'de rapor hazırlıyor, hatalar müşteriye yansımış ve konu CFO'ya çıkmış. API kısıtları, kapsam baskısı ve sabırsız bir müşteri arasında doğru gereksinimi çıkarabilecek misin?",
    difficulty: "ORTA SEVİYE",
    duration: "20–40 dk",
    gradient: "from-[#1B3A2D] to-[#2D5A3D]",
    label: "fintech / dashboard",
    npcIds: ["ahmet-pm", "selin-dev", "mert-data", "hakan-musteri"],
    time: "Pazartesi, 09:00",
    company: "TechCorp A.Ş.",
    thumbnailUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80",
    brief:
      "Pazartesi sabahı. TechCorp'un yatırım danışmanları müşteri portföy raporlarını hâlâ Excel'de elle hazırlıyor; son 3 ayda 12 raporlama hatası oluştu ve şikayet CFO'ya kadar çıktı. Gün boyunca PM, geliştirici, veri analisti ve müşteriden mesajlar gelecek.",
    objectives: [
      "Danışmanların gerçek ihtiyacını teknik kısıtlarla (API limiti, veri kalitesi) birlikte netleştir.",
      "Gün içinde gelen kapsam taleplerini önceliklendir ve kapsamı MVP'de tut.",
      "Teslim saatinden önce seviyene uygun çıktını tamamla.",
    ],
    deliverables: [
      "Stajyer: kritik karar anları",
      "Mid: fonksiyonel gereksinim özeti",
      "Senior: bölümlü BRD",
    ],
  },
  {
    id: "ecommerce-kampanya",
    sector: "E-TİCARET",
    title: "ShopWave: İade Krizi",
    description:
      "İade talepleri 5,8 günde çözülüyor, çağrıların %38'i iadeyle ilgili ve şikayetler sosyal medyaya taştı. Üstüne CEO 'Anında İade' kampanyası istiyor. Süreci yeniden tasarla.",
    difficulty: "ZOR",
    duration: "25–45 dk",
    gradient: "from-[#5C3A1E] to-[#8B5E3C]",
    label: "e-ticaret / iade süreci",
    npcIds: ["ahmet-pm", "selin-dev", "mert-data", "hakan-musteri"],
    time: "Salı, 09:00",
    company: "ShopWave",
    thumbnailUrl: "/scenario-shopwave.jpg",
    brief:
      "ShopWave'de iade süreci müşterileri de müşteri hizmetlerini de bunaltıyor: onay tamamen manuel, durum görünmüyor, tek kargo firması var. Gün içinde veri, teknik engeller ve üst yönetimden gelen kampanya baskısıyla karşılaşacaksın.",
    objectives: [
      "As-Is süreçteki darboğazları veriyle tespit et.",
      "Müşteri deneyimi, operasyon ve teknik borç arasında dengeli bir To-Be öner.",
      "Kampanya ve teknik engel baskısında kapsamı koru.",
    ],
    deliverables: ["Stajyer: kritik karar anları", "Mid: To-Be süreç özeti", "Senior: bölümlü BRD"],
  },
  {
    id: "saglik-randevu",
    sector: "SAĞLIK TECH",
    title: "MedTrack: Hastane Entegrasyonu",
    description:
      "Bir hastane zinciri MedTrack'in randevu sistemine geçiyor ama eski HIS sistemi, KVKK gereksinimleri ve 3 aylık sözleşme takvimi çatışıyor. Gereksinimleri netleştir, gerçekçi bir yol haritası çiz.",
    difficulty: "BAŞLANGIÇ",
    duration: "30 dk",
    gradient: "from-[#2D3A2E] to-[#4A6B52]",
    label: "sağlık / entegrasyon",
    npcIds: ["ahmet-pm", "selin-dev", "mert-data", "hakan-musteri"],
    time: "Salı, 10:00",
    company: "MedTrack",
    thumbnailUrl: "/scenario-medtrack.jpg",
    brief:
      "Hastanede randevular telefon, gişe ve online kanalda ayrı ayrı alınıyor; çakışmalar yüzünden günde ~70 randevu iptal ediliyor. Sözleşme imzalandı, 3 ayda canlı bekleniyor. Gün boyunca teknik seçenekler, hukuk uyarıları ve müşteri baskısı gelecek.",
    objectives: [
      "Entegrasyonun iş gerekçesini veriyle ortaya koy.",
      "Teknik seçenekleri (FHIR / REST) süre, maliyet ve risk açısından karşılaştır.",
      "KVKK gereksinimlerini ve kapsam taleplerini doğru konumlandır.",
    ],
    deliverables: [
      "Stajyer: kritik karar anları",
      "Mid: entegrasyon gereksinim taslağı",
      "Senior: BRD ve entegrasyon stratejisi",
    ],
  },
];

export const levels: LevelConfig[] = [
  {
    id: "stajyer",
    label: "STAJYER",
    title: "Rehberli Deneyim",
    description:
      "Gün ilerledikçe açılan çoktan seçmeli karar anları. Her seçimin anında geri bildirim alırsın; sınırsız coach desteği var.",
    duration: "~20 dakika",
    detail: "Karar soruları",
  },
  {
    id: "mid-level",
    label: "MID-LEVEL",
    title: "Kısa Rapor",
    description:
      "Paydaşlarla yazışarak bilgi topla, baskı anlarını yönet ve gün sonunda 200-500 kelimelik yapılandırılmış bir rapor teslim et.",
    duration: "~40 dakika",
    detail: "Kısa rapor",
    recommended: true,
  },
  {
    id: "senior",
    label: "SENIOR",
    title: "Bölümlü BRD",
    description:
      "Çatışan paydaşlar, kapsam talepleri ve kritik uyarılar arasında bölüm bölüm bir Business Requirements Document hazırla. Coach hakkın sadece 2.",
    duration: "~75 dakika",
    detail: "Tam BRD",
  },
];

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}

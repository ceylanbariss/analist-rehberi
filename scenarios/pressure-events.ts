import type { PressureEvent } from "@/types/scenario";

// Yeniden kullanılabilir pressure event havuzu (9 varyant, 3 tip × 3)
// Senaryo JSON'larındaki pressure_event'ler buradan referans alabilir.

export const angryClientEvents: PressureEvent[] = [
  {
    id: "ac-001",
    type: "angry-client",
    trigger_at_percent: 50,
    from: "hakan-musteri",
    subject: "Bu Kabul Edilemez!",
    body: "Saatlerdir bekliyoruz. Sözleşmede yazan teslim tarihine yaklaşıyoruz ve hâlâ net bir plan yok. Yöneticime iletmek zorunda kalacağım bu durumu. Bugün içinde somut bir güncelleme bekliyorum.",
  },
  {
    id: "ac-002",
    type: "angry-client",
    trigger_at_percent: 55,
    from: "hakan-musteri",
    subject: "Sözleşmeyi Yeniden Değerlendireceğiz",
    body: "Bu projeye ciddi yatırım yaptık. Hâlâ analiz aşamasındaysak ve teslim tarihi netleşmediyse, hukuk birimimizle sözleşme koşullarını yeniden gözden geçirmek durumundayız. Bunu istemiyorum ama başka seçeneğim kalmadı.",
  },
  {
    id: "ac-003",
    type: "angry-client",
    trigger_at_percent: 60,
    from: "hakan-musteri",
    subject: "Yöneticim Devrede",
    body: "Az önce yöneticimle konuştum. Proje durumunu CEO'muza aktaracak. Yarına kadar kapsamlı bir durum raporu bekliyoruz: neredeyiz, ne zaman biteceğiz, açık riskler neler. Eksik gelirse üst makamlara taşıyacağız.",
  },
];

export const scopeChangeEvents: PressureEvent[] = [
  {
    id: "sc-001",
    type: "scope-change",
    trigger_at_percent: 50,
    from: "ahmet-pm",
    subject: "Yönetim Yeni Bir Özellik İstiyor",
    body: "Az önce yönetim toplantısından çıktım. Üst yönetim mevcut analize ek olarak bir özellik daha istiyor. Hızlıca değerlendirir misin? Kapsama alıp alamayacağımıza karar verelim.",
  },
  {
    id: "sc-002",
    type: "scope-change",
    trigger_at_percent: 55,
    from: "ahmet-pm",
    subject: "Pazarlama Ekibinden Ek Talep",
    body: "Pazarlama ekibi bu projeyi bir kampanyaya bağlamak istiyor. Bunun için bazı ekstra özellikler gerekebilir. Şu anki kapsama göre ne kadar etkilenir? Cuma günü sana döneceğim ama önce bir bak.",
  },
  {
    id: "sc-003",
    type: "scope-change",
    trigger_at_percent: 65,
    from: "hakan-musteri",
    subject: "Gözden Kaçan Bir İhtiyaç",
    body: "Merhaba, ilk toplantıda bahsetmeyi unuttum ama bizim için kritik bir ihtiyaç var. Bu projeye dahil edilebilir mi? Sözleşme kapsamında mı yoksa ayrı mı değerlendirmeliyiz? Hukuki boyutuna da baksanız iyi olur.",
  },
];

export const technicalBlockerEvents: PressureEvent[] = [
  {
    id: "tb-001",
    type: "technical-blocker",
    trigger_at_percent: 50,
    from: "selin-dev",
    subject: "Kritik Teknik Engel Buldum",
    body: "Geliştirmeye başlamadan kritik bir sorun fark ettim. Eğer bu şekilde devam edersek, ileride çok daha büyük sorunla karşılaşırız. Bu durumu gereksinim dokümanına yansıtman ve kapsam/zaman çizelgesi üzerindeki etkisini değerlendirmen gerekiyor.",
  },
  {
    id: "tb-002",
    type: "technical-blocker",
    trigger_at_percent: 55,
    from: "selin-dev",
    subject: "Üçüncü Taraf API Sorunu",
    body: "Dış servis entegrasyonunda ciddi bir sorun çıktı. Dökümantasyon eksik ve mevcut API beklendiği gibi çalışmıyor. Alternatif yaklaşım araştırmam gerekiyor, bu da tahmini süreyi etkiler. Bunu Ahmet'e ve müşteriye nasıl ileteceğimizi konuşalım.",
  },
  {
    id: "tb-003",
    type: "technical-blocker",
    trigger_at_percent: 60,
    from: "selin-dev",
    subject: "Legacy Sistem Uyumsuzluğu",
    body: "Mevcut sistemin o bölümüne baktım: çok eski kod, test coverage sıfır. Üzerine yeni özellik eklemek teknik borç biriktiriyor ve hata riskini artırıyor. Ya refactor (4+ hafta) ya da geçici çözüm (riskli). Bu kararı sen, Ahmet ve muhtemelen müşteri birlikte vermelisiniz.",
  },
];

export const allPressureEvents = [
  ...angryClientEvents,
  ...scopeChangeEvents,
  ...technicalBlockerEvents,
];

export default allPressureEvents;

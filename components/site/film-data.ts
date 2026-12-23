// Ana sayfadaki "bir iş günü" filminin sahneleri. İçerik, Lojistik senaryosundan alınmıştır.

export interface Scene {
  id: string;
  /** Filmin hangi aralığında (0-1) */
  from: number;
  to: number;
  title: string;
  text: string;
}

export const SCENES: Scene[] = [
  {
    id: "mesajlar",
    from: 0.1,
    to: 0.25,
    title: "Gün mesajlarla başlar",
    text: "Mail, Slack ve toplantı davetleri saat ilerledikçe düşer. Hangisine önce bakacağını kimse söylemez.",
  },
  {
    id: "belge",
    from: 0.25,
    to: 0.4,
    title: "Cevap raporun içinde",
    text: "Her senaryoda raporlar, tablolar ve süreç haritaları var. Kapasite yetiyor görünürken siparişler neden gecikiyor? Rakamı bulan sensin.",
  },
  {
    id: "yazisma",
    from: 0.4,
    to: 0.55,
    title: "Karşında birileri var",
    text: "Herkesin kendi önceliği ve huyu var. İyi sorulmuş bir soru kapı açar, muğlak olana kısa cevap gelir.",
  },
  {
    id: "baski",
    from: 0.55,
    to: 0.68,
    title: "Öğleden sonra plan bozulur",
    text: "En büyük müşteri arar, yönetim cevap bekler. Ne dediğin kadar ne kadar sürede dediğin de puanına girer.",
  },
  {
    id: "teslim",
    from: 0.68,
    to: 0.83,
    title: "Analizi sen yazarsın",
    text: "Stajyersen karar sorularını yanıtlarsın, mid seviyede kısa rapor, seniorda bölümlü BRD teslim edersin.",
  },
  {
    id: "sonuc",
    from: 0.83,
    to: 1.01,
    title: "Günün sonunda notunu ve nedenini görürsün",
    text: "Beş alanda puan, verdiğin kararların sonucu ve karşılaştırman için örnek bir cevap.",
  },
];

/** Film ilerlemesi -> günün dakikası */
export const TIME_KEYS: [number[], number[]] = [
  [0, 0.1, 0.25, 0.4, 0.55, 0.6, 0.68, 0.83, 0.92, 1],
  [525, 525, 670, 700, 745, 800, 815, 1000, 1015, 1020],
];

export const MESSAGES = [
  {
    at: 0.02,
    time: "08:45",
    who: "Deniz Arslan",
    role: "Operasyon Direktörü",
    color: "#35616E",
    subject: "Operasyon Performans Raporu",
    body: "Zamanında teslim %94'ten %81'e indi. Neden yetişemiyoruz?",
    tag: "Mail",
  },
  {
    at: 0.12,
    time: "09:05",
    who: "Depo izleme",
    role: "",
    color: "#7F8A8C",
    subject: "Tuzla'da işlem süresi 58 dakika",
    body: "Eşik değer 45 dakika.",
    tag: "Uyarı",
  },
  {
    at: 0.155,
    time: "10:15",
    who: "Emre Kılıç",
    role: "Teknoloji Ürün Lideri",
    color: "#5D5478",
    subject: "Önceliklendirme Toplantısı",
    body: "13:30'da konuşuyoruz. Elinde bir ölçüt olsun.",
    tag: "Toplantı",
  },
  {
    at: 0.19,
    time: "11:10",
    who: "İrem Şahin",
    role: "Depo Süreçleri Müdürü",
    color: "#A4532F",
    subject: "Kapasite Sorunu",
    body: "Tuzla dolu, Kemalpaşa'da her gün 500 siparişlik yer boş.",
    tag: "Slack",
  },
];

export const REPLY =
  "Tuzla'nın fazlasını Kemalpaşa'ya kaydırsak ne gerekir? Orada her gün 500 siparişlik yer boş görünüyor.";
export const IREM_ANSWER =
  "Sonunda toplam kapasiteye değil dağılıma bakan biri. Bir haftada başlarız, ama önce oradaki ekibi hazırlamam lazım.";

export const REPORT =
  "Toplam kapasite yetiyor, dağılım yetmiyor. Tuzla günde 200 sipariş fazla alırken Kemalpaşa'da 500'lük yer boş.\n\nÖnerim: fazlayı bir hafta içinde Kemalpaşa'ya kaydırmak, aynı gün siparişlerine ayrı kuyruk açmak ve ikinci ayrıştırma hattını öğleden sonra da çalıştırmak.\n\nEn büyük risk ModaNet'in ayrılması. Üç hafta boyunca ceza maddeli siparişler öne alınır, oran her cuma raporlanır.";

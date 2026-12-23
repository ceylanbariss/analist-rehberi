import { h, list, note, table, text, type RichDoc } from "../../richdoc";

const docs: RichDoc[] = [
  {
    id: "eco-surec",
    kind: "surec",
    title: "Bir iade bugün hangi yollardan geçiyor?",
    owner: "Müşteri Hizmetleri",
    updated: "Geçen perşembe",
    blocks: [
      {
        type: "flow",
        caption: "Talepten geri ödemeye ortalama 5,8 gün",
        steps: [
          {
            title: "İade formunu doldurur",
            who: "Müşteri",
            time: "0,2 gün",
            problem: "Dört ayrı sayfa",
          },
          {
            title: "Talep onay bekler",
            who: "Müşteri Hizmetleri",
            time: "2,3 gün",
            problem: "Her talep elle onaylanıyor",
          },
          { title: "Ürünü kargoya bırakır", who: "Müşteri", time: "1,1 gün" },
          { title: "Ürün depoya taşınır", who: "MNG Kargo", time: "1,2 gün" },
          { title: "Depo ürünü kontrol eder", who: "Depo", time: "0,6 gün" },
          { title: "Geri ödeme yapılır", who: "Finans", time: "0,4 gün" },
        ],
      },
      note(
        "Müşteri, onay ile geri ödeme arasında hiçbir bilgi almıyor. Tek bildirim e-posta ve açılma oranı %12."
      ),
    ],
  },
  {
    id: "eco-nedenler",
    withSubject: ["Detaylı İade Analizi", "İade Verisi — Özet"],
    kind: "veri",
    title: "İade nedenleri ve tutarları",
    owner: "Mert Demir",
    updated: "Bu sabah",
    blocks: [
      table(
        ["Neden", "Oran", "Aylık talep", "Ortalama tutar"],
        [
          ["Yanlış ürün gönderildi", "%31", "2.604", "412 TL"],
          ["Ürün açıklamayla uyuşmuyor", "%28", "2.352", "538 TL"],
          ["Fikir değişikliği", "%22", "1.848", "365 TL"],
          ["Hasarlı geldi", "%19", "1.596", "690 TL"],
          ["Toplam", "%100", "8.400", ""],
        ],
        { total: true }
      ),
      text(
        "İlk iki neden iade ekranının değil, depo ve ürün sayfasının sorunu. İade sürecini hızlandırmak bu iadelerin sayısını azaltmaz."
      ),
    ],
  },
  {
    id: "eco-cagri",
    kind: "veri",
    title: "Çağrı merkezi konu dağılımı ve üç örnek çağrı",
    owner: "Çağrı Merkezi",
    updated: "Geçen ay",
    blocks: [
      {
        type: "bars",
        caption: "Çağrıların konusu",
        unit: "%",
        data: [
          ["İade", 38],
          ["Kargo takibi", 24],
          ["Ödeme", 14],
          ["Ürün bilgisi", 13],
          ["Diğer", 11],
        ],
      },
      h("Çağrı kayıtlarından"),
      list(
        '"Ürünü gönderdim, depoya ulaştı mı ulaşmadı mı kimse söylemiyor." Süre: 7 dk.',
        '"Hasarlı geldi, fotoğrafını kime atacağım?" Süre: 11 dk.',
        '"Param hangi gün yatacak, ona göre başka yerden alacağım." Süre: 6 dk.'
      ),
    ],
  },
  {
    id: "eco-politika",
    kind: "politika",
    title: "ShopWave iade politikası",
    owner: "Hukuk",
    updated: "Bu yılın başı",
    blocks: [
      list(
        "Müşteri, teslimattan sonraki 14 gün içinde gerekçe göstermeden iade isteyebilir.",
        "Geri ödeme, iade talebinden sonra en geç 14 gün içinde yapılır.",
        "Hijyen ürünleri ve kişiye özel üretilen ürünler iade edilemez.",
        "Hasarlı üründe kargo ücreti ShopWave'e aittir.",
        "Tutarı 2.000 TL'yi geçen iadelerde depo kontrolü zorunludur."
      ),
      note(
        'Bu metinde bir süre vaadi yok. Pazarlamanın "X günde iade" sözü, politika değişikliği ve hukuk onayı gerektirir.'
      ),
    ],
  },
  {
    id: "eco-borc",
    withSubject: ["Teknik Borç + Yeni Mimari Gereksinimi", "Mevcut Sistem Durumu"],
    kind: "plan",
    title: "İade modülü teknik borç listesi",
    owner: "Selin Kaya",
    updated: "Dün",
    levels: ["mid", "senior"],
    blocks: [
      table(
        ["İş", "Neden gerekli", "Süre"],
        [
          [
            "Durum bilgisini tek servise toplamak",
            "RET-87: durum iki tabloda, birbirini tutmuyor",
            "3 hafta",
          ],
          ["Test kapsamını artırmak", "Bugün %11, her değişiklik risk", "2 hafta"],
          ["Kural bazlı otomatik onay", "2,3 günlük bekleme buradan geliyor", "2 hafta"],
          ["Aras ve Yurtiçi entegrasyonu", "Bugün yalnızca MNG var", "3 hafta"],
          ["Toplam", "", "10 hafta"],
        ],
        { total: true }
      ),
      text(
        "SMS bildirimi ayrıca 2 hafta. Diğer işlerle aynı anda yapılabilir ama pazarlama onayı bekliyor."
      ),
      note("Durum servisi bitmeden otomatik onaya başlarsak müşteriye yanlış durum gösteririz."),
    ],
  },
  {
    id: "eco-nps",
    withSubject: "NPS Analizi + ROI Tahmini",
    kind: "rapor",
    title: "İade deneyiminin gelire etkisi",
    owner: "Mert Demir",
    updated: "Bu sabah",
    levels: ["senior"],
    blocks: [
      {
        type: "bars",
        caption: "90 gün içinde yeniden alışveriş yapanlar",
        unit: "%",
        data: [
          ["İade yapmayan", 61],
          ["İade yapan", 34],
        ],
      },
      list(
        "İade şikayeti yazanların %18'i sonraki 6 ayda hiç alışveriş yapmıyor.",
        "Tahmini yıllık gelir kaybı 2,4 milyon TL.",
        "Süre 5,8 günden 2 güne inerse NPS'in 5 ile 7 puan artması bekleniyor. Hedef 8 puan."
      ),
      note(
        "Hedef ile tahmin arasında en az 1 puan fark var. İade tek başına NPS hedefini tutturmaz."
      ),
    ],
  },
];
export default docs;

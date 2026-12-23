import { h, list, note, table, text, type RichDoc } from "../../richdoc";

const docs: RichDoc[] = [
  {
    id: "fin-surec",
    kind: "surec",
    title: "Haftalık portföy raporu bugün nasıl hazırlanıyor?",
    owner: "Hakan Yıldırım'ın ekibi",
    updated: "Geçen hafta",
    blocks: [
      text("Bir danışmanın pazartesi sabahını izleyerek çıkarıldı. Süreler ortalama değerdir."),
      {
        type: "flow",
        caption: "Bir danışmanın pazartesi sabahı, toplam 3,5 saat",
        steps: [
          { title: "Portföy sisteminden CSV indirir", who: "Danışman", time: "25 dk" },
          { title: "Excel şablonuna yapıştırır", who: "Danışman", time: "40 dk" },
          {
            title: "Kur ve fiyatları elle günceller",
            who: "Danışman",
            time: "35 dk",
            problem: "Geçen haftanın kuru dosyada kalabiliyor",
          },
          { title: "Müşteri bazında özet çıkarır", who: "Danışman", time: "70 dk" },
          {
            title: "Kendi raporunu kontrol eder",
            who: "Danışman",
            time: "20 dk",
            problem: "İkinci bir göz bakmıyor",
          },
          { title: "PDF'e çevirip müşteriye gönderir", who: "Danışman", time: "20 dk" },
        ],
      },
      note(
        "Danışmanların yarısı şablonun kendi değiştirdiği bir kopyasını kullanıyor. Ortak bir sürüm yok."
      ),
    ],
  },
  {
    id: "fin-hatalar",
    kind: "veri",
    title: "Raporlama hataları, son 3 ay",
    owner: "Mert Demir",
    updated: "Bu sabah",
    blocks: [
      table(
        ["Hata türü", "Adet", "Müşteriye yansıyan", "Nerede oluşuyor"],
        [
          ["Eski kur kullanılmış", "5", "1", "Kur güncelleme adımı"],
          ["Yanlış müşteri satırı kopyalanmış", "3", "0", "Şablona yapıştırma"],
          ["Mükerrer portföy kaydı", "2", "1", "Kaynak veri"],
          ["Formül kayması", "2", "0", "Müşteri özeti"],
          ["Toplam", "12", "2", ""],
        ],
        { total: true }
      ),
      text(
        "On iki hatanın onu elle yapılan adımlarda, ikisi kaynak verinin kendisinde oluşmuş. Raporu otomatikleştirmek ilk grubu çözer, ikinci grubu çözmez."
      ),
    ],
  },
  {
    id: "fin-yuk",
    withSubject: "Kullanım Verisi — İşine Yarar",
    kind: "veri",
    title: "Portföy API'sinde pazartesi yükü",
    owner: "Mert Demir",
    updated: "Geçen pazartesi",
    blocks: [
      {
        type: "bars",
        caption: "Dakika başına istek",
        data: [
          ["07:00", 12],
          ["08:00", 96],
          ["09:00", 171],
          ["10:00", 162],
          ["11:00", 58],
        ],
        limit: { value: 60, label: "API sınırı" },
      },
      text(
        "08:00 ile 11:00 arasında ortalama dakikada 143 istek gidiyor. Sınır 60. Aşan istekler bekletiliyor, bu yüzden ekranlar yavaşlıyor."
      ),
      note("Gece 02:00 ile 05:00 arasında yük dakikada 5 isteğin altında."),
    ],
  },
  {
    id: "fin-ornek-rapor",
    kind: "veri",
    title: "Örnek müşteri raporu (danışmanın Excel çıktısı)",
    owner: "Hakan Yıldırım'ın ekibi",
    updated: "Geçen pazartesi",
    blocks: [
      table(
        ["Varlık", "Ağırlık", "Geçen hafta (TL)", "Bu hafta (TL)", "Değişim"],
        [
          ["Hisse fonu", "%42", "1.050.000", "1.078.350", "+%2,7"],
          ["Devlet tahvili", "%33", "825.000", "828.300", "+%0,4"],
          ["Döviz (USD)", "%17", "425.000", "433.500", "+%2,0"],
          ["Nakit", "%8", "200.000", "200.000", "%0,0"],
          ["Toplam", "%100", "2.500.000", "2.540.150", "+%1,6"],
        ],
        { total: true }
      ),
      h("Danışmanın el yazısı notları"),
      list(
        'Müşteri en çok "geçen haftaya göre ne değişti" diye soruyor.',
        "Kurumsal müşteriler PDF istiyor, Excel'i açmıyorlar.",
        "Aynı sayfada benim adım ve telefonum olsun."
      ),
    ],
  },
  {
    id: "fin-business-case",
    kind: "veri",
    title: "Business case hesap tablosu",
    owner: "Mert Demir",
    updated: "Bu sabah",
    levels: ["mid", "senior"],
    at: "10:00",
    blocks: [
      table(
        ["Kalem", "Değer", "Kaynak"],
        [
          ["Aktif danışman", "47", "Kullanıcı kayıtları"],
          ["Danışman başına haftalık süre", "3,5 saat", "Süreç gözlemi"],
          ["Haftalık toplam", "164,5 saat", "47 x 3,5"],
          ["Yıllık toplam (50 hafta)", "8.225 saat", "164,5 x 50"],
          ["Saatlik maliyet", "480 TL", "İnsan kaynakları"],
          ["Yıllık maliyet", "3.948.000 TL", "8.225 x 480"],
        ]
      ),
      note(
        "Hataların itibar maliyeti hesaba katılmadı. Rapor süresi sıfıra inmez; danışman raporu yine okuyacak."
      ),
    ],
  },
  {
    id: "fin-veri-kalite",
    withSubject: "Veri Kalite Raporu + Business Case",
    kind: "rapor",
    title: "Portföy verisi kalite raporu",
    owner: "Mert Demir ve Selin Kaya",
    updated: "Dün akşam",
    levels: ["senior"],
    blocks: [
      text(
        "47 danışmanın portföyleri tarandı. 12 danışmanda (%25,5) aynı pozisyon iki kez kayıtlı."
      ),
      table(
        ["Danışman grubu", "Danışman", "Mükerrer kaydı olan"],
        [
          ["Bireysel müşteriler", "28", "5"],
          ["Kurumsal müşteriler", "12", "5"],
          ["Özel bankacılık", "7", "2"],
          ["Toplam", "47", "12"],
        ],
        { total: true }
      ),
      h("Temizlik için iki yol"),
      list(
        "Tüm veriyi baştan temizlemek: Selin'in tahmini en az 6 hafta ek geliştirme.",
        'Önce temiz olan 35 danışmanla başlamak, kalan 12 için rapora "kontrol gerekli" uyarısı koymak.'
      ),
      note(
        "Kurumsal grupta oran neredeyse yarı yarıya. Hakan Bey'in müşterilerinin çoğu bu grupta."
      ),
    ],
  },
];
export default docs;

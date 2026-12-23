import { h, list, note, table, text, type RichDoc } from "../../richdoc";

const docs: RichDoc[] = [
  {
    id: "med-surec",
    kind: "surec",
    title: "Çakışan randevu nasıl oluşuyor?",
    owner: "Hastane Hasta Kabul",
    updated: "Geçen hafta",
    blocks: [
      {
        type: "flow",
        caption: "Online alınan bir randevunun yolu",
        steps: [
          { title: "Hasta siteden saat seçer", who: "Hasta", time: "3 dk" },
          {
            title: "Kayıt ayrı bir veritabanında bekler",
            who: "Online sistem",
            time: "Gün sonuna kadar",
            problem: "Gişe bu kaydı görmüyor",
          },
          {
            title: "Aynı saat telefonla başkasına verilir",
            who: "Çağrı görevlisi",
            time: "4 dk",
            problem: "Saat boş görünüyor",
          },
          { title: "Gece aktarımı iki kaydı birleştirir", who: "HIS", time: "02:00" },
          {
            title: "Sekreter hastaları arayıp saat değiştirir",
            who: "Poliklinik sekreteri",
            time: "12 dk",
            problem: "Hastaların bir kısmı vazgeçiyor",
          },
        ],
      },
    ],
  },
  {
    id: "med-randevu",
    withSubject: "Mevcut Randevu Verisi",
    kind: "veri",
    title: "Günlük randevu ve çakışma dağılımı",
    owner: "Mert Demir",
    updated: "Son 6 ay ortalaması",
    blocks: [
      table(
        ["Bölüm", "Günlük randevu", "Çakışma nedeniyle iptal"],
        [
          ["Dahiliye", "221", "14"],
          ["Ortopedi", "168", "17"],
          ["Kardiyoloji", "142", "19"],
          ["Göz", "126", "11"],
          ["Diğer bölümler", "190", "9"],
          ["Toplam", "847", "70"],
        ],
        { total: true }
      ),
      text(
        "Çakışma oranı hastane genelinde %8,3. Kardiyoloji daha az randevu almasına rağmen en çok iptali yaşıyor."
      ),
      {
        type: "bars",
        caption: "Randevu kanalı",
        unit: "%",
        data: [
          ["Telefon ve gişe", 71],
          ["Online", 29],
        ],
      },
    ],
  },
  {
    id: "med-gorusme",
    kind: "rapor",
    title: "Poliklinik sekreterleriyle görüşme notları",
    owner: "Hastane Hasta Kabul",
    updated: "Geçen hafta",
    blocks: [
      list(
        '"Sabah ilk işim çakışanları aramak. Kardiyolojide bazen on beş kişi oluyor."',
        '"Yaşlı hastalar telefondan vazgeçmez. Online\'ı zorlamayın, ikisi aynı yerden çalışsın yeter."',
        '"Doktor izne çıkınca online\'da saatler açık kalıyor."',
        '"Ekranda hastanın telefonunu görmem lazım, tanısını görmeme gerek yok."'
      ),
      note("Üçüncü not yeni bir ihtiyaç: doktor izinleri de aynı anda iki sisteme yansımalı."),
    ],
  },
  {
    id: "med-alanlar",
    kind: "veri",
    title: "Alan eşleme tablosu: MedTrack ve Medimind HIS v4.2",
    owner: "Selin Kaya",
    updated: "Dün",
    levels: ["mid", "senior"],
    blocks: [
      table(
        ["Bilgi", "HIS alanı", "Randevu için gerekli mi?"],
        [
          ["Hasta adı soyadı", "PAT_NAME", "Evet"],
          ["T.C. kimlik no", "PAT_TCKN", "Eşleştirme için, ekranda maskeli"],
          ["Telefon", "PAT_PHONE", "Evet, hatırlatma için"],
          ["Doktor ve bölüm", "DOC_ID, DEPT_ID", "Evet"],
          ["Tarih ve saat", "APPT_DT", "Evet"],
          ["Tanı geçmişi", "PAT_DIAG", "Hayır"],
          ["Sigorta bilgisi", "PAT_INS", "Netleşmedi"],
        ]
      ),
      note('Tanı geçmişini hastane ekibi "hazır gelmişken alalım" diye ekletmiş.'),
    ],
  },
  {
    id: "med-secenekler",
    withSubject: "HIS Entegrasyon Seçenekleri",
    kind: "plan",
    title: "Entegrasyon seçenekleri karşılaştırması",
    owner: "Selin Kaya",
    updated: "Dün",
    levels: ["mid", "senior"],
    blocks: [
      table(
        ["", "REST API", "HL7 FHIR adaptörü"],
        [
          ["HIS yükseltmesi", "Gerekli, yaklaşık 6 hafta", "Gerekmez"],
          ["Hastane bütçe onayı", "En az 4 hafta", "Gerekmez"],
          ["Geliştirme", "2 hafta", "5 hafta"],
          ["Toplam", "12 hafta", "5 hafta"],
          ["Bakım", "HIS üreticisinde", "Bizde"],
        ],
        { total: false }
      ),
      text(
        "Geliştirme tek başına bakıldığında REST daha kısa görünüyor. Hastane tarafındaki yükseltme ve onay eklendiğinde sıralama tersine dönüyor."
      ),
    ],
  },
  {
    id: "med-kvkk",
    withSubject: ["Kritik: KVKK + Güvenlik Gereksinimleri", "Uyarı: Veri işleme sözleşmesi eksik"],
    kind: "politika",
    title: "Sağlık verisi aktarımı kontrol listesi",
    owner: "Hukuk ve Bilgi Güvenliği",
    updated: "Bu ay",
    levels: ["mid", "senior"],
    blocks: [
      table(
        ["Koşul", "Durum", "Sorumlu"],
        [
          ["Hastane ile veri işleme sözleşmesi", "İmzalanmadı", "Hukuk"],
          [
            "Yalnızca gerekli alanların aktarılması",
            "Alan listesi gözden geçirilecek",
            "İş analisti",
          ],
          ["Aktarımın şifrelenmesi (TLS 1.3)", "Tasarımda var", "Geliştirme"],
          ["Erişim kaydı: kim, ne zaman, hangi hasta", "Tasarımda yok", "Geliştirme"],
          ["Hasta aydınlatma metni", "Taslak", "Hastane"],
          ["Bağımsız sızma testi", "Planlanmadı, 3 hafta sürer", "Bilgi Güvenliği"],
        ]
      ),
      h("Test verisi"),
      text(
        "Sözleşme imzalanana kadar gerçek hasta verisiyle test yapılamaz. Anonim veri kullanılmalı."
      ),
    ],
  },
];
export default docs;

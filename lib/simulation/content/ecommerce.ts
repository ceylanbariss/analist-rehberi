import type { ScenarioExtras } from "./types";
import library from "./docs/ecommerce";

// ShopWave — İade süreci yenileme
const ecommerce: ScenarioExtras = {
  jsonId: "ecommerce-returns",
  brand: [
    ["Sepetim E-Ticaret A.Ş.", "ShopWave E-Ticaret A.Ş."],
    ["Sepetim", "ShopWave"],
  ],
  library,
  roles: {
    "hakan-musteri": {
      role: "Müşteri",
      context:
        "Bu senaryoda ShopWave'den alışveriş yapan bireysel bir müşterisin. İade sürecinde kötü bir deneyim yaşadın ve geri bildirim vermek için Ahmet Bey tarafından projeye davet edildin. Şirketin iç verilerini bilmezsin.",
    },
  },
  documents: [
    {
      id: "eco-doc-meeting",
      title: "Müşteri Hizmetleri ile iade süreci atölyesi",
      artefact: {
        id: "eco-doc-meeting",
        type: "meeting",
        title: "Müşteri Hizmetleri ile iade süreci atölyesi",
        metadata: {
          date: "Geçen Perşembe 14:00",
          location: "Toplantı Odası 3",
          organizer: "Ahmet Yılmaz",
          facilitator: "Müşteri Hizmetleri Müdürü",
        },
        content: {
          attendees: [
            { name: "Ahmet Yılmaz", role: "PM", present: true },
            { name: "Müşteri Hizmetleri Müdürü", role: "Operasyon", present: true },
            { name: "Selin Kaya", role: "Dev Lead", present: false, note: "Sprint planlamasında" },
          ],
          agenda: ["İade talep hacmi", "Onay adımı", "Kargo firmaları", "Müşteri bilgilendirme"],
          notes:
            "Her iade talebi bir temsilci tarafından elle onaylanıyor; günde ~280 talep, 6 temsilci. Temsilciler zamanlarının yarısını 'iadem nerede?' çağrılarına harcıyor. Hasarlı ürün iadelerinde fotoğraf istenmiyor, bu yüzden tedarikçiye itiraz edilemiyor.",
          actionItems: [
            {
              item: "Onay kurallarının listesi çıkarılacak",
              owner: "Müşteri Hizmetleri",
              due: "Pazartesi",
              done: false,
            },
            {
              item: "İade nedenlerinin dağılımı",
              owner: "Mert Demir",
              due: "Pazartesi",
              done: true,
            },
          ],
        },
      },
    },
    {
      id: "eco-doc-bug",
      title: "İade durumu müşteri hesabında güncellenmiyor",
      artefact: {
        id: "eco-doc-bug",
        type: "bug",
        title: "İade durumu müşteri hesabında güncellenmiyor",
        metadata: {
          bugId: "RET-87",
          severity: "Major",
          status: "Açık",
          reporter: "Müşteri Hizmetleri",
          assignee: "Selin Kaya",
          date: "2 hafta önce",
          environment: "Production — web + mobil",
        },
        content: {
          stepsToReproduce: [
            "Sipariş için iade talebi oluştur",
            "Müşteri hizmetleri talebi onaylasın",
            "Hesabım > Siparişlerim sayfasını aç",
          ],
          expected: "İade durumu 'Onaylandı — kargo bekleniyor' görünmeli",
          actual: "Durum 'Talep alındı' olarak kalıyor; müşteri çağrı merkezini arıyor",
          additionalInfo:
            "Durum alanı iki ayrı tabloda tutuluyor ve senkron değil. Kalıcı çözüm iade modülü refactor'ına bağlı.",
        },
      },
    },
  ],
  levels: {
    stajyer: {
      dayStart: "09:00",
      deadline: "12:00",
      realMinutes: 20,
      events: [
        {
          id: "eco-s-slack-1",
          channel: "slack",
          npcId: "selin-dev",
          at: "09:50",
          subject: "#iade-projesi",
          body: "Hoş geldin! Bilgin olsun: iade onayı şu an tamamen manuel, her talebi bir temsilci tek tek onaylıyor. Süreç haritasını çıkarırken bu adımı atlama 🙂",
          priority: "low",
        },
        {
          id: "eco-s-alert-1",
          channel: "alert",
          at: "10:30",
          senderLabel: "Çağrı Merkezi Paneli",
          subject: "Uyarı: Bekleme süresi 35 dakikayı aştı",
          body: "Çağrı merkezinde ortalama bekleme süresi 35 dk'yı geçti. Çağrıların %41'i iade durumu sorgusu.",
          priority: "high",
          alertLevel: "warning",
        },
        {
          id: "eco-s-meet-1",
          channel: "meeting",
          npcId: "ahmet-pm",
          at: "10:50",
          subject: "Toplantı daveti: Müşteri hizmetleri gözlemi",
          body: "11:15'te müşteri hizmetleri ekibinin yanına geçip 20 dk iade çağrılarını dinleyelim mi? Gerçek akışı görmen iyi olur.",
          priority: "medium",
          meeting: {
            topic: "İade çağrılarını yerinde gözlem",
            time: "11:15",
            outcome:
              "Gözlem notu: 20 dakikada 9 çağrı dinlendi; 6'sı 'iadem nerede?', 2'si 'param ne zaman yatacak?', 1'i hasarlı ürün. Temsilci her talep için 3 ayrı ekranı açıyor.",
          },
        },
      ],
      questions: [
        {
          id: "eco-s-q2",
          unlockAfter: "er-s-email-3",
          question:
            "Mert'in verisine göre çözüm süresi 5,8 gün ve iade çağrıları tüm çağrıların %38'i. Bu iki veriden çıkan en güçlü hipotez hangisi?",
          options: [
            {
              id: "a",
              text: "Müşteriler iade durumunu göremediği için çağrı merkezini arıyor; şeffaflık eksikliği çağrı yükünü artırıyor",
              feedback:
                "Güçlü hipotez: veriye dayanıyor ve test edilebilir (durum bildirimi gelince çağrı oranı düşer mi?).",
              impact: { analitik: 2, paydas: 1, oncelik: 1, iletisim: 0 },
            },
            {
              id: "b",
              text: "Müşteriler çok fazla iade yapıyor, iade politikası sıkılaştırılmalı",
              feedback:
                "Veri iade sayısını değil süreç süresini işaret ediyor. Politika sıkılaştırmak NPS'i daha da düşürür.",
              impact: { analitik: -2, paydas: -1, oncelik: -1, iletisim: 0 },
            },
            {
              id: "c",
              text: "Çağrı merkezine daha fazla temsilci alınmalı",
              feedback:
                "Semptomu tedavi eder, kök nedeni değil. Maliyet artar, müşteri yine bekler.",
              impact: { analitik: -1, paydas: 0, oncelik: -1, iletisim: 0 },
            },
          ],
        },
        {
          id: "eco-s-q3",
          unlockAfter: "eco-s-meet-1",
          question:
            "Gözlemde temsilcinin her talep için 3 ekran açtığını gördün. Bunu analizinde nasıl kullanırsın?",
          options: [
            {
              id: "a",
              text: "As-Is süreç haritasına 'manuel onay — 3 sistem' darboğazı olarak eklerim ve süresini ölçerim",
              feedback:
                "Doğru. Gözlemi ölçülebilir bir darboğaza çevirmek To-Be tasarımında otomasyon gerekçesi olur.",
              impact: { analitik: 2, paydas: 0, oncelik: 1, iletisim: 1 },
            },
            {
              id: "b",
              text: "Temsilcilerin yavaş çalıştığını Ahmet'e raporlarım",
              feedback:
                "Sorun kişilerde değil süreçte. Bu yaklaşım operasyon ekibiyle ilişkiyi bozar.",
              impact: { analitik: -1, paydas: -2, oncelik: 0, iletisim: -1 },
            },
            {
              id: "c",
              text: "Hiçbir şey, bu bir teknik konu",
              feedback:
                "Kullanıcı (temsilci) deneyimi de gereksinimin parçası. Gözlem BA'nın en değerli verisidir.",
              impact: { analitik: -1, paydas: -1, oncelik: 0, iletisim: 0 },
            },
          ],
        },
        {
          id: "eco-s-q4",
          unlockAfter: "eco-s-alert-1",
          question: "Hangi iyileştirme ilk fazda en hızlı etkiyi yaratır?",
          options: [
            {
              id: "a",
              text: "Tamamen yeni bir iade portalı ve mobil uygulama",
              feedback: "Etkisi büyük ama süresi uzun; ilk faz için fazla geniş kapsam.",
              impact: { analitik: 0, paydas: 0, oncelik: -2, iletisim: 0 },
            },
            {
              id: "b",
              text: "İade durumunun SMS/e-posta ile otomatik bildirilmesi ve basit taleplerin otomatik onayı",
              feedback:
                "Doğru önceliklendirme: çağrı yükünün ana kaynağını hedefliyor ve görece hızlı uygulanabilir.",
              impact: { analitik: 1, paydas: 1, oncelik: 2, iletisim: 0 },
            },
            {
              id: "c",
              text: "Yeni kargo firmalarıyla anlaşma",
              feedback: "Faydalı olabilir ama verideki asıl darboğaz onay ve bilgilendirme.",
              impact: { analitik: 0, paydas: 0, oncelik: -1, iletisim: 0 },
            },
          ],
        },
      ],
    },
    mid: {
      dayStart: "08:45",
      deadline: "17:00",
      realMinutes: 40,
      events: [
        {
          id: "eco-m-slack-1",
          channel: "slack",
          npcId: "mert-data",
          at: "10:40",
          subject: "DM",
          body: "Ek veri: 'fikir değişikliği' iadelerinin %90'ı 14 gün içinde, tutarı 500 TL altında. Otomatik onay kuralı için iyi bir aday olabilir.",
          priority: "medium",
        },
        {
          id: "eco-m-meet-1",
          channel: "meeting",
          npcId: "selin-dev",
          at: "12:15",
          subject: "Toplantı daveti: Teknik fizibilite (20 dk)",
          body: "14:30'da 20 dakika otomatik onay ve kargo entegrasyonunu konuşalım mı? Hangi kuralların uygulanabilir olduğunu birlikte bakalım.",
          priority: "medium",
          meeting: {
            topic: "Otomatik onay — teknik fizibilite",
            time: "14:30",
            outcome:
              "Toplantı notu (Selin): Tutar + süre + iade nedeni bazlı kural motoru 2 sprintte yapılabilir. Aras/Yurtiçi entegrasyonu ayrı 3 sprint. İade durumu bildirimi için önce RET-87 bug'ının çözülmesi gerekiyor.",
          },
        },
        {
          id: "eco-m-alert-1",
          channel: "alert",
          at: "13:40",
          senderLabel: "Sosyal Medya İzleme",
          subject: "Uyarı: #ShopWaveİade etiketinde artış",
          body: "Son 3 saatte iade şikayeti içeren paylaşımlar %260 arttı. En çok geçen ifade: 'param hâlâ yatmadı'.",
          priority: "high",
          alertLevel: "warning",
        },
        {
          id: "eco-m-slack-2",
          channel: "slack",
          npcId: "ahmet-pm",
          at: "15:20",
          subject: "DM",
          body: "Self-servis mi hibrit mi? Kararını özetin başında görmek istiyorum. Gün sonu teslim, unutma.",
          priority: "high",
          requiresResponse: true,
        },
      ],
      sampleSolution: `1. As-Is Darboğaz Analizi
- Manuel onay: 5,8 günlük çözüm süresinin 2,3 günü (%40) onay adımında. Her talep 3 sistemde elle işleniyor.
- Görünmezlik: Durum müşteri hesabında güncellenmiyor (RET-87); çağrıların %38'i iade, bunların çoğu "iadem nerede?".
- Tek kargo firması: Sadece MNG; evden alım yok.

2. To-Be Süreç Adımları (hibrit model)
1) Müşteri iade nedenini seçerse, sistem kurala göre otomatik onay verir (≤14 gün, ≤500 TL, fikir değişikliği/yanlış ürün).
2) Kural dışı/hasarlı ürünlerde müşteri fotoğraf yükler, talep temsilciye düşer (SLA 24 saat).
3) Onayda sistem kargo kodunu ve evden alım seçeneğini sunar.
4) Her durum değişiminde sistem SMS + e-posta gönderir.
5) Depo kabulünde sistem geri ödemeyi tetikler ve tahmini yatış tarihini gösterir.

3. MVP Kapsamı
MUST: kural bazlı otomatik onay, durum bildirimleri (RET-87 çözümü dahil), fotoğraf yükleme.
Faz 2: Aras/Yurtiçi entegrasyonu, evden alım, 24 saat iade garantisi.

4. Teknik Kısıtlar
MNG takip API'si test ortamında stabil değil → MVP'de takip, kargo firmasının panelinden günlük batch ile güncellenir; API düzelince gerçek zamanlıya geçilir.

5. Başarı Metrikleri
Ortalama çözüm süresi 5,8 → 2 gün; iade kaynaklı çağrı oranı %38 → %20; iade müşterisi 90 gün tekrar alışveriş oranı %34 → %45.`,
    },
    senior: {
      dayStart: "08:15",
      deadline: "17:30",
      realMinutes: 75,
      events: [
        {
          id: "eco-sr-slack-1",
          channel: "slack",
          npcId: "selin-dev",
          at: "09:55",
          subject: "#iade-projesi",
          body: "Refactor'sız devam edersek her yeni kural için 3 ekibin koduna dokunacağız. Minimum: durum yönetimini tek servise toplamak (≈3 sprint). Bunu BRD'de görünür yaz lütfen.",
          priority: "high",
          requiresResponse: true,
        },
        {
          id: "eco-sr-alert-1",
          channel: "alert",
          at: "11:50",
          senderLabel: "Finans",
          subject: "Bilgi: İade geri ödemeleri banka mutabakatı",
          body: "Geri ödemeler bankaya günde tek seferde (17:00) iletiliyor. 24 saat içinde para iadesi taahhüdü bu takvimle her durumda karşılanamaz.",
          priority: "high",
          alertLevel: "critical",
        },
        {
          id: "eco-sr-meet-1",
          channel: "meeting",
          npcId: "ahmet-pm",
          at: "13:10",
          subject: "Toplantı daveti: Pazarlama ile kapsam görüşmesi",
          body: "Pazarlama 15:30'da 'iade garantisi' kampanyasını konuşmak istiyor. Senin kapsam çerçeven olmadan söz vermesinler. Gelir misin?",
          priority: "urgent",
          meeting: {
            topic: "İade garantisi kampanyası — kapsam",
            time: "15:30",
            outcome:
              "Toplantı notu: Pazarlama, garantinin 'iade onayından itibaren' sayılmasına açık. Kampanya tarihi esnek değil ama kapsamı (hangi ürünler) daraltılabilir.",
          },
        },
        {
          id: "eco-sr-slack-2",
          channel: "slack",
          npcId: "mert-data",
          at: "14:40",
          subject: "DM",
          body: "ROI için: iade müşterilerinde tekrar alışveriş %34'ten %45'e çıkarsa yıllık ~1,1M TL gelir geri kazanılıyor. NPS hedefiyle de uyumlu.",
          priority: "medium",
        },
      ],
      sampleSolution: `Yönetici Özeti: İade süreci yıllık ~2,4M TL gelir kaybı ve NPS düşüşünün ana kaynağı. Öneri: 2 fazlı yenileme — Faz 1 (Q2): otomatik onay + durum bildirimi + durum servisi refactor'ı; Faz 2: çoklu kargo, evden alım. "Anında İade" kampanyası onaydan itibaren 48 saat ve seçili kategorilerle sınırlandırılarak Q2'de güvenle başlatılabilir.

Paydaş Matrisi: CEO (NPS +8, kampanya), Pazarlama (garanti taahhüdü), Müşteri (48 saat, SMS, evden alım, mobil), Müşteri Hizmetleri (çağrı yükü), Dev (teknik borç, %11 coverage), Finans (günlük mutabakat).

As-Is: 5,8 gün; onay 2,3 gün (manuel, 3 sistem); durum görünmez (RET-87); tek kargo.

To-Be: kural bazlı otomatik onay → kargo kodu → durum bildirimleri → depo kabulünde otomatik geri ödeme tetiklemesi.

Fonksiyonel Gereksinimler (MoSCoW): MUST otomatik onay kuralları, SMS/e-posta bildirim, durum servisi, fotoğraf yükleme. SHOULD Aras/Yurtiçi, iade süresi sayacı. COULD evden alım. WON'T (Q2) 24 saat koşulsuz garanti.

Teknik Kısıtlar ve Teknik Borç: Durum yönetimi tek servise alınmadan otomasyon riskli (3 sprint, Faz 1'e dahil). Finans mutabakatı günlük → 24 saat taahhüdü yerine 48 saat.

Risk Kaydı: MNG API (batch fallback), kampanya tarihi (kategori daraltma), regresyon (refactor öncesi test kapsamı %50'ye), sosyal medya (proaktif bildirim).

Başarı Metrikleri (KPI): çözüm süresi ≤2 gün, iade çağrısı oranı ≤%20, tekrar alışveriş %45, NPS +8 (Q2 sonu).`,
    },
  },
};

export default ecommerce;

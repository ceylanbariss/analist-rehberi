import type { ScenarioExtras } from "./types";
import library from "./docs/fintech";

// TechCorp — Yatırım danışmanlığı raporlama modülü
const fintech: ScenarioExtras = {
  jsonId: "fintech-reporting",
  brand: [],
  library,
  roles: {
    "hakan-musteri": {
      role: "Müşteri, Yatırım Danışmanlığı Müdürü",
      context:
        "Bu senaryoda TechCorp yazılımını kullanan bir aracı kurumda yatırım danışmanlarının müdürüsün. 47 danışman sana bağlı.",
    },
  },
  documents: [
    {
      id: "fin-doc-jira",
      title: "Haftalık portföy raporunun otomatik üretilmesi",
      artefact: {
        id: "fin-doc-jira",
        type: "jira",
        title: "Haftalık portföy raporunun otomatik üretilmesi",
        metadata: {
          jiraId: "RPT-412",
          status: "To Do",
          priority: "High",
          reporter: "Ahmet Yılmaz",
          assignee: "İş Analisti",
          sprint: "Sprint 23",
          storyPoints: 0,
          labels: ["raporlama", "danışman", "mvp"],
          created: "Pazartesi 08:40",
          updated: "Pazartesi 08:40",
        },
        content: {
          description:
            "Yatırım danışmanları her Pazartesi 47 müşteri için portföy özetini Excel'de elle hazırlıyor (ortalama 3,5 saat). Son 3 ayda 12 raporlama hatası tespit edildi; 2'si müşteriye yansıdı. Gereksinimler henüz yazılmadı, story pointlenemiyor.",
          acceptanceCriteria: [
            "Gereksinim dokümanı onaylanmadan geliştirmeye alınmaz",
            "Veri kaynağı ve üretim sıklığı (gerçek zamanlı / gece batch) netleşmeli",
            "Export formatı paydaşlarla teyit edilmeli",
          ],
          comments: [
            {
              author: "Selin Kaya",
              role: "Dev Lead",
              date: "Pazartesi 08:55",
              text: "Portföy API'sinde dakikada 60 istek limiti var. 47 danışman aynı anda üretirse kuyruk lazım.",
            },
          ],
        },
      },
    },
    {
      id: "fin-doc-incident",
      title: "Müşteriye yanlış getiri oranı içeren rapor gönderildi",
      artefact: {
        id: "fin-doc-incident",
        type: "incident",
        title: "Müşteriye yanlış getiri oranı içeren rapor gönderildi",
        metadata: {
          incidentId: "INC-2291",
          severity: "P2 — Yüksek",
          status: "Kapandı",
          reportedBy: "Hakan Yıldırım",
          affectedUsers: "1 kurumsal müşteri",
          startTime: "3 hafta önce, Pazartesi 10:12",
          resolvedTime: "Pazartesi 15:40",
          duration: "5 sa 28 dk",
        },
        content: {
          summary:
            "Excel şablonunda kopyalanan formül bir önceki haftanın kur değerini kullandı. Müşteriye %4,2 yerine %6,8 getiri raporlandı.",
          timeline: [
            { time: "10:12", event: "Müşteri temsilcisi tutarsızlığı fark etti" },
            { time: "11:30", event: "Danışman raporu elle düzeltti" },
            { time: "15:40", event: "Düzeltilmiş rapor ve özür maili gönderildi" },
          ],
          impact: "Kurumsal müşteride güven kaybı, şikayet CFO'ya kadar çıktı.",
          rootCause: "Manuel Excel süreci, sürüm kontrolü ve otomatik doğrulama yok.",
          preventionMeasures: [
            "Rapor verisinin tek kaynaktan (portföy API) otomatik çekilmesi",
            "Rapor üretiminde kur ve tarih doğrulama kuralı",
          ],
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
          id: "fin-s-slack-1",
          channel: "slack",
          npcId: "mert-data",
          at: "09:40",
          subject: "#proje-raporlama",
          body: "Selam! Excel dosyalarına baktım, Pazartesi sabahları 08:00–11:00 arası sistem kullanımı neredeyse 3,5 katına çıkıyor. Lazım olursa veri bende 👍",
          priority: "low",
        },
        {
          id: "fin-s-meet-1",
          channel: "meeting",
          npcId: "ahmet-pm",
          at: "10:20",
          subject: "Toplantı daveti: 15 dk durum kontrolü",
          body: "Öğleden önce nerede olduğumuzu konuşalım. 11:00'de 15 dakikalık kısa bir kontrol yapalım mı?",
          priority: "medium",
          meeting: {
            topic: "Raporlama — durum kontrolü",
            time: "11:00",
            outcome:
              "Toplantı notu: Hakan Bey'le keşif görüşmesi Çarşamba'ya planlandı. Mobil talep 2. faza not edildi. Öğleden önce kısa bir karar özeti bekliyorum.",
          },
        },
        {
          id: "fin-s-alert-1",
          channel: "alert",
          at: "10:45",
          senderLabel: "Raporlama Sistemi",
          subject: "Uyarı: Portföy API yanıt süresi yükseldi",
          body: "Portföy API ortalama yanıt süresi 2,4 sn'ye çıktı (normal: 0,3 sn). Pazartesi yoğunluğu nedeniyle kuyruk oluşuyor.",
          priority: "high",
          alertLevel: "warning",
        },
      ],
      questions: [
        {
          id: "fin-s-q2",
          unlockAfter: "fe-s-email-2",
          question:
            "Selin üç teknik soru sordu (veri kaynağı, rapor sıklığı, export formatı). Bu soruların cevabını en doğru kimden alırsın?",
          options: [
            {
              id: "a",
              text: "Hepsini Selin'e geri sorarım, teknik ekip zaten biliyordur",
              feedback:
                "Rapor sıklığı ve format iş ihtiyacıdır; cevabı kullanıcılar verir. Soruyu geri göndermek döngü yaratır.",
              impact: { analitik: -1, paydas: -1, oncelik: 0, iletisim: 0 },
            },
            {
              id: "b",
              text: "Veri kaynağını Selin/Mert'ten, sıklık ve formatı Hakan Bey ve danışmanlardan öğrenirim",
              feedback:
                "Doğru ayrım. Teknik gerçekleri teknik ekipten, iş ihtiyacını kullanıcıdan almak BA'nın temel işi.",
              impact: { analitik: 2, paydas: 2, oncelik: 1, iletisim: 1 },
            },
            {
              id: "c",
              text: "En yaygın olanı varsayarım: günlük, PDF, veritabanından",
              feedback:
                "Varsayım belgelenmezse en pahalı hatalar buradan çıkar. Hakan Bey sadece haftalık rapor istiyor olabilir.",
              impact: { analitik: -2, paydas: 0, oncelik: -1, iletisim: 0 },
            },
          ],
        },
        {
          id: "fin-s-q3",
          unlockAfter: "fin-s-alert-1",
          question:
            "API yanıt süresi uyarısı düştü. Bu bilgi gereksinim çalışmana nasıl yansımalı?",
          options: [
            {
              id: "a",
              text: "Benim işim değil, altyapı ekibi çözer",
              feedback:
                "Performans kısıtı tasarımı doğrudan etkiler (ör. gece batch üretim). Fonksiyonel olmayan gereksinim olarak not edilmeli.",
              impact: { analitik: -2, paydas: 0, oncelik: -1, iletisim: 0 },
            },
            {
              id: "b",
              text: "Fonksiyonel olmayan gereksinim ve risk olarak not ederim, Selin'le gece üretim seçeneğini konuşurum",
              feedback:
                "Çok iyi. Kısıtları erken yakalayıp çözüm seçeneğine bağlamak gereksinimin kalitesini artırır.",
              impact: { analitik: 2, paydas: 1, oncelik: 1, iletisim: 0 },
            },
            {
              id: "c",
              text: "Hemen Ahmet'e projenin riskli olduğunu söyleyip durdurmayı öneririm",
              feedback:
                "Tek bir uyarıyla proje durdurulmaz. Önce etkiyi ve seçenekleri anla, sonra orantılı şekilde raporla.",
              impact: { analitik: 0, paydas: -1, oncelik: -2, iletisim: -1 },
            },
          ],
        },
        {
          id: "fin-s-q4",
          unlockAfter: "fin-s-meet-1",
          question: "Öğleden önce Ahmet'e göndereceğin kısa özette en başa ne koymalısın?",
          options: [
            {
              id: "a",
              text: "Problem, etkisi (3,5 saat/hafta, 12 hata) ve önerilen ilk adım",
              feedback:
                "Yöneticiye özet; problem + etki + karar/aksiyon sırasıyla yazılır. Mert'in verisini kullanman güçlü.",
              impact: { analitik: 1, paydas: 1, oncelik: 1, iletisim: 2 },
            },
            {
              id: "b",
              text: "Toplantıda konuşulan her şeyin ayrıntılı dökümü",
              feedback:
                "Ahmet net ve kısa ister. Ayrıntılı döküm ekte olabilir ama özetin başı karar ve etki olmalı.",
              impact: { analitik: 0, paydas: 0, oncelik: -1, iletisim: -1 },
            },
            {
              id: "c",
              text: "Teknik mimari önerisi (gece batch + kuyruk)",
              feedback:
                "Mimari karar Selin'in alanı; BA olarak seçenekleri belirtirsin ama özetin odağı iş problemi olmalı.",
              impact: { analitik: 0, paydas: -1, oncelik: 0, iletisim: 0 },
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
          id: "fin-m-slack-1",
          channel: "slack",
          npcId: "selin-dev",
          at: "10:10",
          subject: "#raporlama-dev",
          body: "Gerçek zamanlı mı batch mi sorusunu Hakan Bey'e sordun mu? Cevaba göre 2 sprint fark var, planlamada lazım olacak.",
          priority: "medium",
          requiresResponse: true,
        },
        {
          id: "fin-m-meet-1",
          channel: "meeting",
          npcId: "hakan-musteri",
          at: "11:45",
          subject: "Toplantı daveti: Keşif görüşmesi (30 dk)",
          body: "Sorularınız için bugün 14:00'te 30 dakika ayırabilirim. Sunum değil, soru-cevap olsun lütfen.",
          priority: "high",
          meeting: {
            topic: "Raporlama keşif görüşmesi",
            time: "14:00",
            outcome:
              "Görüşme notu (Hakan Bey): Haftalık otomatik PDF yeterli, gerçek zamanlı şart değil. Danışman bazlı filtre ve geçen haftayla karşılaştırma kolonu kritik. Excel export 'olsa iyi olur'.",
          },
        },
        {
          id: "fin-m-alert-1",
          channel: "alert",
          at: "13:20",
          senderLabel: "Veri Kalitesi İzleme",
          subject: "Uyarı: 3 müşteride eksik kur verisi",
          body: "Son batch'te 3 müşteri portföyünde USD/TRY kur alanı boş geldi. Rapor üretimi bu müşteriler için hatalı olabilir.",
          priority: "high",
          alertLevel: "warning",
        },
        {
          id: "fin-m-slack-2",
          channel: "slack",
          npcId: "ahmet-pm",
          at: "15:30",
          subject: "DM",
          body: "Gün sonunda gereksinim özetini bekliyorum, CFO yarın sabah soracak. Kapsamı MVP'de tut lütfen.",
          priority: "high",
        },
      ],
      sampleSolution: `1. Problem Tanımı
47 yatırım danışmanı her Pazartesi portföy özetlerini Excel'de elle hazırlıyor (≈3,5 saat/danışman → haftada ~165 saat). Son 3 ayda 12 raporlama hatası oluştu, 2'si müşteriye yansıdı (INC-2291). Konu CFO seviyesinde.

2. Paydaş İhtiyaçları
- Danışmanlar (Hakan Bey): Pazartesi 09:00'da hazır, PDF, danışman bazlı filtre, geçen hafta karşılaştırması.
- PM (Ahmet): MVP bütçesini aşmayan kapsam, hızlı teslim.
- Geliştirme (Selin): Netleşmiş veri kaynağı ve üretim sıklığı; API limitine uygun mimari.
- Veri (Mert): Kur verisindeki eksiklerin raporda görünür olması.

3. Fonksiyonel Gereksinimler
FR-1 Sistem her Pazartesi 06:00'da tüm aktif müşteriler için portföy raporunu otomatik üretmelidir.
FR-2 Danışman yalnızca kendi müşterilerinin raporlarını görebilmeli ve PDF indirebilmelidir.
FR-3 Rapor, bir önceki haftaya göre getiri değişimini göstermelidir.
FR-4 Eksik/şüpheli veri (ör. kur) olan raporlar "kontrol gerekli" olarak işaretlenmelidir.
NFR-1 Üretim gece batch ile yapılmalı, API limitini (60 istek/dk) aşmamalıdır.

4. Kapsam Dışı (MVP)
Mobil görüntüleme, KPI dashboard eklentisi, gerçek zamanlı üretim, Excel export (Faz 2 adayı).

5. Başarı Ölçütü
Rapor hazırlama süresi 3,5 saatten <15 dk'ya; müşteriye yansıyan hata sayısı 0.`,
    },
    senior: {
      dayStart: "08:15",
      deadline: "17:30",
      realMinutes: 75,
      events: [
        {
          id: "fin-sr-slack-1",
          channel: "slack",
          npcId: "selin-dev",
          at: "09:40",
          subject: "#raporlama-dev",
          body: "Not: veri ambarı göçü 3 hafta sonra. Yeni modülü eski şemaya bağlarsak iki kez iş yapmış oluruz. BRD'de bağımlılık olarak geçmeli bence.",
          priority: "high",
          requiresResponse: true,
        },
        {
          id: "fin-sr-meet-1",
          channel: "meeting",
          npcId: "ahmet-pm",
          at: "11:40",
          subject: "Toplantı daveti: CFO ön görüşmesi",
          body: "CFO 15:00'te 20 dakika kapsam konuşmak istiyor. KPI dashboard talebini orada netleştirelim. Katılabilir misin?",
          priority: "urgent",
          meeting: {
            topic: "CFO kapsam ön görüşmesi",
            time: "15:00",
            outcome:
              "Toplantı notu: CFO, KPI dashboard'un yönetim raporlaması için önemli olduğunu ama danışman raporlamasını geciktirmemesi gerektiğini söyledi. Ayrı faz olarak bütçelenmesine açık.",
          },
        },
        {
          id: "fin-sr-alert-1",
          channel: "alert",
          at: "13:05",
          senderLabel: "Uyum (Compliance)",
          subject: "Hatırlatma: SPK raporlama saklama süresi",
          body: "Müşteriye iletilen tüm yatırım raporlarının 5 yıl boyunca değiştirilemez biçimde saklanması gerekir. Yeni sistemler bu kurala uymalıdır.",
          priority: "high",
          alertLevel: "critical",
        },
        {
          id: "fin-sr-slack-2",
          channel: "slack",
          npcId: "mert-data",
          at: "14:20",
          subject: "DM",
          body: "Business case için hesap: 47 danışman × 3,5 saat × 50 hafta ≈ 8.200 saat/yıl. Saatlik maliyetle çarparsan ROI tablosu kolay çıkar.",
          priority: "medium",
        },
      ],
      sampleSolution: `Yönetici Özeti: Danışman raporlaması yılda ≈8.200 saat manuel iş ve müşteriye yansıyan hatalar üretiyor. MVP: haftalık otomatik PDF portföy raporu (Q1). KPI dashboard ayrı faz olarak bütçelenir.

Paydaş Analizi: Danışmanlar (yüksek etki/yüksek ilgi — doğruluk ve zaman), CFO (yüksek etki — maliyet, KPI görünürlüğü), PM (teslim), Dev Lead (API limiti, DWH göçü), Uyum (5 yıl saklama). Çatışma: CFO'nun KPI talebi ↔ danışman MVP'si → fazlara ayrılarak çözülür.

As-Is: Excel tabanlı, sürümsüz, kopyala-yapıştır formül; 3 ayda 12 hata.

Fonksiyonel Gereksinimler (MoSCoW):
MUST — haftalık otomatik üretim, danışman bazlı yetki, PDF, veri doğrulama işareti, değiştirilemez arşiv.
SHOULD — haftalık karşılaştırma, Excel export.
COULD — e-posta ile otomatik gönderim.
WON'T (bu faz) — mobil, KPI dashboard.

Kapsam Dışı: mobil görüntüleme, gerçek zamanlı üretim, KPI dashboard (Faz 2).

Risk Analizi: API limiti (gece batch + kuyruk), DWH göçü (yeni şemaya bağlan, 3 hafta bağımlılık), eksik kur verisi (doğrulama kuralı), uyum (WORM arşiv).

Kullanıcı Hikayeleri: "Bir yatırım danışmanı olarak Pazartesi 09:00'da müşterilerimin raporlarını hazır görmek istiyorum ki sabahı müşteri görüşmelerine ayırabileyim." Kabul: 06:00 batch tamamlanır, hatalı veri işaretlenir.`,
    },
  },
};

export default fintech;

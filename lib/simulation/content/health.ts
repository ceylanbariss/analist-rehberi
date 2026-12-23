import type { ScenarioExtras } from "./types";
import library from "./docs/health";

// MedTrack — Hastane randevu sistemi entegrasyonu
const health: ScenarioExtras = {
  jsonId: "health-appointment",
  brand: [
    ["MedConnect Sağlık Teknolojileri", "MedTrack Sağlık Teknolojileri"],
    ["MedConnect", "MedTrack"],
  ],
  library,
  roles: {
    "hakan-musteri": {
      role: "Hastane IT Koordinatörü",
      context:
        "Bu senaryoda MedTrack'in yeni müşterisi olan hastane zincirinin IT koordinatörüsün. Hastane yönetimine sen hesap veriyorsun.",
    },
  },
  documents: [
    {
      id: "med-doc-req",
      title: "Sözleşme eki: Randevu entegrasyonu kapsamı",
      artefact: {
        id: "med-doc-req",
        type: "requirement",
        title: "Sözleşme eki: Randevu entegrasyonu kapsamı",
        metadata: {
          reqId: "SOW-EK-2",
          author: "Satış Ekibi",
          date: "Sözleşme tarihi",
          status: "İmzalandı",
        },
        content: {
          description:
            "MedTrack randevu modülü, hastanenin HIS sistemiyle çift yönlü entegre edilecektir. Hastalar online kanaldan randevu alabilecek; randevular HIS'te çakışmasız görünecektir. Canlıya geçiş: sözleşmeden itibaren 3 ay.",
          acceptanceCriteria: [
            "Online alınan randevu en geç 1 dakika içinde HIS'te görünür",
            "Çakışan randevu oluşturulamaz",
            "Hasta verisi KVKK'ya uygun işlenir",
          ],
          dependencies: ["Hastane IT ekibinin test ortamı sağlaması", "HIS erişim yetkileri"],
        },
      },
    },
    {
      id: "med-doc-uat",
      title: "Pilot hastane — önceki entegrasyon denemesi",
      artefact: {
        id: "med-doc-uat",
        type: "uat",
        title: "Pilot hastane — önceki entegrasyon denemesi",
        metadata: {
          testId: "PILOT-01",
          version: "v0.3 (eski deneme)",
          tester: "Hastane IT",
          date: "Geçen yıl",
          environment: "Hastane test ortamı",
          status: "Başarısız",
        },
        content: {
          testCases: [
            {
              id: "TC-1",
              description: "Online randevu HIS'e aktarılır",
              expected: "1 dk içinde görünür",
              actual: "Gece senkronunda (ertesi gün) görünüyor",
              status: "Fail",
            },
            {
              id: "TC-2",
              description: "Aynı slota ikinci randevu engellenir",
              expected: "Hata mesajı",
              actual: "İki randevu da oluşuyor",
              status: "Fail",
            },
            {
              id: "TC-3",
              description: "Randevu iptali HIS'e yansır",
              expected: "Slot boşa çıkar",
              actual: "Slot boşa çıkıyor",
              status: "Pass",
            },
          ],
          overallVerdict: "Rejected",
          comments:
            "Deneme, gece batch senkronizasyonu yüzünden çakışmaları önleyemedi. Gerçek zamanlı veya en az 1 dakikalık senkron şart.",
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
          id: "med-s-slack-1",
          channel: "slack",
          npcId: "mert-data",
          at: "09:55",
          subject: "#hastane-entegrasyon",
          body: "Selam! Hastanenin verisine baktım: randevuların %71'i hâlâ telefonla alınıyor, çakışma kaynaklı iptal günde ~70. İşine yarar diye yazdım.",
          priority: "low",
        },
        {
          id: "med-s-meet-1",
          channel: "meeting",
          npcId: "hakan-musteri",
          at: "10:40",
          subject: "Toplantı daveti: Kısa tanışma (15 dk)",
          body: "Ahmet Bey sizinle görüşmemi istedi. 11:20'de 15 dakika uygun musunuz? IT ekibimizden biri de katılabilir.",
          priority: "medium",
          meeting: {
            topic: "Hastane IT ile tanışma",
            time: "11:20",
            outcome:
              "Görüşme notu (Hakan Bey): HIS sistemimiz Medimind v4.2. Randevular telefon ve gişede doğrudan HIS'e giriliyor. Online kanal ayrı bir sistemde, gece aktarılıyor; çakışmalar buradan çıkıyor.",
          },
        },
        {
          id: "med-s-alert-1",
          channel: "alert",
          at: "11:05",
          senderLabel: "Hukuk",
          subject: "Bilgi: Sağlık verisi özel nitelikli kişisel veridir",
          body: "Entegrasyonda aktarılacak hasta bilgileri KVKK kapsamında özel nitelikli veridir. Gereksinimlerde veri minimizasyonu ve açık rıza ele alınmalıdır.",
          priority: "high",
          alertLevel: "critical",
        },
      ],
      questions: [
        {
          id: "med-s-q2",
          unlockAfter: "med-s-slack-1",
          question:
            "Mert'in verisine göre çakışma kaynaklı iptal günde ~70. Bu bilgiyi analizinde en iyi nasıl kullanırsın?",
          options: [
            {
              id: "a",
              text: "Projenin iş gerekçesi olarak: çakışmayı sıfırlamak günde ~70 kayıp randevuyu kurtarır",
              feedback:
                "Doğru. Sayısal etki, hem müşteri hem iç yönetim için projenin neden önemli olduğunu gösterir.",
              impact: { analitik: 2, paydas: 1, oncelik: 1, iletisim: 1 },
            },
            {
              id: "b",
              text: "Bu bir hastane sorunu, bizi ilgilendirmez",
              feedback:
                "Çakışma tam da entegrasyonun çözmesi gereken problem; başarı ölçütü olmalı.",
              impact: { analitik: -2, paydas: -1, oncelik: -1, iletisim: 0 },
            },
            {
              id: "c",
              text: "Telefon kanalını kapatmayı öneririm",
              feedback:
                "Hastaların %71'i telefon kullanıyor; kanalı kapatmak kabul görmez. Amaç kanalları aynı takvimde birleştirmek.",
              impact: { analitik: -1, paydas: -2, oncelik: -1, iletisim: 0 },
            },
          ],
        },
        {
          id: "med-s-q3",
          unlockAfter: "med-s-alert-1",
          question: "Hukuk ekibinin KVKK uyarısından sonra gereksinim listene ne eklemelisin?",
          options: [
            {
              id: "a",
              text: "Hiçbir şey, güvenliği teknik ekip halleder",
              feedback:
                "Uyum gereksinimi iş gereksinimidir; BA yazmazsa test edilmez ve denetimde sorun çıkar.",
              impact: { analitik: -2, paydas: -1, oncelik: -1, iletisim: 0 },
            },
            {
              id: "b",
              text: "Sadece randevu için gereken alanların aktarılması, şifreli iletim ve erişim kaydı (audit log)",
              feedback:
                "Çok iyi: veri minimizasyonu, şifreleme ve izlenebilirlik KVKK'nın temel beklentileri.",
              impact: { analitik: 2, paydas: 1, oncelik: 1, iletisim: 0 },
            },
            {
              id: "c",
              text: "Tüm hasta geçmişini aktaralım, ileride lazım olur",
              feedback:
                "Veri minimizasyonuna aykırı; özel nitelikli veride gereğinden fazlası risk demek.",
              impact: { analitik: -1, paydas: -1, oncelik: -2, iletisim: 0 },
            },
          ],
        },
        {
          id: "med-s-q4",
          unlockAfter: "med-s-meet-1",
          question:
            "Hakan Bey çakışmaların gece aktarımından çıktığını söyledi. Bunu gereksinim olarak nasıl yazarsın?",
          options: [
            {
              id: "a",
              text: '"Sistem hızlı olmalı"',
              feedback: "Ölçülemez bir ifade; test edilemez.",
              impact: { analitik: -1, paydas: 0, oncelik: 0, iletisim: -1 },
            },
            {
              id: "b",
              text: '"Online alınan randevu en geç 1 dakika içinde HIS\'te görünmeli ve aynı slota ikinci randevu engellenmeli"',
              feedback:
                "Ölçülebilir ve test edilebilir. Sözleşme eki ve eski UAT sonuçlarıyla da uyumlu.",
              impact: { analitik: 2, paydas: 0, oncelik: 1, iletisim: 2 },
            },
            {
              id: "c",
              text: '"Gece senkronu 2 saatte bir yapılsın"',
              feedback: "Çakışmayı azaltır ama önlemez; çözüm yerine yarım önlem.",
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
          id: "med-m-slack-1",
          channel: "slack",
          npcId: "selin-dev",
          at: "10:20",
          subject: "#hastane-entegrasyon",
          body: "FHIR adaptörü için hastanenin IT ekibinden test ortamı lazım. Çarşamba toplantısında bunu kim, ne zaman sağlayacak netleşsin lütfen.",
          priority: "medium",
          requiresResponse: true,
        },
        {
          id: "med-m-alert-1",
          channel: "alert",
          at: "12:30",
          senderLabel: "Hukuk",
          subject: "Uyarı: Veri işleme sözleşmesi eksik",
          body: "Hastane ile veri işleyen sözleşmesi (DPA) henüz imzalanmadı. Hasta verisiyle test yapılamaz; test için anonim veri gerekir.",
          priority: "high",
          alertLevel: "critical",
        },
        {
          id: "med-m-meet-1",
          channel: "meeting",
          npcId: "ahmet-pm",
          at: "13:30",
          subject: "Toplantı daveti: Kickoff hazırlık",
          body: "15:00'te 20 dakika Çarşamba kickoff'unun gündemine bakalım. Hakan Bey'in upgrade sorusuna ne cevap vereceğimizi netleştirmemiz lazım.",
          priority: "high",
          meeting: {
            topic: "Kickoff hazırlık",
            time: "15:00",
            outcome:
              "Toplantı notu (Ahmet): Upgrade kararını hastaneye 'iki seçenek + önerimiz' olarak götüreceğiz. Telemedicine için sözleşmeye bakıldı: kapsamda değil.",
          },
        },
      ],
      sampleSolution: `1. Entegrasyon Amacı ve İş Gerekçesi
Hastanede günde 847 randevunun ~70'i (%8,3) çakışma nedeniyle iptal ediliyor. Online kanal ayrı sistemde ve gece aktarılıyor (önceki pilot UAT'ı başarısız). Amaç: tüm kanalların tek takvimde, 1 dk içinde senkron çalışması.

2. Teknik Seçenekler
A — REST API: Medimind upgrade gerekli (~6 hafta + hastane bütçe onayı ~4 hafta). Uzun vadede sürdürülebilir, ama 3 aylık takvimi tehdit eder.
B — HL7 FHIR adaptörü: upgrade gerektirmez, sektör standardı, ~5 hafta. Adaptör bakımı bize kalır.

3. Öneri
Seçenek B ile 3 ayda canlı; upgrade, hastanenin kendi takviminde Faz 2 olarak planlanır ve FHIR adaptörü REST'e geçişte korunur.

4. Müşteriden Karar Bekleyen Noktalar
- Test ortamı ve anonim test verisinin sağlanma tarihi
- DPA imzası (hasta verisiyle test için ön koşul)
- Upgrade'in Faz 2'ye alınmasının onayı

5. Kapsam ve Riskler
Telemedicine sözleşme kapsamında değil → değişiklik talebi olarak ayrı değerlendirilir. Riskler: test ortamı gecikmesi, DPA gecikmesi, FHIR uyumsuz alanlar.

Başarı ölçütü: çakışma iptali %8,3 → %1 altı; online kanal payı %29 → %45.`,
    },
    senior: {
      dayStart: "08:00",
      deadline: "17:30",
      realMinutes: 75,
      events: [
        {
          id: "med-sr-slack-1",
          channel: "slack",
          npcId: "selin-dev",
          at: "09:30",
          subject: "#hastane-entegrasyon",
          body: "Multi-tenant mimariyi şimdi kurarsak +4 hafta. Ama veri modelini tenant-aware tasarlarsak (tenant_id alanı) ileride geçiş 1 hafta sürer. Ara yol bu bence.",
          priority: "high",
          requiresResponse: true,
        },
        {
          id: "med-sr-alert-1",
          channel: "alert",
          at: "11:45",
          senderLabel: "Bilgi Güvenliği",
          subject: "Kritik: Sızma testi zorunluluğu",
          body: "Sağlık verisi işleyen yeni entegrasyonlar canlıya alınmadan önce bağımsız sızma testinden geçmelidir (planlama: 2 hafta, test: 1 hafta).",
          priority: "urgent",
          alertLevel: "critical",
        },
        {
          id: "med-sr-meet-1",
          channel: "meeting",
          npcId: "ahmet-pm",
          at: "13:00",
          subject: "Toplantı daveti: Satış ekibiyle mimari görüşme",
          body: "Satış 15:00'te multi-tenant talebini konuşmak istiyor. 3 yeni hastane potansiyeli büyük, ama takvimi de korumalıyız. Kararını getir.",
          priority: "urgent",
          meeting: {
            topic: "Multi-tenant — satış ekibi",
            time: "15:00",
            outcome:
              "Toplantı notu: Satış, yeni hastanelerin en erken 6 ay sonra devreye gireceğini teyit etti. Tenant-aware veri modeli yaklaşımı kabul gördü.",
          },
        },
        {
          id: "med-sr-slack-2",
          channel: "slack",
          npcId: "mert-data",
          at: "14:10",
          subject: "DM",
          body: "KPI önerim: çakışma %8,3 → <%1, online benimseme %29 → %45, boş slot %22 → %12, CSAT 6,4 → 8. Hepsinin baseline'ı elimde.",
          priority: "medium",
        },
      ],
      sampleSolution: `Yönetici Özeti: Entegrasyon, günde ~70 çakışma iptalini ortadan kaldırarak hastane verimliliğini artırır. Öneri: HL7 FHIR adaptörüyle 3 ayda tek hastane canlı; veri modeli tenant-aware tasarlanır; HIS upgrade ve multi-tenant Faz 2. Sızma testi takvime eklendiğinde 3 ay sınırda: 1. hafta içinde test ortamı ve DPA sağlanmazsa canlı tarih 2 hafta kayar — bu bugün hastaneye yazılı bildirilmeli.

Paydaş Analizi ve Çatışma Haritası: Hastane yönetimi (3 ay, sözleşme), Hakan Bey/IT (upgrade bütçesi), Satış (multi-tenant), Dev (teknik borç, güvenlik), Hukuk (KVKK, DPA), CEO (referans proje). Çatışma: satış ↔ takvim → tenant-aware veri modeli ile çözülür.

Entegrasyon Stratejisi: FHIR (5 hafta, upgrade yok) vs REST (6+4 hafta). FHIR seçilir; REST geçişine uyumlu soyutlama katmanı.

Fonksiyonel Gereksinimler (MoSCoW): MUST 1 dk senkron, çakışma engeli, iptal yansıması, audit log. SHOULD SMS hatırlatma. COULD bekleme listesi. WON'T telemedicine, multi-tenant (Faz 2).

Uyumluluk Gereksinimleri (KVKK): veri minimizasyonu, TLS 1.3, açık rıza, audit log, DPA imzası canlı öncesi zorunlu, anonim test verisi.

Zaman Çizelgesi ve Risk Analizi: H1-2 analiz+DPA, H3-7 FHIR geliştirme, H8-9 UAT, H10-12 sızma testi + düzeltme + canlı. Riskler: test ortamı gecikmesi, sızma testi bulguları, HIS alan uyumsuzluğu.

Başarı Metrikleri (KPI): çakışma <%1, online %45, boş slot %12, CSAT 8/10 — canlıdan 3 ay sonra ölçülür.`,
    },
  },
};

export default health;

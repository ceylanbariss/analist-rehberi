import { list, note, table, text } from "../richdoc";
import type { ScenarioPack } from "./packs";

const i = (analitik: number, paydas: number, oncelik: number, iletisim: number) => ({
  analitik,
  paydas,
  oncelik,
  iletisim,
});

const pack: ScenarioPack = {
  slug: "egitim-tech-degisim-yonetimi",
  documents: [
    {
      id: "edu-pilot",
      kind: "rapor",
      title: "Pilot Süreç Raporu",
      owner: "Mert Aksoy",
      updated: "Bu sabah",
      withSubject: "Pilot Süreç Raporu",
      blocks: [
        text("Pilot 640 eğitmenden 120'siyle yapılıyor. Memnuniyet anketini 104 kişi doldurdu."),
        {
          type: "bars",
          caption: "Memnuniyet, 5 üzerinden",
          data: [
            ["Ses ve görüntü", 4.1],
            ["Ders planlama", 3.0],
            ["Arayüz", 2.6],
            ["Destek", 2.4],
          ],
        },
        table(
          ["Yeni sistemi istememe nedeni", "Eğitmen"],
          [
            ["Arayüz karmaşık", "38"],
            ["Derse hazırlanmak daha uzun sürüyor", "27"],
            ["Yapay zekâ işimi alır diye endişeliyim", "17"],
            ["Eski materyallerim aktarılmıyor", "14"],
            ["Diğer", "8"],
            ["Toplam", "104"],
          ],
          { total: true }
        ),
        note('Mert Aksoy\'un notu: "Ses ve görüntü 4,1. Teknoloji çalışıyor, sorun alışkanlık."'),
      ],
    },
    {
      id: "edu-ders-acma",
      kind: "surec",
      title: "Ders açmak: eski sistem ve yeni sistem",
      owner: "Bahar Yılmaz",
      updated: "Geçen hafta",
      blocks: [
        table(
          ["", "Eski sistem", "Yeni sistem"],
          [
            ["Adım sayısı", "5", "11"],
            ["Ortalama süre", "4 dakika", "13 dakika"],
            ["Materyal ekleme", "Sürükle bırak", "Dosyayı yeniden yükle ve etiketle"],
            ["Tekrarlanan ders", "Tek tıkla kopyala", "Her seferinde baştan"],
          ]
        ),
        {
          type: "flow",
          caption: "Yeni sistemde bir dersi açmak, 13 dakika",
          steps: [
            {
              title: "Giriş yapar",
              who: "Eğitmen",
              time: "1 dk",
              problem: "120 pilot eğitmenden 31'i giriş sorunu yaşadı",
            },
            { title: "Ders bilgilerini girer", who: "Eğitmen", time: "3 dk" },
            {
              title: "Materyali yeniden yükler ve etiketler",
              who: "Eğitmen",
              time: "6 dk",
              problem: "Eski materyal aktarılmıyor",
            },
            { title: "Yapay zekâ özetini onaylar", who: "Eğitmen", time: "2 dk" },
            { title: "Dersi yayınlar", who: "Eğitmen", time: "1 dk" },
          ],
        },
        note("Haftada 12 ders veren bir eğitmen için fark haftada yaklaşık 1 saat 48 dakika."),
      ],
    },
    {
      id: "edu-iletisim",
      kind: "veri",
      title: "Geçişle ilgili kim, kime, ne zaman yazdı?",
      owner: "Bahar Yılmaz",
      updated: "Bu hafta",
      blocks: [
        table(
          ["Hafta", "Gönderen", "Kime", "Konu"],
          [
            ["1", "Ürün", "Tüm eğitmenler", "Yeni sistem geliyor"],
            ["3", "Ürün", "Pilot eğitmenler", "Eğitim daveti"],
            ["4", "Teknik ekip", "Ürün", "Giriş sistemi değişti"],
            ["6", "Ürün", "Tüm eğitmenler", "Geçiş tarihi kesinleşti"],
          ]
        ),
        list(
          "Destek ekibine hiç bilgi gitmemiş. Yeni sistemi eğitmenlerden öğrenmişler.",
          "Giriş değişikliği eğitmenlere duyurulmamış.",
          "Eğitmenlerin soru sorabileceği bir kanal hiçbir mesajda yok."
        ),
      ],
    },
    {
      id: "edu-katilim",
      kind: "veri",
      title: "Yeni sistem eğitimlerine katılım",
      owner: "Bahar Yılmaz",
      updated: "Dün",
      blocks: [
        table(
          ["Eğitmen grubu", "Davet edilen", "Katılan", "Oran"],
          [
            ["Tam zamanlı", "180", "121", "%67"],
            ["Yarı zamanlı", "310", "98", "%32"],
            ["Misafir eğitmen", "150", "43", "%29"],
            ["Toplam", "640", "262", "%41"],
          ],
          { total: true }
        ),
        text(
          "Hedef %80 idi. Eğitimlerin tamamı hafta içi 10:00 ile 12:00 arasında yapıldı. Yarı zamanlı eğitmenlerin çoğu o saatlerde başka bir işte."
        ),
      ],
    },
    {
      id: "edu-destek",
      kind: "veri",
      title: "Destek taleplerinin konusu",
      owner: "Onur Çetin",
      updated: "Bugün",
      levels: ["mid", "senior"],
      withSubject: "Destek Yoğunluğu",
      blocks: [
        {
          type: "bars",
          caption: "Günlük talep (iki günde 150'den 240'a çıktı)",
          data: [
            ["Oturum açma", 86],
            ["Materyal aktarma", 61],
            ["Ders planlama", 47],
            ["Ses ve görüntü", 22],
            ["Diğer", 24],
          ],
        },
        text(
          "Taleplerin %61'i iki konudan geliyor: oturum açma ve materyal aktarma. İkisi de yazılımda çözülebilir."
        ),
      ],
    },
    {
      id: "edu-risk",
      kind: "rapor",
      title: "Tam geçiş öncesi risk değerlendirme raporu",
      owner: "Onur Çetin",
      updated: "Dün akşam",
      levels: ["senior"],
      withSubject: "Risk Değerlendirme Raporu",
      blocks: [
        table(
          ["Eş zamanlı ders", "Bağlantı kopması", "Sonuç"],
          [
            ["600", "%0,4", "Sorunsuz"],
            ["900", "%1,1", "Kabul edilebilir"],
            ["1.200", "%6,0", "Kabul edilemez"],
            ["1.500 (tam geçiş hedefi)", "Test edilmedi", "Bilinmiyor"],
          ],
          { caption: "Yük testi" }
        ),
        table(
          ["Risk", "Olasılık", "Etki"],
          [
            ["Tepe saatte derslerin kopması", "Yüksek", "Tüm kullanıcılar"],
            ["Eğitmenlerin eski sistemde kalmakta direnmesi", "Yüksek", "Geçiş takvimi"],
            ["Kurumsal sözleşmede kesinti cezası", "Orta", "38 sözleşmenin 14'ü"],
            [
              "Eski altyapı lisansının bitmesi (10 hafta sonra)",
              "Kesin",
              "Geri dönüş yolu kapanır",
            ],
          ],
          { caption: "Riskler" }
        ),
      ],
    },
    {
      id: "edu-secenekler",
      kind: "plan",
      title: "Geçiş seçenekleri",
      owner: "Onur Çetin",
      updated: "Bu hafta",
      levels: ["mid", "senior"],
      at: "13:00",
      blocks: [
        table(
          ["Seçenek", "Süre", "Ek maliyet", "En büyük riski"],
          [
            ["Tek seferde tam geçiş", "4 hafta", "Yok", "1.500 ders yükü test edilmedi"],
            [
              "Üç dalgada kademeli geçiş",
              "10 hafta",
              "420.000 TL (iki sistem yan yana)",
              "Lisans aynı hafta bitiyor",
            ],
            [
              "Altı ay ertelemek",
              "26 hafta",
              "1,8 milyon TL lisans uzatma",
              "Ekip motivasyonu, rekabet",
            ],
          ]
        ),
        note(
          "Kademeli planda bir hafta gecikme olursa lisansı kısa süreli uzatmak gerekir. Tedarikçi bunun için 6 hafta önceden haber istiyor."
        ),
      ],
    },
  ],
  levels: {
    stajyer: {
      dayStart: "09:00",
      deadline: "12:00",
      brief:
        'EduNova\'da yeni canlı ders sistemi hazır ama eğitmenler geçmek istemiyor. Ürün tarafı "alışırlar", eğitmen tarafı "zor" diyor. Öğlene kadar direncin gerçek nedenlerini bulman ve ilk adımı önermen bekleniyor.',
      objectives: [
        '"İstemiyorlar" cümlesinin arkasındaki nedenleri belgelerden çıkar.',
        "Değişimden kimlerin etkilendiğini listele, unutulan grubu bul.",
        "Bugün başlanabilecek ilk adımı seç.",
      ],
      blocks: {
        "Eğitmen Eğitim Katılımı": {
          at: "09:00",
          priority: "high",
          requiresResponse: true,
          body: "Günaydın,\n\n640 eğitmeni yeni sistemin eğitimine davet ettik, 262'si geldi. Yani %41. Hedefimiz %80'di.\n\nMert Bey bunu \"ilgisizlik\" diye yorumluyor. Ben öyle olduğunu düşünmüyorum ama elimde bunu gösterecek bir analiz yok. Katılım tablosunu Dokümanlar'a koydum, gruplara ayrı ayrı bakar mısın?\n\nBahar Yılmaz",
        },
        "Kullanıcı Geri Bildirimi": {
          at: "09:30",
          priority: "medium",
          requiresResponse: true,
          body: 'Bir eğitmenimiz bana şunu yazdı: "Eskiden dört dakikada ders açıyordum, şimdi on üç dakika sürüyor." Abartıyor mu diye saydım, abartmıyor. Karşılaştırmayı belgeye yazdım.\n\nSence bunu Mert Bey\'e nasıl anlatmalıyız?',
        },
        "Pilot Sistem Uyarısı": {
          at: "10:00",
          priority: "high",
          requiresResponse: true,
          body: "Pilot grupta 120 eğitmenden 31'i oturum açamadı. Nedeni belli: geçen hafta giriş sistemini değiştirdik, eski şifreler çalışmıyor.\n\nBunu ürün ekibine bildirdik. Eğitmenlere duyuruldu mu bilmiyorum, orası benim alanım değil.\n\nOnur",
        },
        "Paydaş Analizi": {
          at: "10:20",
          priority: "medium",
          body: "Selam! Geçişten etkilenecek grupları listeler misin? Eğitmenler ve öğrenciler tamam, başka kim var? Kısa olsun, her grup için bir cümleyle neyi değişiyor yaz.",
        },
      },
      events: [
        {
          id: "edu-s-meet",
          channel: "meeting",
          npcId: "npc_bahar",
          at: "10:35",
          subject: "Toplantı daveti: İki eğitmenle kısa görüşme",
          body: "Biri eğitime gelen, biri gelmeyen iki eğitmenle 11:00'de konuşacağım. Dinlemek ister misin? Soru da sorabilirsin.",
          priority: "medium",
          meeting: {
            topic: "İki eğitmenle görüşme",
            time: "11:00",
            outcome:
              'Görüşme notu: Eğitime gelmeyen eğitmen hafta içi sabahları başka bir okulda çalışıyor, akşam oturumu olsa katılırmış. Gelen eğitmen ise "Sistemi öğrendim ama iki yıllık materyalim aktarılmıyor, hepsini yeniden yükleyemem" dedi. İkisi de değişime karşı olmadığını söyledi.',
          },
        },
      ],
      mainFeedback: {
        "Tüm eski sistemi anında kapatmak":
          "120 kişilik pilotta bile 31 kişi giriş yapamadı. Eski sistemi kapatırsan bu insanların ders verecek yeri kalmaz.",
        "Kullanıcı geri bildirimlerini toplayıp direnç nedenlerini analiz etmek":
          'Doğru ilk adım. "İstemiyorlar" bir neden değil, sonuç. Belgelerde en az üç ayrı neden var ve her birinin çözümü farklı.',
        "Yeni sistemi sadece yöneticilere açmak":
          "Yöneticiler ders açmıyor. Sorun yaşayan grubu dışarıda bırakırsan geri bildirim de kesilir.",
        "Destek ekibini süreçten çıkarmak":
          "Destek ekibi eğitmenlerin sorunlarını en erken duyan grup. İletişim kaydına bakarsan zaten yeterince dışarıda bırakılmış.",
      },
      questions: [
        {
          id: "edu-s-q2",
          unlockAfter: "Eğitmen Eğitim Katılımı",
          question: "Katılım tablosu sana ne söylüyor?",
          options: [
            {
              id: "a",
              text: "Eğitmenlerin çoğu yeni sistemle ilgilenmiyor",
              feedback:
                "Tam zamanlılarda oran %67. İlgisizlik olsaydı grupların arasında bu kadar fark olmazdı.",
              impact: i(-2, -1, 0, 0),
            },
            {
              id: "b",
              text: "Yarı zamanlı ve misafir eğitmenler gelemiyor, çünkü bütün eğitimler hafta içi sabah",
              feedback:
                "Veriyi gruplara ayırıp nedenine ulaştın. Çözümü de ucuz: akşam oturumu ve kayıt.",
              impact: i(2, 1, 1, 0),
            },
            {
              id: "c",
              text: "Davet e-postası yeterince ikna edici değildi",
              feedback:
                "Olabilir ama tabloda bunu gösteren bir şey yok. Önce verinin gösterdiği nedene bak.",
              impact: i(-1, 0, -1, 0),
            },
          ],
        },
        {
          id: "edu-s-q3",
          unlockAfter: "Pilot Sistem Uyarısı",
          question: "31 eğitmen giriş yapamıyor. Bugün önce ne yaparsın?",
          options: [
            {
              id: "a",
              text: "Onur'dan hatayı düzeltmesini isterim",
              feedback:
                "Ortada yazılım hatası yok, giriş yöntemi bilerek değiştirilmiş. Eksik olan duyuru.",
              impact: i(-1, 0, 0, -1),
            },
            {
              id: "b",
              text: "Bahar Hanım'la yeni giriş adımlarını anlatan kısa bir mesajı bugün eğitmenlere ve destek ekibine gönderirim",
              feedback: "Sorunun kaynağı iletişim ve sen onu doğru iki gruba bugün ulaştırıyorsun.",
              impact: i(1, 2, 2, 2),
            },
            {
              id: "c",
              text: "Haftalık rapora yazarım",
              feedback:
                "Pilot eğitmenlerin dörtte biri bugün ders açamıyor. Bu bir hafta bekleyemez.",
              impact: i(0, -1, -2, -1),
            },
          ],
        },
        {
          id: "edu-s-q4",
          unlockAfter: "Paydaş Analizi",
          question:
            'Mert Bey "başka kim var?" diye sordu. İletişim kaydına göre en çok unutulan grup hangisi?',
          options: [
            {
              id: "a",
              text: "Destek ekibi",
              feedback:
                "Evet. Kayıtta onlara giden tek mesaj yok, oysa eğitmenin ilk aradığı yer orası.",
              impact: i(2, 2, 0, 1),
            },
            {
              id: "b",
              text: "Pilot eğitmenler",
              feedback:
                "Üçüncü haftada davet, altıncı haftada tarih duyurusu almışlar. Eksik ama unutulmuş değiller.",
              impact: i(-1, 0, 0, 0),
            },
            {
              id: "c",
              text: "Ürün ekibi",
              feedback: "Mesajların çoğunu zaten ürün ekibi göndermiş.",
              impact: i(-2, -1, 0, 0),
            },
          ],
        },
      ],
      pressure: {
        body: 'En çok takip edilen eğitmenimiz az önce paylaştı: "EduNova\'nın yeni sistemi eğitmeni yok sayıyor." Bir saatte 90 yorum aldı, diğer eğitmenler de altına yazıyor.\n\nMert Bey "cevap vermeyelim, unutulur" diyor. Sen ne dersin?',
        options: {
          "Geri bildirim toplantısı düzenle": {
            feedback:
              "Eleştirinin içinde gerçek bilgi var: ders açma süresi üç katına çıkmış. Onu dinlemek hem sorunu hem tepkiyi küçültür.",
            impact: i(1, 2, 1, 2),
          },
          "Paylaşımı görmezden gel": {
            feedback:
              '90 yorumun altındaki eğitmenler cevap bekliyor. Sessizlik, paylaşımdaki "yok sayıyor" cümlesini doğrular.',
            impact: i(0, -2, -1, -2),
          },
          "Sistemi zorunlu hale getir": {
            feedback: "Direncin nedenleri çözülmeden zorlamak, eğitmen kaybına dönüşebilir.",
            impact: i(-1, -2, -1, -1),
          },
        },
      },
    },
    mid: {
      dayStart: "08:45",
      deadline: "17:00",
      brief:
        "Pilot geçiş altıncı haftasında. Memnuniyet düşük, destek talepleri iki günde %60 arttı, ekipler birbirinden habersiz. Gün sonuna kadar değişim sürecinin nerede tıkandığını gösteren ve çözüm öneren bir analiz yazacaksın.",
      objectives: [
        "Memnuniyetsizliği nedenlerine ayır: yazılım, iletişim, iş yükü.",
        "Kimin neyi, ne zaman öğrenmediğini iletişim kaydından çıkar.",
        "Pilotu kurtaracak ve ölçülebilecek öneriler yaz.",
      ],
      taskPrompt:
        "Değişim süreci analizini yaz. Şunları kapsa:\n1. Direncin üç ana nedeni (belgelerdeki rakamlarla)\n2. İletişimde kopan nokta\n3. Operasyonel riskler\n4. Önerilerin, sahipleri ve başarıyı nasıl ölçeceğin",
      blocks: {
        "Pilot Süreç Raporu": {
          at: "08:45",
          priority: "urgent",
          requiresResponse: true,
          body: "Günaydın!\n\nPilotun anket sonuçları ekte. Ses ve görüntü 5 üzerinden 4,1 almış, bence harika. Arayüz 2,6'da kalmış ama yeni her şeye önce böyle denir.\n\nGün sonunda senden pilotu nasıl hızlandıracağımızı anlatan bir analiz istiyorum. Geçişi geciktirecek bir öneriyle gelme lütfen.\n\nMert Aksoy",
        },
        "Geçiş Süreci Toplantısı": {
          at: "09:40",
          priority: "high",
          body: "Destek ekibi ve üç eğitmen temsilcisiyle 11:00'de buluşuyoruz. Destek ekibi ilk kez bir geçiş toplantısına çağrılıyor, söyleyecekleri birikti. Katılır mısın?",
          outcome:
            "Toplantı notu (Bahar): Destek ekibi yeni sistemi eğitmenlerden öğrendiğini söyledi, ellerinde hiçbir kılavuz yok. Eğitmen temsilcileri üç şey istedi: eski materyallerin aktarılması, tekrarlanan dersi kopyalama ve soru sorabilecekleri bir kanal. Yapay zekâ özetinin eğitmeni değerlendirmek için kullanılıp kullanılmayacağını sordular, kimse cevap veremedi.",
        },
        "Destek Yoğunluğu": {
          at: "11:20",
          priority: "high",
          requiresResponse: true,
          body: "Destek talepleri iki günde 150'den 240'a çıktı, %60 artış. Dağılımı Dokümanlar'a ekledim.\n\nYarısından fazlası iki konu: oturum açma ve materyal aktarma. Oturum açma için tek sayfalık bir anlatım yeterli. Materyal aktarma aracı 2 haftalık iş, ama kimse benden istemedi. İsterseniz planlarım.\n\nOnur",
        },
        "İletişim Süreci İncelemesi": {
          at: "13:50",
          priority: "medium",
          body: "Bir de iletişim akışına bakar mısın? Bana göre herkese her şeyi yazdık. Bahar aynı fikirde değil. Kayıt Dokümanlar'da, kim haklı sen söyle.",
        },
      },
      events: [
        {
          id: "edu-m-slack",
          channel: "slack",
          npcId: "npc_bahar",
          at: "15:00",
          subject: "Yapay zekâ endişesi",
          body: 'Ankette 17 kişi "yapay zekâ işimi alır" demiş. Bunu küçümsemeyelim. Mert Bey\'den net bir cümle istiyorum: özet özelliği eğitmen değerlendirmede kullanılmayacak. Raporuna koyarsan ben de arkasında dururum.',
          priority: "medium",
          requiresResponse: true,
        },
      ],
      pressure: {
        body: "Pilot planın bir hafta gerisindeyiz. Oturum açma sorununu kapattık ama materyal aktarma yüzünden 120 eğitmenin 44'ü hâlâ yeni sistemde tek ders açmadı.\n\nMert Bey tam geçiş tarihini değiştirmek istemiyor. Ben bu hâliyle imza atamam. Senin görüşün ne?",
        options: {
          "Kademeli geçiş öner": {
            feedback:
              "Riski küçültür ve öğrenme fırsatı verir. Mert Bey'i ikna etmek için hangi grubun ne zaman geçeceğini tarihle göster.",
            impact: i(2, 1, 2, 1),
          },
          "Tam geçiş tarihini değiştirme": {
            feedback:
              "Pilotun üçte biri henüz ders açmadı. Aynı sorunu 640 kişiye taşımak destek ekibini kilitler.",
            impact: i(-2, -1, -2, 0),
          },
          "Ek kullanıcı eğitimi planla": {
            feedback:
              "Faydalı ama asıl engel bilgi eksikliği değil, aktarılmayan materyal. Tek başına yetmez.",
            impact: i(0, 1, 0, 1),
          },
        },
      },
      sampleSolution: `1. Direncin nedenleri
104 yanıtın 65'i iş yüküyle ilgili: arayüz karmaşık (38) ve hazırlık uzun sürüyor (27). Ders açmak 4 dakikadan 13 dakikaya çıktı, bunun 6 dakikası materyali yeniden yüklemek. İkinci neden aktarılmayan materyaller (14). Üçüncüsü yapay zekâ endişesi (17), ki bu bir yazılım değil güven sorunu. Ses ve görüntü 4,1 aldığına göre altyapı kabul görüyor.

2. İletişimde kopan nokta
Destek ekibine hiç bilgi gitmemiş. Giriş sistemi değişikliği ürün ekibinde kalmış, eğitmenlere duyurulmamış: 120 kişiden 31'i giriş yapamadı. Hiçbir mesajda soru sorulacak bir kanal yok.

3. Operasyonel riskler
Destek talepleri günde 240'a çıktı; 640 eğitmene aynı oranla geçilirse ekip yetişmez. Pilot bir hafta geride ve 44 eğitmen hiç ders açmadı.

4. Öneriler ve ölçüm
- Bu hafta: tek sayfalık giriş anlatımı, destek ekibine kılavuz (Bahar Yılmaz). Ölçü: oturum açma talebi 86'dan 20'nin altına.
- 2 hafta: materyal aktarma aracı (Onur Çetin). Ölçü: ders açma süresi 7 dakikanın altına.
- Bu hafta: "yapay zekâ özeti değerlendirmede kullanılmaz" açıklaması (Mert Aksoy).
- Tam geçiş kademeli: önce eğitime katılan 121 tam zamanlı eğitmen. Sonraki gruba geçiş şartı: memnuniyet en az 3,5.`,
    },
    senior: {
      dayStart: "08:15",
      deadline: "17:30",
      brief:
        "Tam geçişe dört hafta var. Yük testi hedefin gerisinde, eğitmenlerin çoğu hazır değil, kurumsal müşteriler kesintiden korkuyor ve eski altyapının lisansı on hafta sonra bitiyor. Senden yönetime sunulacak bir değişim yönetimi stratejisi bekleniyor.",
      objectives: [
        "Tam geçiş, kademeli geçiş ve erteleme arasında gerekçeli bir seçim yap.",
        "Lisans bitişi, yük testi ve eğitmen hazırlığını tek takvimde birleştir.",
        "Her paydaş grubu için kimin, ne zaman, ne söyleyeceğini planla.",
      ],
      blocks: {
        "Risk Değerlendirme Raporu": {
          at: "08:15",
          priority: "urgent",
          requiresResponse: true,
          body: "Günaydın,\n\nRisk raporu ekte. Söylemesi zor ama net yazayım: 900 eş zamanlı derse kadar sorun yok. 1.200'de derslerin %6'sı kopuyor. Tam geçişte beklediğimiz yük 1.500 ve bunu hiç test etmedik.\n\nÖlçeklendirme için 5 hafta istiyorum. Geçişe 4 hafta var. Bu iki sayı aynı takvime sığmıyor.\n\nOnur Çetin",
        },
        "Kurumsal Müşteri Endişeleri": {
          at: "09:40",
          priority: "high",
          requiresResponse: true,
          body: "Merhaba,\n\nÜç büyük kurumsal müşteri geçiş gününde kesinti olup olmayacağını sordu. 38 kurumsal sözleşmemizin 14'ünde kesinti cezası var, %99,5 erişilebilirlik taahhüt etmişiz.\n\nBenim görüşüm tarihi korumak. Rakibimiz benzer bir ürünü bahar döneminde çıkarıyor, geride kalmak istemiyorum. Ama müşterilere ne diyeceğimizi senden duymak istiyorum.\n\nMert Aksoy",
        },
        "Yönetim Sunumu": {
          at: "11:30",
          priority: "high",
          body: "Üst yönetim 15:30'da değişim stratejisini dinleyecek. 20 dakikamız var. Üç seçeneği yan yana gösterip birini önermeni istiyorum. Katılıyor musun?",
          outcome:
            'Toplantı notu (Mert): Yönetim kademeli geçişe açık, iki şartla: ilk dalga planlanan tarihte başlasın ve lisans bitmeden eski sistem kapansın. 420.000 TL ek maliyet kabul edilebilir bulundu, yazılı onay stratejiyle birlikte istenecek. CEO "eğitmen kaybı olursa bunu kim ölçecek?" diye sordu.',
        },
        "Adaptasyon Yol Haritası": {
          at: "13:30",
          priority: "medium",
          body: 'Eğitmen tarafı için geçişten sonrasını da yaz lütfen. İlk ders, ilk ay ve üçüncü ay için ayrı destek düşünüyorum. Her bölümden bir "yol arkadaşı" eğitmen seçebilirim, ama onlara ayıracak saat bütçesine ihtiyacım var.\n\nBahar',
        },
      },
      events: [
        {
          id: "edu-sr-slack",
          channel: "slack",
          npcId: "npc_onur",
          at: "14:30",
          subject: "Lisansla ilgili ayrıntı",
          body: "Eski altyapının lisansı 10 hafta sonra bitiyor. Kısa uzatma mümkün ama tedarikçi 6 hafta önceden haber istiyor. Yani uzatıp uzatmayacağımıza en geç 4 hafta içinde karar vermeliyiz.",
          priority: "high",
          requiresResponse: true,
        },
        {
          id: "edu-sr-alert",
          channel: "alert",
          at: "15:50",
          senderLabel: "Yük testi",
          subject: "1.020 eş zamanlı derste bağlantı kopması %2,8",
          body: "Bugünkü yük testi tamamlandı. 1.020 eş zamanlı derste bağlantı kopma oranı %2,8. Kabul sınırı %1,5.",
          priority: "high",
          alertLevel: "warning",
        },
      ],
      pressure: {
        body: "CEO az önce aradı, cevap bekliyor: geçişi erteliyor muyuz, ertelemiyor muyuz? Yarın sabah kurumsal müşterilere yazacak.\n\nBana bir cümlelik karar ve bir cümlelik gerekçe ver. Ayrıntıyı raporunda okur.",
        options: {
          "Kademeli geçiş tavsiye et": {
            feedback:
              "Yük testinin izin verdiği sınırda kalıyor ve tarihi tamamen feda etmiyor. İlk dalganın büyüklüğünü 900 dersin altında tuttuğunu yaz.",
            impact: i(2, 1, 2, 1),
          },
          "Tam geçişi planlandığı gibi uygula": {
            feedback:
              "1.500 ders hiç test edilmedi ve 14 sözleşmede ceza maddesi var. Bu tavsiyeyi verilerle savunamazsın.",
            impact: i(-2, -1, -2, 0),
          },
          "Geçişi tamamen ertele": {
            feedback:
              "Güvenli görünüyor ama 1,8 milyon TL lisans maliyeti ve rekabet riski var. Daha dar bir seçenek dururken en pahalısı.",
            impact: i(0, -1, -1, 0),
          },
        },
      },
      sampleSolution: `Özet
Öneri: üç dalgada kademeli geçiş, 10 hafta, 420.000 TL ek maliyet. İlk dalga planlanan tarihte başlar. Tam geçiş test edilmemiş yük nedeniyle, erteleme ise 1,8 milyon TL lisans maliyeti nedeniyle önerilmiyor. Yönetimden iki karar bekleniyor: ek bütçe ve lisans uzatma için 4. haftada kontrol noktası.

Mevcut Problemler
Yük testi 900 derse kadar güvenli, hedef 1.500. Eğitimlere katılım %41. Ders açma süresi 4 dakikadan 13'e çıktı. 38 kurumsal sözleşmenin 14'ünde kesinti cezası var. Eski lisans 10 hafta sonra bitiyor.

Paydaş Analizi
Mert Aksoy (yüksek etki): tarih ve rekabet. Onur Çetin: 5 haftalık ölçeklendirme. Bahar Yılmaz ve 640 eğitmen: iş yükü ve güven. Kurumsal müşteriler: kesintisizlik. Destek ekibi: bilgi ve kılavuz. Çatışma Mert Bey'in tarihi ile Onur Bey'in 5 haftası arasında; ilk dalgayı 900 dersin altında tutmak ikisini de karşılıyor.

Riskler
Tepe saatte kopma (yüksek, çok yüksek): ikinci dalga, 1.500 ders testi geçilmeden başlamaz. Eğitmen direnci (yüksek, yüksek): materyal aktarma aracı ilk dalgadan önce hazır. Lisans bitişi (kesin, yüksek): 4. haftada uzatma kararı. Kurumsal ceza (orta, yüksek): 14 sözleşme son dalgada.

İletişim Planı
Eğitmenler: Bahar Yılmaz, her dalgadan 2 hafta önce, akşam oturumu ve kayıtla. Destek ekibi: Onur Çetin, eğitmenlerden 1 hafta önce. Kurumsal müşteriler: Mert Aksoy, yarın sabah, dalga takvimi ve geri dönüş planıyla. Yapay zekâ özetinin eğitmen değerlendirmede kullanılmayacağı ilk mesajda yazılır.

Geçiş Stratejisi
1. dalga (0-3. hafta): 180 tam zamanlı eğitmen. 2. dalga (4-7. hafta): 310 yarı zamanlı eğitmen. 3. dalga (8-10. hafta): misafir eğitmenler ve ceza maddeli 14 kurumsal müşteri. Her dalgada eski sisteme dönüş 48 saat açık kalır.

Başarı Ölçütleri
Bağlantı kopması %1'in altında. Ders açma süresi 7 dakikanın altında. Memnuniyet 3,0'dan 3,8'e. Eğitmen kaybı %3'ün altında, sahibi Bahar Yılmaz, aylık ölçülür.`,
    },
  },
};
export default pack;

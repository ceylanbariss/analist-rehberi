import { h, note, table, text } from "../richdoc";
import type { ScenarioPack } from "./packs";

const i = (analitik: number, paydas: number, oncelik: number, iletisim: number) => ({
  analitik,
  paydas,
  oncelik,
  iletisim,
});

const pack: ScenarioPack = {
  slug: "lojistik-onceliklendirme",
  documents: [
    {
      id: "loj-performans",
      kind: "rapor",
      title: "Operasyon Performans Raporu, son çeyrek",
      owner: "Deniz Arslan",
      updated: "Bu sabah",
      withSubject: "Operasyon Performans Raporu",
      blocks: [
        text(
          "Aynı gün teslimat son ayda günde 2.400 siparişten 3.480'e çıktı (%45 artış). Zamanında teslim oranı aynı ay 10 puan düştü."
        ),
        table(
          ["", "1. ay", "2. ay", "3. ay"],
          [
            ["Günlük sipariş", "8.900", "9.600", "11.200"],
            ["Aynı gün teslimat (günlük)", "2.250", "2.400", "3.480"],
            ["Zamanında teslim", "%94", "%91", "%81"],
            ["Depo işlem süresi", "39 dk", "44 dk", "58 dk"],
            ["Aylık fazla mesai", "310 saat", "540 saat", "1.180 saat"],
            ["Sipariş başına maliyet", "41 TL", "43 TL", "49 TL"],
          ]
        ),
        h("Depolara göre üçüncü ay"),
        table(
          ["Depo", "Günlük sipariş", "Günlük kapasite", "Zamanında teslim"],
          [
            ["Tuzla", "4.600", "4.400", "%77"],
            ["Esenyurt", "3.900", "4.200", "%81"],
            ["Kemalpaşa", "2.700", "3.200", "%88"],
            ["Toplam", "11.200", "11.800", "%81"],
          ],
          { total: true }
        ),
        note('Deniz Arslan\'ın notu: "Toplam kapasite yetiyor görünüyor, o zaman sorun nerede?"'),
      ],
    },
    {
      id: "loj-depo-sureci",
      kind: "surec",
      title: "Bir sipariş depoda nerede vakit kaybediyor?",
      owner: "İrem Şahin",
      updated: "Dün",
      blocks: [
        {
          type: "flow",
          caption: "Tuzla deposu, sipariş başına 58 dakika (hedef 45)",
          steps: [
            { title: "Sipariş sisteme düşer", who: "Sipariş servisi", time: "2 dk" },
            {
              title: "Ürün raftan toplanır",
              who: "Toplama ekibi",
              time: "24 dk",
              problem: "Aynı gün ve normal siparişler aynı kuyrukta",
            },
            { title: "Paketlenir", who: "Paketleme", time: "14 dk" },
            {
              title: "Bölgeye göre ayrılır",
              who: "Ayrıştırma",
              time: "12 dk",
              problem: "14:00 sonrası tek hat çalışıyor",
            },
            { title: "Araca yüklenir", who: "Sevkiyat", time: "6 dk" },
          ],
        },
        note(
          "Aynı gün siparişlerinin %62'si 13:00 ile 16:00 arasında geliyor. Ayrıştırma hattı tam o saatte tek vardiyaya düşüyor."
        ),
      ],
    },
    {
      id: "loj-musteriler",
      kind: "veri",
      title: "Aynı gün teslimat: müşteriler ve sözleşme hedefleri",
      owner: "Deniz Arslan",
      updated: "Bu hafta",
      blocks: [
        table(
          ["Müşteri", "Hacim payı", "Sözleşme hedefi", "Gerçekleşen", "Ceza maddesi"],
          [
            ["ModaNet", "%38", "%95", "%82", "Var"],
            ["TeknoPazar", "%21", "%92", "%80", "Var"],
            ["Evimde", "%14", "%90", "%83", "Yok"],
            ["Diğer 340 müşteri", "%27", "%85", "%79", "Yok"],
          ]
        ),
        text(
          "Hiçbir müşteri grubunda hedef tutmuyor. ModaNet tek başına aynı gün hacminin üçte birinden fazlası."
        ),
      ],
    },
    {
      id: "loj-sprint",
      kind: "plan",
      title: "Teknoloji ekibinin sprint planı",
      owner: "Emre Kılıç",
      updated: "Pazartesi",
      blocks: [
        table(
          ["İş", "Puan", "Kimin talebi"],
          [
            ["Rota algoritması, 2. sürüm", "26", "Teknoloji"],
            ["Depo el terminali iyileştirmesi", "13", "İrem Şahin"],
            ["Hata düzeltmeleri", "13", "Destek"],
            ["Müşteri bildirim ekranı", "8", "Satış"],
            ["Toplam", "60", ""],
          ],
          { total: true }
        ),
        text(
          'Ekibin sprint kapasitesi 60 puan. Deniz Bey\'in istediği "aynı gün teslimat algoritması" 34 puan ve listede yok.'
        ),
        note(
          "El terminali işi toplama süresini 24 dakikadan 18 dakikaya indirir. Bu tahmin pilot rafta ölçüldü."
        ),
      ],
    },
    {
      id: "loj-risk",
      kind: "rapor",
      title: "Yönetim Risk Raporu",
      owner: "Deniz Arslan",
      updated: "Dün akşam",
      levels: ["senior"],
      withSubject: "Yönetim Risk Raporu",
      blocks: [
        text(
          "Sipariş başına maliyet bir çeyrekte 41 TL'den 49 TL'ye çıktı. Günde 11.200 siparişle bu, ayda yaklaşık 2,7 milyon TL ek maliyet demek."
        ),
        table(
          ["Risk", "Olasılık", "Etki", "Bugünkü önlem"],
          [
            ["ModaNet sözleşmesinin iptali", "Orta", "Aynı gün hacminin %38'i", "Yok"],
            [
              "Depo çalışanı kaybı (fazla mesai)",
              "Yüksek",
              "Tuzla'da 46 kişilik ekipten 7 istifa",
              "Prim",
            ],
            [
              "Sipariş servisinin tepe saatte durması",
              "Orta",
              "Tüm depolar",
              "Elle yeniden başlatma",
            ],
            ["Yeni müşteri alımının durması", "Düşük", "Büyüme hedefi", "Yok"],
          ]
        ),
      ],
    },
    {
      id: "loj-kapasite",
      kind: "plan",
      title: "Kapasite artırma seçenekleri",
      owner: "İrem Şahin ve Emre Kılıç",
      updated: "Bu hafta",
      levels: ["mid", "senior"],
      at: "11:30",
      blocks: [
        table(
          ["Seçenek", "Günlük ek kapasite", "Hazır olma süresi", "Maliyet"],
          [
            [
              "Tuzla'da öğleden sonra ikinci ayrıştırma hattı",
              "900",
              "3 hafta",
              "1,1 milyon TL/ay",
            ],
            [
              "Tuzla siparişlerinin bir kısmını Kemalpaşa'ya kaydırmak",
              "500",
              "1 hafta",
              "Sipariş başına 3 TL taşıma",
            ],
            ["Rota algoritması, 2. sürüm", "600", "10 hafta", "2,4 milyon TL, tek sefer"],
            [
              "Aynı gün sipariş kesim saatini 14:00'ten 12:00'ye çekmek",
              "Talep %18 azalır",
              "Hemen",
              "Gelir kaybı, müşteri onayı gerekir",
            ],
          ]
        ),
        note(
          "Seçenekler birbirini dışlamıyor. Kısa vadeli ve kalıcı çözümü birlikte planlamak mümkün."
        ),
      ],
    },
  ],
  levels: {
    stajyer: {
      dayStart: "09:00",
      deadline: "12:00",
      brief:
        "RouteLink'te ilk haftan. Aynı gün teslimat siparişleri iki haftada %45 arttı, depo yetişemiyor, teknoloji ekibinin planı dolu. Üç ekip de kendi işinin en acil olduğunu söylüyor. Senden öğlene kadar kimin neye ihtiyacı olduğunu ayırman bekleniyor.",
      objectives: [
        "Üç ekibin ne istediğini ve neden istediğini ayrı ayrı yaz.",
        "Depodaki gecikmenin hangi adımda başladığını belgeden bul.",
        "Kaynağı neye göre dağıtacağına karar ver.",
      ],
      blocks: {
        "Teslimat Yoğunluğu Artışı": {
          at: "09:00",
          priority: "urgent",
          requiresResponse: true,
          body: "Günaydın,\n\nAynı gün teslimat son iki haftada %45 arttı: günde 2.400 siparişten 3.480'e çıktık. Zamanında teslim oranımız %81'e düştü, sözleşmelerimiz en az %85 istiyor.\n\nEkipler birbirini suçluyor. Öğlene kadar bana şunu söyle: sorun nerede ve önce neye kaynak vermeliyim? Uzun rapor istemiyorum.\n\nDeniz Arslan",
        },
        "Depo Performans Uyarısı": {
          at: "09:35",
          priority: "high",
          requiresResponse: true,
          body: "Merhaba, Tuzla'da sipariş işlem süresi 58 dakikaya çıktı, eşiğimiz 45. Ekibim üç haftadır fazla mesaide.\n\nSüreç haritasını Dokümanlar'a koydum. Bakmadan \"depo yavaş\" denmesini istemiyorum, çünkü yavaşlık tek bir adımda değil. İki adımda birikiyor.\n\nİrem",
        },
        "Sprint Çakışması": {
          at: "10:05",
          priority: "medium",
          requiresResponse: true,
          body: "Selam, Deniz Bey aynı gün teslimat için yeni bir algoritma istiyor. 34 puanlık iş. Sprintte 60 puan kapasitemiz var ve hepsi dolu.\n\nBir şey girecekse bir şey çıkacak. Neyin çıkacağına ben karar veremem, bana iş etkisiyle gelmeniz lazım. Sprint planı Dokümanlar'da.",
        },
        "Paydaş Öncelik Analizi": {
          at: "10:25",
          priority: "medium",
          body: "Senden istediğim ilk çıktı: İrem, Emre ve benim ne istediğimizi yan yana koyan kısa bir liste. Her satırda istek, nedeni ve gecikirse ne olacağı yazsın.",
        },
      },
      events: [
        {
          id: "loj-s-meet",
          channel: "meeting",
          npcId: "npc_irem",
          at: "10:35",
          subject: "Toplantı daveti: Depoda 15 dakika",
          body: "11:00'de Tuzla'daki ayrıştırma hattına görüntülü bağlanacağım. Gözünle görürsen daha kolay anlarsın. Katılır mısın?",
          priority: "medium",
          meeting: {
            topic: "Tuzla ayrıştırma hattı",
            time: "11:00",
            outcome:
              "Gözlem notu: Aynı gün ve normal siparişler aynı kuyrukta bekliyor. Çalışan hangisinin acil olduğunu ancak kutuyu eline alınca görüyor. 14:00'ten sonra iki hattan biri kapanıyor, oysa aynı gün siparişlerinin çoğu o saatte geliyor.",
          },
        },
      ],
      mainFeedback: {
        "Sadece operasyon ekibinin taleplerine göre ilerlemek":
          "En yüksek sesle isteyen haklı olmayabilir. Depo sürecindeki birikme çözülmeden yeni sipariş almak gecikmeyi büyütür.",
        "Paydaş ihtiyaçlarını ve iş etkisini birlikte değerlendirmek":
          "Doğru ilk adım. Üç ekibin isteğini aynı ölçüyle, yani zamanında teslime etkisiyle karşılaştırabilirsin.",
        "Tüm geliştirmeleri durdurmak":
          "Sprintte toplama süresini 24 dakikadan 18'e indirecek el terminali işi de var. Hepsini durdurursan onu da durdurursun.",
        "Yeni teslimat hizmetini tamamen iptal etmek":
          "Aynı gün teslimat hacminin %59'u ceza maddeli iki müşteriden geliyor. İptal, gecikmeden pahalıya mal olur.",
      },
      questions: [
        {
          id: "loj-s-q2",
          unlockAfter: "Depo Performans Uyarısı",
          question: "Süreç haritasına göre depodaki 58 dakikanın en çok hangi kısmına bakmalısın?",
          options: [
            {
              id: "a",
              text: "Paketleme, çünkü insan gücü gerektiriyor",
              feedback:
                "Paketleme 14 dakika ve haritada sorun işareti yok. Veri başka iki adımı gösteriyor.",
              impact: i(-1, 0, -1, 0),
            },
            {
              id: "b",
              text: "Toplama ve ayrıştırma: ikisi 36 dakika ediyor ve ikisinde de belirli bir neden yazıyor",
              feedback:
                "Doğru okudun. 24 + 12 = 36 dakika, toplamın %62'si. Nedenler de belli: ortak kuyruk ve tek hat.",
              impact: i(2, 1, 1, 0),
            },
            {
              id: "c",
              text: "Hepsine eşit, süreç bir bütündür",
              feedback: "Her adıma eşit bakarsan sınırlı zamanını sorunsuz adımlara harcarsın.",
              impact: i(-1, 0, -2, 0),
            },
          ],
        },
        {
          id: "loj-s-q3",
          unlockAfter: "Sprint Çakışması",
          question: 'Emre "bir şey girecekse bir şey çıkacak" dedi. Deniz Bey\'e nasıl dönersin?',
          options: [
            {
              id: "a",
              text: "Emre'nin ekibinin yeni işi kabul etmediğini söylerim",
              feedback: "Emre kabul etmedi demedi, seçim istedi. Bu cümle iki ekibin arasını açar.",
              impact: i(0, -2, 0, -2),
            },
            {
              id: "b",
              text: "34 puanlık iş için neyin çıkacağını ve bunun teslimata etkisini iki seçenek olarak sunarım",
              feedback:
                "Karar vericiye seçim yapabileceği bilgiyi veriyorsun. Emre'nin istediği de buydu.",
              impact: i(1, 2, 2, 1),
            },
            {
              id: "c",
              text: "Emre'den ekibin fazla mesai yapmasını isterim",
              feedback:
                "Depoda zaten üç haftadır fazla mesai var ve sorun çözülmedi. Aynı yöntemi ikinci ekibe yaymak risk.",
              impact: i(-1, -1, -1, 0),
            },
          ],
        },
        {
          id: "loj-s-q4",
          unlockAfter: "loj-s-meet",
          question: "Hangi öneri en az maliyetle en erken sonuç verir?",
          options: [
            {
              id: "a",
              text: "Aynı gün siparişlerini ayrı kuyruğa almak ve ikinci ayrıştırma hattını öğleden sonra da açık tutmak",
              feedback:
                "Sorunun iki nedenine de doğrudan dokunuyor ve yazılım geliştirmesi beklemiyor.",
              impact: i(2, 1, 2, 0),
            },
            {
              id: "b",
              text: "Yeni teslimat algoritmasını hemen başlatmak",
              feedback:
                "Algoritma rotayı iyileştirir. Siparişler araca binmeden önce depoda bekliyor.",
              impact: i(-1, 0, -1, 0),
            },
            {
              id: "c",
              text: "Yeni bir depo kiralamak",
              feedback:
                "Üç deponun toplam kapasitesi 11.800, sipariş 11.200. Sorun toplam alan değil, dağılım ve saat.",
              impact: i(-1, 0, -2, 0),
            },
          ],
        },
      ],
      pressure: {
        body: "Az önce ModaNet aradı. Dün 214 siparişleri geç gitmiş, bugün akşama kadar ne yapacağımızı yazılı istiyorlar. Aynı gün hacmimizin %38'i onlardan geliyor.\n\nHemen bir karar ver, ne diyelim?",
        options: {
          "Kritik siparişleri önceliklendir": {
            feedback:
              "Bugünü kurtarır ve ModaNet'e somut bir cevap verir. Diğer müşterilere etkisini de not etmelisin; bu kalıcı çözüm değil.",
            impact: i(1, 1, 2, 1),
          },
          "Tüm siparişleri aynı sırada işle": {
            feedback:
              "Eşitlik adil görünüyor ama ceza maddesi olan sözleşmeyle olmayan aynı risk değil. Bugünkü sorun da tam olarak ortak kuyruk.",
            impact: i(-1, -1, -2, 0),
          },
          "Yeni sipariş alımını geçici durdur": {
            feedback:
              "Depoyu rahatlatır ama şikayet edenler mevcut siparişler. Geliri de durdurur, önce daha dar bir önlem dene.",
            impact: i(0, -1, -1, 0),
          },
        },
      },
    },
    mid: {
      dayStart: "08:45",
      deadline: "17:00",
      brief:
        "RouteLink'te operasyon, depo ve teknoloji ekipleri aynı kaynaklar için yarışıyor. Zamanında teslim oranı bir çeyrekte %94'ten %81'e indi. Gün sonuna kadar hangi talebin neden önce geleceğini gösteren bir önceliklendirme yaklaşımı yazacaksın.",
      objectives: [
        "Performans raporundaki düşüşün gerçek nedenini bul: toplam kapasite mi, dağılım mı?",
        "Üç ekibin taleplerini aynı ölçüyle karşılaştır.",
        "Kısa vadeli ve kalıcı adımı ayıran bir öneri yaz.",
      ],
      taskPrompt:
        "Kaynak önceliklendirme analizini yaz. Şunları kapsa:\n1. Performans düşüşünün nedeni (belgelerdeki rakamlarla)\n2. Üç ekibin beklentisi ve çatıştıkları nokta\n3. Önceliklendirme ölçütün ve sıralaman\n4. En büyük operasyonel risk ve önlemin",
      blocks: {
        "Operasyon Performans Raporu": {
          at: "08:45",
          priority: "urgent",
          requiresResponse: true,
          body: "Günaydın,\n\nSon çeyreğin raporu ekte. Zamanında teslim %94'ten %81'e indi, sipariş başına maliyet 41 TL'den 49 TL'ye çıktı.\n\nBeni düşündüren şu: üç deponun toplam kapasitesi günde 11.800, siparişimiz 11.200. Kâğıt üzerinde yetiyoruz. O zaman neden yetişemiyoruz?\n\nGün sonunda senden bir öncelik sıralaması istiyorum. Kimin haklı olduğunu değil, neyi önce yapacağımızı yaz.\n\nDeniz Arslan",
        },
        "Önceliklendirme Toplantısı": {
          at: "10:15",
          priority: "high",
          body: "Selam, Deniz Bey ve İrem'le 13:30'da öncelikleri konuşacağız. Kimse kendi listesinden vazgeçmek istemiyor, tarafsız biri lazım. Gelir misin? Gelirken elinde bir ölçüt olsun, yoksa yine en yüksek sesle konuşan kazanır.",
          outcome:
            'Toplantı notu (Emre): Ortak ölçüt olarak "zamanında teslime etkisi" kabul edildi. Deniz Bey algoritmada ısrarcı değil, sonuçta ısrarcı. İrem el terminali işinin sprintten çıkarılmaması şartıyla ikinci hattı üç haftada kurabileceğini söyledi. Karar senin önerine bırakıldı.',
        },
        "Kapasite Sorunu": {
          at: "11:10",
          priority: "high",
          requiresResponse: true,
          body: "Merhaba, bu ay 1.180 saat fazla mesai yaptık, iki ay önce 310'du. Tuzla'da 46 kişiden 7'si istifa etti.\n\nToplam kapasiteye bakıp \"yetiyor\" diyorlar ama Tuzla günde 4.400 alabiliyor, 4.600 geliyor. Kemalpaşa'da ise her gün 500 siparişlik yer boş. Bunu raporuna yazarsan sevinirim.\n\nİrem",
        },
        "Öncelik Matrisi Hazırlığı": {
          at: "14:20",
          priority: "medium",
          body: "Raporuna küçük bir öncelik matrisi ekler misin? Satırlarda talepler, sütunlarda zamanında teslime etkisi, süresi ve maliyeti olsun. Kapasite seçenekleri belgesindeki rakamlar işini görür.",
        },
      },
      events: [
        {
          id: "loj-m-alert",
          channel: "alert",
          at: "15:10",
          senderLabel: "Depo izleme sistemi",
          subject: "Tuzla ayrıştırma hattında 640 sipariş bekliyor",
          body: "Saat 15:10 itibarıyla Tuzla'da ayrıştırma bekleyen sipariş sayısı 640. Normal seviye 250. Bekleyenlerin 410'u aynı gün teslimat.",
          priority: "high",
          alertLevel: "warning",
        },
      ],
      pressure: {
        body: "ModaNet'in genel müdürü az önce aradı. Aynı gün teslimat oranları %82, sözleşmede %95 yazıyor. Bu ay düzelmezse sözleşmeyi iptal edeceklerini söyledi.\n\nHacmimizin %38'i. Cevabı bu akşam vermem lazım. Ne öneriyorsun, ne söz verebilirim?",
        options: {
          "Kurumsal siparişleri önceliklendir": {
            feedback:
              "Ceza maddeli sözleşmeyi korur. Yanına bir bitiş tarihi koymazsan diğer 340 müşterinin hizmeti kalıcı olarak kötüleşir.",
            impact: i(1, 1, 2, 0),
          },
          "Mevcut dağılımı koru": {
            feedback:
              "Bugünkü dağılım sorunun kendisi: Tuzla taşıyor, Kemalpaşa boş duruyor. Korumak çözüm değil.",
            impact: i(-2, -1, -2, 0),
          },
          "Yeni teslimat özelliğini askıya al": {
            feedback:
              "Algoritmayı beklemeye almak mantıklı olabilir, ama ModaNet'e bugün verecek bir cevap üretmiyor.",
            impact: i(0, 0, 0, 0),
          },
        },
      },
      sampleSolution: `1. Düşüşün nedeni
Toplam kapasite yetiyor (11.800'e karşı 11.200), dağılım yetmiyor. Tuzla günde 200 sipariş fazla alırken Kemalpaşa'da 500'lük yer boş. Tuzla'da 58 dakikalık işlemin 36 dakikası toplama ve ayrıştırmada geçiyor. Aynı gün siparişlerinin %62'si, ayrıştırma hattının teke indiği saatlerde geliyor.

2. Beklentiler ve çatışma
Deniz Bey teslim oranının hızla düzelmesini, İrem Hanım ekibin yükünün azalmasını, Emre Bey sprintin bozulmamasını istiyor. Çatışma yeni algoritmada: 34 puanlık iş, toplama süresini düşürecek el terminali işini dışarı iter.

3. Ölçüt ve sıralama
Ölçüt: zamanında teslime etkisi, sonra hazır olma süresi.
1) Tuzla'dan Kemalpaşa'ya günde 200-500 sipariş kaydırma: 1 hafta.
2) Aynı gün siparişlerine ayrı kuyruk ve öğleden sonra ikinci hat: 3 hafta.
3) El terminali işi sprintte kalır: toplama 24 dakikadan 18'e iner.
4) Yeni algoritma sonraki sprintte yeniden değerlendirilir.

4. Risk
ModaNet'in ayrılması aynı gün hacminin %38'i. Önlem: üç hafta boyunca ceza maddeli müşterilere kuyruk önceliği, her cuma oran raporu. Diğer müşterilerde oran %79'un altına inerse öncelik gevşetilir.`,
    },
    senior: {
      dayStart: "08:15",
      deadline: "17:30",
      brief:
        "RouteLink büyümek istiyor ama aynı gün teslimat hem parayı hem insanı tüketiyor. Sipariş başına maliyet %20 arttı, depo ekibi dağılıyor, altyapı tepe saatte zorlanıyor. Yönetim senden yalnızca yangını söndüren değil, bir yıl dayanacak bir önceliklendirme ve kapasite planı bekliyor.",
      objectives: [
        "Maliyet, insan ve altyapı risklerini tek bir öncelik modelinde topla.",
        "Kısa, orta ve uzun vadeli kapasite adımlarını birbirine bağla.",
        "Yönetim kuruluna savunabileceğin bir karar öner.",
      ],
      blocks: {
        "Yönetim Risk Raporu": {
          at: "08:15",
          priority: "urgent",
          requiresResponse: true,
          body: "Günaydın,\n\nRisk raporunu ve geçen çeyreğin performans raporunu Dokümanlar'a koydum. Özet: sipariş başına maliyet 41 TL'den 49 TL'ye çıktı, ayda yaklaşık 2,7 milyon TL fazladan ödüyoruz. ModaNet memnun değil, Tuzla'da istifalar başladı.\n\nYönetim kurulu büyüme hedefinden vazgeçmiyor. Ben de onlara \"olmaz\" diyemem. Bana nasıl olacağını yaz.\n\nDeniz Arslan",
        },
        "Altyapı Kapasite Riski": {
          at: "09:50",
          priority: "high",
          requiresResponse: true,
          body: "Merhaba,\n\nSipariş servisi 14:00 ile 17:00 arasında işlemcinin %92'sini kullanıyor. Kuyrukta gecikme 14 dakikaya çıkıyor, yani depo siparişi 14 dakika geç görüyor.\n\nBu hızla büyürsek iki ay sonra servis tepe saatte durur. Servisi bölmek 6 hafta. Yeni algoritmayı bunun üstüne kurarsak iki kez yaparız. Planda sıranın bu olmasını istiyorum: önce servis, sonra algoritma.\n\nEmre",
        },
        "Stratejik Planlama Toplantısı": {
          at: "11:20",
          priority: "high",
          body: 'Üst yönetim 16:00\'da kapasite yol haritasını görmek istiyor. Ben depo tarafını anlatacağım ama üç ekibi birleştiren resmi senin çizmen gerekiyor. Katılabilir misin? Ekibime "üç ay daha dayanın" diyemem, bunu baştan söyleyeyim.',
          outcome:
            "Toplantı notu (İrem): Yönetim, büyüme hedefinin korunması şartıyla kademeli plana sıcak bakıyor. İlk 30 gün için 1,5 milyon TL'ye kadar bütçe konuşuldu, yazılı onay yok. Finans, her adımın sipariş başına maliyete etkisini görmek istiyor. İstifalar için somut bir tarih soruldu.",
        },
        "Kapasite Yol Haritası": {
          at: "13:40",
          priority: "medium",
          body: 'Yol haritasını 30 gün, 90 gün ve 12 ay olarak böl. Her adımda sahibi, maliyeti ve hangi rakamı düzelteceği yazsın. "Süreç iyileştirilecek" gibi cümleler kurula gitmez.',
        },
      },
      events: [
        {
          id: "loj-sr-slack",
          channel: "slack",
          npcId: "npc_irem",
          at: "14:35",
          subject: "Ayrı bir not",
          body: "Kemalpaşa'ya kaydırma fikrine karşı değilim ama oradaki ekip aynı gün teslimat yapmayı bilmiyor. İki haftalık eğitim olmadan sipariş yollarsak sorunu taşımış oluruz.",
          priority: "medium",
          requiresResponse: true,
        },
        {
          id: "loj-sr-alert",
          channel: "alert",
          at: "15:05",
          senderLabel: "Altyapı izleme",
          subject: "Sipariş servisi işlemci kullanımı %94",
          body: "Sipariş servisi son 20 dakikadır %90'ın üzerinde. Depolara iletim gecikmesi 16 dakika.",
          priority: "high",
          alertLevel: "critical",
        },
      ],
      pressure: {
        body: 'Yönetim kurulu teslimat rakamlarını gördü. Bu akşam 17:30\'a kadar yazılı bir acil aksiyon planı istiyorlar. Bir üye "bütün kaynakları aynı gün teslimata verin" dedi.\n\nKurula senin önerinle gideceğim. Ne diyeyim?',
        options: {
          "Kademeli kapasite artırımı öner": {
            feedback:
              "Kısa vadede sonuç, uzun vadede temel kuruyorsun. Kurulun ikna olması için ilk 30 günün rakamını net yazman şart.",
            impact: i(2, 1, 2, 1),
          },
          "Tüm kaynakları hızlı teslimata ayır": {
            feedback:
              "Kurulun duymak istediği cevap. Ama normal siparişler hacmin %69'u ve aynı ekiple işleniyor; orada yeni bir kriz açar.",
            impact: i(-2, 0, -2, 0),
          },
          "Yeni müşteri alımını sınırla": {
            feedback:
              "Baskıyı azaltır ama büyüme hedefiyle çatışır. Süreli bir önlem olarak plana ekleyebilirsin, tek başına plan olmaz.",
            impact: i(0, -1, 0, 0),
          },
        },
      },
      sampleSolution: `Özet
RouteLink'in sorunu toplam kapasite değil, kapasitenin yeri ve saati. Öneri: 30 günde dağılımı düzeltmek, 90 günde altyapıyı ve depoyu güçlendirmek, 12 ayda algoritmayla kalıcı kapasite kazanmak. Kuruldan beklenen karar: ilk 30 gün için 1,1 milyon TL.

Mevcut Problemler
Zamanında teslim %94'ten %81'e indi. Tuzla kapasitesinin 200 üstünde, Kemalpaşa 500 altında çalışıyor. Sipariş başına maliyet 8 TL arttı (ayda yaklaşık 2,7 milyon TL). Tuzla'da 46 kişiden 7'si ayrıldı. Sipariş servisi tepe saatte %92 dolu, depo siparişi 14 dakika geç görüyor.

Paydaş Beklentileri
Deniz Arslan: ceza ve müşteri kaybı olmasın. İrem Şahin: fazla mesai için bitiş tarihi. Emre Kılıç: önce servis, sonra algoritma. Kurul: büyüme hedefi. Çatışma: kurulun hız isteği ile Emre Bey'in sıralaması. Çözüm: hız depodaki düzenlemeden gelir, yazılım sırası korunur.

Risk Analizi
ModaNet'in ayrılması (orta, çok yüksek): ceza maddeli siparişlere süreli öncelik. Servisin durması (orta, yüksek): 6 haftalık bölme işi hemen başlar, o zamana kadar tepe saat izlemesi. Kemalpaşa ekibinin hazırlıksızlığı (yüksek, orta): iki haftalık eğitim bitmeden kaydırma başlamaz.

Önceliklendirme Modeli
Ölçütler: zamanında teslime etki (%50), hazır olma süresi (%30), sipariş başına maliyet (%20). Sıra: ikinci ayrıştırma hattı, Kemalpaşa'ya kaydırma, servisin bölünmesi, el terminali, rota algoritması.

Kaynak Planı
0-30 gün: ikinci hat (900/gün, 1,1 milyon TL/ay), Kemalpaşa eğitimi. Sahibi İrem Şahin.
30-90 gün: kaydırma (500/gün), servisin bölünmesi (6 hafta). Sahibi Emre Kılıç.
3-12 ay: rota algoritması (600/gün, 2,4 milyon TL). Hat maliyeti algoritma devreye girince azaltılır.

Uzun Vadeli Strateji
Hedef: zamanında teslim 30 günde %87, 90 günde %92, yıl sonunda %95. Fazla mesai 90 günde ayda 400 saatin altına. Yeni müşteri alımı, oran %90'ı geçince tam hızla açılır.`,
    },
  },
};
export default pack;

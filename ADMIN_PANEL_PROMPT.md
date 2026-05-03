# ADMIN PANELİ — Senaryo Oluşturma Sistemi

## ÖN BİLGİ

Bu proje AnalistAkademi (Analistin İş Günü) platformu. Mevcut yapıyı tanıyorsun — daha önce tüm referansları (CLAUDE_DESIGN_BRIEF.md, Stitch tasarımları, PROJE_YOL_HARITASI.md) okudun.

Şimdi admin paneli ekliyoruz. İlk ve en kritik özellik: **adminlerin ve contributor'ların yeni senaryo oluşturup yönetebilmesi.**

### Kesinleşmiş Kararlar

1. **Tema:** Ana site ile aynı — off-white (#FAF8F3) + forest green (#32533B) + terracotta (#C77B5C). Ayrı koyu tema YOK.
2. **Font:** Newsreader (heading) + Inter (body) — ana site ile aynı
3. **İkon:** Lucide — ana site ile aynı
4. **Editör tipi:** Notion-vari blok editör (serbest format, esnek)
5. **Roller:** admin (tam yetki), contributor (senaryo oluştur/düzenle, yayınlayamaz), viewer (sadece okuma)
6. **Auth:** Firebase Auth (zaten kurulu), Firestore'da kullanıcı rolü

---

## GÖREV: Admin Paneli Altyapısı + Senaryo Editörü

Bu büyük bir görev. Adım adım ilerleyeceğiz. Her adımda önce planı söyle, onayımdan sonra implement et.

---

### ADIM 1 — Admin Rota Yapısı ve Auth Guard

**Rota yapısı:**

```
app/admin/layout.tsx              → Admin layout (sidebar + auth guard)
app/admin/page.tsx                → Dashboard
app/admin/senaryolar/page.tsx     → Senaryo listesi
app/admin/senaryolar/yeni/page.tsx → Yeni senaryo oluştur
app/admin/senaryolar/[id]/page.tsx → Senaryo düzenle
app/admin/kullanicilar/page.tsx   → Kullanıcı yönetimi (sadece admin)
```

**Auth guard:**

- `components/admin/AdminGuard.tsx` oluştur
- Firebase Auth ile giriş kontrolü yap
- Firestore'da `users/{uid}` dokümanından `role` alanını oku
- role === "admin" → tam erişim
- role === "contributor" → senaryolar sayfalarına erişim, kullanıcı yönetimi YOK
- role === "viewer" → sadece okuma, düzenleme/oluşturma butonları gizli
- Yetkisiz kullanıcı → anasayfaya redirect

**Admin layout:**

- Sol sidebar (w-64, bg-white, border-right):
  - Üstte: "AnalistAkademi" logo + "Admin" badge (terracotta, küçük)
  - Nav items (Lucide ikon + label):
    - 📊 Dashboard
    - 📝 Senaryolar
    - 👥 Kullanıcılar (sadece admin rolü görür)
    - ← Ana Siteye Dön (link)
  - Altta: giriş yapan kullanıcı avatarı + isim + rol badge + çıkış
- Sağ: main content area (flex-1, bg-[#FAF8F3], p-8)
- Mobilde: sidebar hamburger ile açılır-kapanır

---

### ADIM 2 — Firestore Şeması

**Collection: `scenarios`**

Her senaryo dokümanı:

```typescript
interface Scenario {
  id: string; // auto-generated

  // Genel bilgiler
  title: string; // "Yeni Raporlama Modülü"
  slug: string; // "yeni-raporlama-modulu" (auto-generate from title)
  sector: string; // "Fintech" | "E-ticaret" | "Sağlık Tech" | custom
  company: {
    name: string; // "TechCorp A.Ş."
    size: string; // "500 kişi"
    description: string; // 1-2 cümle şirket tanımı
  };
  description: string; // Senaryo özeti (2-3 cümle)
  thumbnailColor: string; // Kart gradient rengi (hex)
  difficulty: "kolay" | "orta" | "zor";
  estimatedDuration: {
    // Seviye bazlı tahmini süre
    stajyer: number; // dakika
    mid: number;
    senior: number;
  };

  // NPC atamaları
  npcs: ScenarioNPC[];

  // Seviye içerikleri (BLOK EDİTÖR İÇERİĞİ)
  levels: {
    stajyer: LevelContent;
    mid: LevelContent;
    senior: LevelContent;
  };

  // AI Ayarları
  aiConfig: {
    evaluationPrompt: string; // Claude'a gönderilecek değerlendirme system prompt'u
    evaluationCriteria: EvaluationCriterion[];
  };

  // Meta
  status: "draft" | "review" | "published" | "archived";
  createdBy: string; // uid
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt: Timestamp | null;
  version: number; // her kayıtta artar
}

interface ScenarioNPC {
  id: string; // npc referans id
  name: string;
  role: string;
  personality: string; // kısa kişilik tanımı
  tone: string; // iletişim tonu
  typicalPhrases: string[]; // 2-3 örnek replik
  systemPrompt: string; // Gemini'ye gönderilecek karakter prompt'u
  avatar: {
    initials: string; // "AY", "SK"
    color: string; // avatar arka plan rengi
  };
}

interface LevelContent {
  briefing: string; // Gün başı brifing metni
  objective: string; // "Bugünün sonunda X hazırlamalısın"

  // BLOK EDİTÖR İÇERİĞİ — her blok bir timeline olayı
  blocks: TimelineBlock[];

  // Deliverable tanımı
  deliverable: {
    type: "multiple_choice" | "short_text" | "long_text" | "rich_text";
    title: string; // "Öneri Dokümanı Hazırla"
    description: string;
    wordLimit?: { min: number; max: number };
    options?: { label: string; text: string; correct: boolean }[]; // multiple_choice için
    template?: string; // Senior seviye için başlangıç template'i
  };

  pressureEvent: {
    triggerAt: number; // yüzde olarak (%50 = ana görevin yarısında)
    title: string;
    description: string;
    npcId: string; // hangi NPC tetikliyor
    timeLimit: number; // saniye (0 = süresiz)
    options: { label: string; action: string }[];
  };
}

interface TimelineBlock {
  id: string; // unique block id
  type: "email" | "slack_message" | "meeting_request" | "document" | "system_alert" | "task";
  order: number; // sıralama
  triggerDelay: number; // önceki bloktan kaç saniye sonra görünsün (sanal zaman)

  // Block içeriği (type'a göre değişir)
  content: {
    npcId?: string; // hangi NPC'den geliyor
    subject?: string; // email subject
    body: string; // mesaj/doküman içeriği
    attachments?: string[]; // doküman isimleri (simüle)
    priority?: "low" | "medium" | "high" | "urgent";
    requiresResponse?: boolean; // kullanıcının cevap vermesi gerekiyor mu
    responsePrompt?: string; // cevap için yönlendirme
  };
}

interface EvaluationCriterion {
  id: string;
  name: string; // "Analitik Düşünme"
  description: string; // Claude'a açıklama
  weight: number; // 0-100 arası ağırlık
  maxScore: number; // genelde 10
}
```

**Collection: `users`**

```typescript
interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: "admin" | "contributor" | "viewer";
  createdAt: Timestamp;
  lastLogin: Timestamp;
}
```

Bu tipleri `/types/admin.ts` dosyasında tanımla.

---

### ADIM 3 — Dashboard Sayfası (`/admin`)

**Layout:**

- Üstte greeting: "Hoş geldin, [isim]" + bugünün tarihi
- 4 stat kartı (grid-cols-4):
  - Toplam senaryo sayısı (published)
  - Draft'taki senaryolar
  - Toplam oturum sayısı (kullanıcıların oynadığı)
  - Bu hafta yeni oturum
- Altında: son oluşturulan/düzenlenen 5 senaryo (compact table)
- Sağ üst: "+ Yeni Senaryo" terracotta buton

**Stat kartları stili:**

- bg-white, border border-[#E8E2D4], rounded-xl, p-6
- Üstte Lucide ikon (text-[#32533B])
- Büyük sayı (Newsreader 700, text-3xl)
- Küçük etiket (Inter, text-sm, text-[#767676])

---

### ADIM 4 — Senaryo Listesi (`/admin/senaryolar`)

**Üst bar:**

- Sol: "Senaryolar" heading (Newsreader 600) + toplam sayı badge
- Sağ: arama input + filtre dropdown (status: tümü/draft/review/published/archived) + "+ Yeni Senaryo" buton

**Tablo:**

- columns: Başlık | Sektör | Seviyeler | Durum | Son Güncelleme | İşlemler
- Başlık: senaryo adı (tıklanabilir → düzenleme sayfasına git)
- Sektör: badge (fintech=yeşil, e-ticaret=terracotta, sağlık=mavi, custom=gri)
- Seviyeler: 3 küçük daire (dolu = içerik yazılmış, boş = henüz yok). Stajyer/Mid/Senior
- Durum: badge
  - draft → gri bg, "Taslak"
  - review → sarı bg, "İnceleniyor"
  - published → yeşil bg, "Yayında"
  - archived → kırmızı bg, "Arşiv"
- Son güncelleme: relative time ("2 saat önce", "3 gün önce")
- İşlemler: 3-dot menu → Düzenle, Kopyala, Durumu Değiştir, Sil (admin only)

**Tablo stili:**

- bg-white rounded-xl border overflow-hidden
- Header row: bg-[#F2EEE6] text-xs uppercase tracking-wider
- Rows: hover:bg-[#FAF8F3] border-b border-[#E8E2D4]
- Pagination: altta (10 per page)

**Boş state:**

- Henüz senaryo yoksa: büyük ikon + "Henüz senaryo eklenmemiş" + "+ İlk Senaryonu Oluştur" CTA

---

### ADIM 5 — Senaryo Editörü (NOTION-VARİ BLOK EDİTÖR)

**BU ADIM EN KRİTİK.** Notion benzeri bir deneyim kuracağız ama senaryo oluşturmaya özel.

**Rota:** `/admin/senaryolar/yeni` ve `/admin/senaryolar/[id]`

**Sayfa yapısı: Sol panel (sticky sidebar) + Sağ alan (editör)**

#### 5a) Sol Panel — Senaryo Navigasyonu (w-64, sticky)

Senaryo oluşturma adımları listesi:

```
📋 Genel Bilgiler        ← tıkla → sağda o section'a scroll
👥 NPC Kadrosu
📧 Stajyer Seviyesi
   ├─ Brifing
   ├─ Timeline Blokları
   ├─ Deliverable
   └─ Pressure Event
📧 Mid Seviyesi
   ├─ Brifing
   ├─ Timeline Blokları
   ├─ Deliverable
   └─ Pressure Event
📧 Senior Seviyesi
   ├─ Brifing
   ├─ Timeline Blokları
   ├─ Deliverable
   └─ Pressure Event
🤖 AI Ayarları
🔍 Önizleme & Yayınla
```

- Her item'ın yanında tamamlanma durumu: ✅ dolu, ⚠️ eksik, ⬜ boş
- Aktif section highlight (terracotta left border)
- Tıklayınca sağdaki ilgili bölüme smooth scroll

#### 5b) Sağ Alan — Editör İçeriği

Tek uzun sayfa, ama her bölüm ayrı card (bg-white, border, rounded-xl, p-8). Bölümler arası 32px gap.

---

**BÖLÜM 1: Genel Bilgiler**

```
Card: "Genel Bilgiler"

[Input] Senaryo Başlığı (placeholder: "Yeni Raporlama Modülü")
         → slug otomatik oluşsun altında küçük: "slug: yeni-raporlama-modulu"

[Select] Sektör: Fintech | E-ticaret | Sağlık Tech | Eğitim | Lojistik | Diğer
         → "Diğer" seçilirse custom input açılsın

[Textarea] Senaryo Özeti (2-3 cümle, max 300 karakter, karakter sayacı)

--- Şirket Bilgisi (collapsible section) ---
[Input] Şirket Adı (placeholder: "TechCorp A.Ş.")
[Input] Şirket Büyüklüğü (placeholder: "500 kişi")
[Textarea] Şirket Tanımı (1-2 cümle)

--- Zorluk & Süre ---
[Select] Genel Zorluk: Kolay | Orta | Zor
[3 slider/input] Tahmini Süre: Stajyer __ dk | Mid __ dk | Senior __ dk

--- Görsel ---
[Color picker] Thumbnail Gradient Rengi (varsayılan: #32533B)
```

---

**BÖLÜM 2: NPC Kadrosu**

```
Card: "NPC Kadrosu"
Üst: "Bu senaryodaki karakterler" + "+ NPC Ekle" butonu

Her NPC için genişleyebilir/daraltılabilir kart (Accordion):

┌─────────────────────────────────────────┐
│ 🔽 Ahmet Yılmaz — Proje Yöneticisi  [🗑️]│
│─────────────────────────────────────────│
│ [Input] İsim: Ahmet Yılmaz              │
│ [Input] Rol: Proje Yöneticisi            │
│ [Input] Baş Harfler: AY                 │
│ [Color] Avatar Rengi: #32533B            │
│                                          │
│ [Textarea] Kişilik (kısa tanım):        │
│  "Deadline baskısı yüksek, sonuç odaklı"│
│                                          │
│ [Textarea] İletişim Tonu:               │
│  "Direkt, resmi-yarı resmi, aceleci"    │
│                                          │
│ [Tag Input] Tipik Replikler:            │
│  [Bunu bugün halletmeliyiz ×]           │
│  [Senin önerin ne? ×]                   │
│  [+ Yeni replik ekle]                   │
│                                          │
│ [Textarea] AI System Prompt:            │
│  "Sen TechCorp A.Ş.'nin PM'isin.       │
│   Deadline'lar konusunda baskıcısın..." │
│   (5-10 satır, Gemini'ye gönderilecek)  │
│                                          │
│ [📋 Şablondan Yükle] [🔄 AI ile Oluştur]│
└─────────────────────────────────────────┘

"+ NPC Ekle" butonuna basınca:
- Boş NPC kartı ekle (accordion açık)
- VEYA "Mevcut NPC havuzundan seç" modal'ı aç
  → Daha önce oluşturulmuş NPC'lerin listesi
  → Seçince kopyasını bu senaryoya ekler
  → Admin kopyayı senaryoya özel düzenleyebilir

"🔄 AI ile Oluştur" butonuna basınca:
- Modal açılsın: "Bu NPC nasıl biri? Kısaca tarif et"
- Input: "Sabırsız, teknolojiden anlamayan, müşteri tarafı temsil eden biri"
- Gemini API çağrısı → kişilik, ton, replikler, system prompt otomatik doldurulsun
- Admin düzenleyip onaylasın
```

---

**BÖLÜM 3, 4, 5: Seviye İçerikleri (Stajyer / Mid / Senior)**

Her seviye için aynı yapı, farklı tab'da veya ardışık card'larda:

```
Card: "Stajyer Seviyesi" (yanında tamamlanma yüzdesi: %60)

--- Brifing ---
[Textarea] Gün başı brifing metni
  placeholder: "Bugün TechCorp A.Ş.'nin BA ekibinde bir gün geçireceksin..."
  Rich text: bold, italic, link desteği (basit)

[Input] Günün Hedefi
  placeholder: "Paydaşlara verilecek bir öneri dokümanı hazırla"

--- Timeline Blokları (NOTION-VARİ) ---

Burası editörün kalbi. "/" komutu ile yeni blok eklenir.

Her blok bir timeline olayı. Bloklar sürükle-bırak ile sıralanabilir.

[Blok Listesi — sürükle bırak]

┌──────────────────────────────────────────────┐
│ ⠿ 📧 E-POSTA  •  Ahmet (PM)  •  09:15    [🗑️]│
│──────────────────────────────────────────────│
│ Konu: Bugünkü plan nedir?                    │
│ "Merhaba, bugün raporlama modülü ile ilgili  │
│ toplantımız var. Öncesinde durumu..."        │
│ ☐ Cevap gerektirir                          │
│ Gecikme: önceki bloktan 30sn sonra          │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│ ⠿ 💬 SLACK MESAJI  •  Selin (Dev)  •  09:22│
│──────────────────────────────────────────────│
│ "Sprint kapasitesi konusunda konuşmalıyız.   │
│ Bu modül 3 sprint sürer minimum."           │
│ ☐ Cevap gerektirir                          │
│ Gecikme: önceki bloktan 45sn sonra          │
└──────────────────────────────────────────────┘

[+ Blok Ekle] butonuna basınca veya "/" yazınca blok tipi seç:

╔══════════════════════════════════════╗
║  📧 E-posta                         ║
║  💬 Slack Mesajı                     ║
║  📅 Toplantı Talebi                  ║
║  📄 Doküman / Ek                     ║
║  🚨 Sistem Uyarısı                  ║
║  📋 Görev Atama                      ║
╚══════════════════════════════════════╝

Her blok tipi için form alanları:

📧 E-posta bloğu:
  - [Select] NPC: dropdown (bu senaryodaki NPC listesi)
  - [Input] Konu
  - [Textarea] İçerik (Markdown desteği)
  - [Select] Öncelik: düşük | normal | yüksek | acil
  - [Checkbox] Cevap gerektirir
  - [Textarea] Cevap yönlendirmesi (checkbox işaretliyse görünür)
  - [Number] Gecikme (saniye, önceki bloktan sonra)

💬 Slack Mesajı bloğu:
  - [Select] NPC
  - [Textarea] Mesaj
  - [Checkbox] Cevap gerektirir
  - [Number] Gecikme

📅 Toplantı Talebi:
  - [Select] NPC (toplantıyı isteyen)
  - [Input] Toplantı konusu
  - [Textarea] Açıklama
  - [Input] Önerilen saat
  - [Number] Gecikme

📄 Doküman:
  - [Input] Doküman adı
  - [Textarea] Doküman içeriği (veya özeti)
  - [Select] Doküman tipi: Rapor | Tablo | Grafik | E-posta zinciri
  - [Number] Gecikme

🚨 Sistem Uyarısı:
  - [Input] Uyarı başlığı
  - [Textarea] Açıklama
  - [Select] Seviye: info | warning | critical
  - [Number] Gecikme

📋 Görev Atama:
  - [Input] Görev başlığı
  - [Textarea] Görev açıklaması
  - [Select] Öncelik: düşük | normal | yüksek | acil
  - [Input] Deadline (sanal saat)
  - [Number] Gecikme

--- Deliverable (Beklenen Çıktı) ---

[Select] Çıktı Tipi:
  - Çoktan seçmeli (stajyer için uygun)
  - Kısa metin (mid için uygun)
  - Uzun metin (mid-senior)
  - Rich text / döküman (senior)

[Input] Başlık: "Öneri Dokümanı Hazırla"
[Textarea] Açıklama

Çıktı tipine göre ek alanlar:
  Çoktan seçmeli → seçenek listesi (label + text + correct boolean)
  Kısa/Uzun metin → min/max kelime limiti
  Rich text → başlangıç template'i (textarea, placeholder metni)

--- Pressure Event (Baskı Olayı) ---

[Slider] Tetiklenme zamanı: ana görevin %__'inde (default: 50)
[Input] Başlık: "Hakan Bey aradı"
[Textarea] Açıklama
[Select] Tetikleyen NPC
[Number] Süre limiti (saniye, 0 = süresiz)

Seçenekler listesi:
  [Input] Seçenek 1 etiketi + aksiyonu
  [Input] Seçenek 2 etiketi + aksiyonu
  [+ Seçenek Ekle]
```

---

**BÖLÜM 6: AI Ayarları**

```
Card: "AI Ayarları"

--- Değerlendirme System Prompt'u ---
[Textarea] (büyük, min-h-[200px])
  placeholder: "Sen bir kıdemli iş analisti eğitmensin.
  Kullanıcının bu senaryodaki performansını değerlendir.
  Aşağıdaki kriterlere göre 1-10 arası puan ver..."

[💡 Öneri] Butonu: Gemini ile otomatik prompt önerisi oluştur
  (senaryo başlığı + NPC'ler + deliverable bilgisinden)

--- Değerlendirme Kriterleri ---
Kriter listesi (sürükle-bırak sıralama):

┌──────────────────────────────────────────┐
│ ⠿ Analitik Düşünme         Ağırlık: 25  │
│   "Sorunları parçalara ayırma..."     [🗑️]│
├──────────────────────────────────────────┤
│ ⠿ Paydaş Yönetimi          Ağırlık: 25  │
│   "Farklı paydaşlarla iletişim..."   [🗑️]│
├──────────────────────────────────────────┤
│ ⠿ Önceliklendirme           Ağırlık: 20  │
│   "Acil vs önemli ayrımı..."         [🗑️]│
├──────────────────────────────────────────┤
│ ⠿ İletişim Kalitesi         Ağırlık: 15  │
│   "Yazılı iletişimde netlik..."      [🗑️]│
├──────────────────────────────────────────┤
│ ⠿ Zaman Yönetimi            Ağırlık: 15  │
│   "Deadline'lara uyum..."            [🗑️]│
└──────────────────────────────────────────┘

[+ Kriter Ekle]

Toplam ağırlık göstergesi: 100/100 ✅ (100 değilse uyarı ver)
Her kriter: [Input] isim + [Textarea] açıklama + [Number] ağırlık (0-100) + [Number] max puan
```

---

**BÖLÜM 7: Önizleme & Yayınla**

```
Card: "Önizleme & Yayınla"

--- Tamamlanma Kontrolü ---
Checklist (otomatik hesaplanır):

✅ Genel bilgiler dolduruldu
✅ En az 2 NPC eklendi
⚠️ Stajyer seviyesi: 3/5 blok dolu, deliverable eksik
✅ Mid seviyesi tamamlandı
⚠️ Senior seviyesi: pressure event eksik
✅ AI ayarları tamamlandı
⚠️ Değerlendirme kriterleri ağırlık toplamı: 85/100

Toplam: %78 tamamlandı

--- Önizleme ---
[Buton] "Stajyer Önizle" → yeni sekmede simülasyon sayfası açılır (preview mode, kaydetmez)
[Buton] "Mid Önizle"
[Buton] "Senior Önizle"

--- Durum Değiştir ---
[Select] Durum: Draft | İnceleniyor | Yayında | Arşiv

- contributor rolü: sadece Draft → İnceleniyor geçişi yapabilir
- admin rolü: tüm geçişleri yapabilir
- Yayında'ya geçiş: tamamlanma %100 olmalı, yoksa uyarı modal'ı göster

[Buton] "Kaydet" (her zaman aktif, draft olarak kaydeder)
[Buton] "Yayınla" (sadece admin, tamamlanma %100 ise aktif)
```

---

### ADIM 6 — Component Mimarisi

Bu editör için oluşturulacak componentler:

```
components/admin/
├── AdminGuard.tsx              → Auth + rol kontrolü
├── AdminSidebar.tsx            → Sol sidebar navigasyon
├── AdminHeader.tsx             → Üst bar (sayfa başlığı + aksiyonlar)
│
├── dashboard/
│   ├── StatCard.tsx            → İstatistik kartı
│   └── RecentScenarios.tsx     → Son senaryolar tablosu
│
├── scenarios/
│   ├── ScenarioTable.tsx       → Senaryo listesi tablosu
│   ├── ScenarioFilters.tsx     → Arama + filtre bar
│   ├── StatusBadge.tsx         → Durum badge'i
│   │
│   ├── editor/
│   │   ├── ScenarioEditor.tsx       → Ana editör wrapper
│   │   ├── EditorSidebar.tsx        → Sol adım navigasyonu
│   │   ├── GeneralInfoSection.tsx   → Genel bilgiler bölümü
│   │   ├── NPCSection.tsx           → NPC kadrosu bölümü
│   │   ├── NPCCard.tsx              → Tek NPC accordion kartı
│   │   ├── NPCPoolModal.tsx         → Mevcut NPC havuzundan seç
│   │   ├── LevelEditor.tsx          → Tek seviye editörü (stajyer/mid/senior)
│   │   ├── TimelineBlockList.tsx    → Blok listesi (sürükle-bırak)
│   │   ├── TimelineBlock.tsx        → Tek blok kartı
│   │   ├── BlockTypeSelector.tsx    → "/" menüsü (blok tipi seç)
│   │   ├── blocks/
│   │   │   ├── EmailBlock.tsx
│   │   │   ├── SlackBlock.tsx
│   │   │   ├── MeetingBlock.tsx
│   │   │   ├── DocumentBlock.tsx
│   │   │   ├── AlertBlock.tsx
│   │   │   └── TaskBlock.tsx
│   │   ├── DeliverableEditor.tsx    → Beklenen çıktı editörü
│   │   ├── PressureEventEditor.tsx  → Baskı olayı editörü
│   │   ├── AIConfigSection.tsx      → AI ayarları bölümü
│   │   ├── CriteriaList.tsx         → Değerlendirme kriterleri listesi
│   │   ├── PreviewSection.tsx       → Önizleme & yayınla bölümü
│   │   └── CompletionChecklist.tsx  → Tamamlanma kontrol listesi
│   │
│   └── ScenarioActions.tsx     → Kaydet/Yayınla/Sil butonları (sticky footer)
│
└── users/
    ├── UserTable.tsx           → Kullanıcı listesi
    └── RoleBadge.tsx           → Rol badge'i
```

---

### ADIM 7 — Sürükle-Bırak & Notion-vari UX Detayları

**Timeline blokları için sürükle-bırak:**

- @dnd-kit/core + @dnd-kit/sortable kullan (lightweight, React-native)
- Her blok solunda ⠿ (grip handle) ikonu
- Drag sırasında: blok hafif transparan + mavi border
- Drop sırasında: smooth reorder animasyonu
- Sıralama değişince `order` field'ları otomatik güncelle

**"/" komutu ile blok ekleme:**

- Timeline blok listesinin altında veya herhangi iki blok arasında "/" yazınca
- Küçük floating dropdown açılsın (BlockTypeSelector)
- 6 blok tipi: emoji + isim + 1 cümle açıklama
- Tıklayınca o tipte boş blok eklensin, odak yeni bloğa geçsin

**Blok daraltma/genişletme:**

- Her blok başlığa tıklayınca daraltılabilir (sadece başlık + NPC + tip görünür)
- Genişleyince tüm form alanları görünür
- Varsayılan: yeni eklenen blok açık, diğerleri daraltılmış

**Auto-save:**

- Her 30 saniyede otomatik kaydet (Firestore'a draft olarak)
- Sağ üstte küçük indicator: "Kaydedildi • 14:23" veya "Kaydediliyor..."
- Ctrl+S / Cmd+S ile manuel kaydetme
- Sayfa kapatılırken kaydedilmemiş değişiklik varsa uyarı

**NPC AI ile oluşturma:**

- "🔄 AI ile Oluştur" butonuna basınca küçük modal
- Textarea: "Bu karakter nasıl biri? (örn: sabırsız müşteri, teknik lider...)"
- "Oluştur" butonu → Gemini API çağrısı → /api/admin/generate-npc endpoint'i
- Dönen JSON: name, role, personality, tone, typicalPhrases, systemPrompt
- Otomatik doldur, admin düzenleyip onaylasın

---

### ADIM 8 — API Rotaları

```
app/api/admin/scenarios/route.ts
  GET  → Senaryo listesi (Firestore query, filtre + pagination)
  POST → Yeni senaryo oluştur (draft)

app/api/admin/scenarios/[id]/route.ts
  GET    → Tek senaryo detay
  PUT    → Senaryo güncelle
  DELETE → Senaryo sil (soft delete → archived)

app/api/admin/scenarios/[id]/publish/route.ts
  POST → Senaryo yayınla (completeness check + status = published)

app/api/admin/generate-npc/route.ts
  POST → Gemini ile NPC karakter oluştur
  Body: { description: string }
  Return: { name, role, personality, tone, typicalPhrases, systemPrompt }

app/api/admin/generate-evaluation-prompt/route.ts
  POST → Gemini ile değerlendirme prompt'u öner
  Body: { scenarioTitle, npcs, deliverable }
  Return: { prompt: string }

app/api/admin/users/route.ts
  GET  → Kullanıcı listesi (admin only)
  PUT  → Kullanıcı rolünü güncelle
```

Tüm admin API rotalarında:

- Firebase Auth token doğrulama (Authorization header)
- Rol kontrolü (admin veya contributor)
- Rate limiting

---

## KESİNLİKLE YAPILMAYACAKLAR

1. Ana sitenin sayfalarına DOKUNMA (app/page.tsx, components/marketing/ vb.)
2. Mevcut /lib/ai/ dosyalarını DEĞİŞTİRME
3. Mevcut /scenarios/ JSON dosyalarını SİLME (Firestore'a migration sonra yapılacak)
4. Dark mode EKLEME — sadece light mode (ana site ile tutarlı)
5. Tailwind config'deki mevcut renk token'larını DEĞİŞTİRME
6. Karmaşık state management kütüphanesi EKLEME — Zustand zaten varsa onu kullan, yoksa React Context yeterli
7. next/image yerine img KULLANMA
8. Material Symbols veya başka ikon kütüphanesi EKLEME — sadece Lucide

---

## ÇALIŞMA PLANI

Bu çok büyük bir görev. Şu sırayla adım adım ilerle:

1. **Types + Firestore şeması** → /types/admin.ts oluştur → COMMIT
2. **Admin layout + auth guard + sidebar** → COMMIT
3. **Dashboard sayfası** (stat kartları + son senaryolar) → COMMIT
4. **Senaryo listesi sayfası** (tablo + filtre + boş state) → COMMIT
5. **Senaryo editörü: Genel Bilgiler + NPC bölümü** → COMMIT
6. **Senaryo editörü: Timeline blok sistemi** (sürükle-bırak + "/" menü + 6 blok tipi) → COMMIT
7. **Senaryo editörü: Deliverable + Pressure Event** → COMMIT
8. **Senaryo editörü: AI Ayarları + Değerlendirme kriterleri** → COMMIT
9. **Önizleme + Yayınla + Auto-save** → COMMIT
10. **API rotaları** (CRUD + AI generation + publish) → COMMIT
11. **Kullanıcı yönetimi sayfası** (admin only) → COMMIT

Her adımda önce planı söyle, onayımdan sonra implement et. İlk adımdan başla.

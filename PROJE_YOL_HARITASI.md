# Analistin İş Günü — Geliştirme Yol Haritası

> **Proje:** İş Analisti Simülasyon Platformu  
> **Stack:** Next.js 14 (App Router) + TypeScript + Tailwind + Firebase  
> **AI:** Hibrit — Gemini 2.0 Flash (NPC'ler) + Claude Sonnet 4 (Değerlendirme)  
> **Kapsam:** 3 Senaryo × 3 Seviye = 9 farklı deneyim  
> **MVP Sayfaları:** Anasayfa, Hakkımızda, Simülasyon  
> **Geliştirme Aracı:** Antigravity üzerinden Claude Code

---

## 📋 Genel Çalışma Prensipleri (Her Fazda Geçerli)

- Her faz sonunda GitHub'a commit at, anlamlı commit mesajı yaz
- "Kesinlikle dokunma" kısıtları her promptta net olarak belirt: Firebase config, auth dosyaları, .env, mevcut çalışan modüller
- Tek seferde tek görev ver, batch'le ama içerik karıştırma
- Dosya değişikliklerinde satır numarası kullan, token tasarrufu için
- Her faz başında o fazın amacını ve dokunulacak/dokunulmayacak alanları net yaz
- Faz tamamlandığında manuel test yap, sonra bir sonraki faza geç

---

## 🏗️ FAZ 1 — Proje Kurulumu & Temel Altyapı

**Hedef:** Boş ama sağlam bir Next.js iskeleti, design system tokens, klasör yapısı.

**Süre tahmini:** 2-3 gün

### Yapılacaklar

- Next.js 14 App Router + TypeScript + Tailwind kurulumu
- ESLint + Prettier + Husky pre-commit hook
- Firebase projesi oluştur (şimdilik sadece kurulum, kullanmıyoruz)
- Vercel'e bağla, custom domain ayarla
- Tailwind config: dark theme renk paleti (deep navy + amber + slate)
- Typography scale (Inter veya Manrope font)
- shadcn/ui kurulumu, base componentler
- Klasör yapısı:
  ```
  /app
    /(marketing)
      /page.tsx          → Anasayfa
      /hakkimizda
    /simulasyon
  /components
    /ui                  → shadcn componentleri
    /layout              → Navbar, Footer
    /shared              → Reusable parçalar
  /lib
    /ai                  → Gemini & Claude entegrasyonları
    /firebase
    /utils
  /scenarios             → 3 senaryo JSON dosyası
  /lib/npcs              → 4 NPC karakter dosyası
  /types
  /public
  ```
- `.env.example` dosyası
- `README.md` projeyi tanıtan
- Root layout: navbar (3 link) + footer iskeleti

### Claude Code Prompt Örnekleri

```
Boş bir Next.js 14 projesinde TypeScript ve Tailwind ile temel kurulumu yap.
- App Router kullan
- shadcn/ui kur, button, card, input, modal, badge componentlerini ekle
- Tailwind config'e dark theme renk paleti ekle:
  primary: deep navy (#0A1628), accent: amber (#F59E0B), slate tonları
- Inter fontunu Google Fonts'tan yükle, body'e uygula
- Klasör yapısını yukarıda verdiğim şekilde oluştur, her klasöre placeholder index dosyası koy
- KESİNLİKLE .env oluşturma, sadece .env.example yaz
```

### Faz Tamamlama Kriterleri

- [x] `npm run dev` çalışıyor
- [x] Anasayfa rotası açılıyor (boş da olsa)
- [x] Tailwind dark theme tokenları kullanılabiliyor
- [x] shadcn componentleri import edilebiliyor
- [x] Vercel'de deploy başarılı
- [x] GitHub'a ilk commit atıldı

---

## 📜 FAZ 2 — İçerik Mimarisi & Senaryo Kurgusu

**Hedef:** 9 farklı deneyimin (3 senaryo × 3 seviye) içerik dosyalarını ve NPC karakterlerini hazırla. Bu faz **kod yazmadan, içerik üreterek** geçer.

**Süre tahmini:** 3-4 gün

### Yapılacaklar

#### 1. Senaryo JSON şeması tanımla (`/types/scenario.ts`)
```typescript
type Scenario = {
  id: string;
  title: string;
  company: { name: string; sector: string; size: string };
  description: string;
  difficulty_levels: {
    stajyer: ScenarioLevel;
    mid: ScenarioLevel;
    senior: ScenarioLevel;
  };
  npcs: NPCId[];
};

type ScenarioLevel = {
  morning_emails: Email[];
  main_task: Task;
  pressure_event: PressureEvent;
  deliverable: DeliverableSpec;
  duration_minutes: number;
};
```

#### 2. 3 Senaryo dosyası yaz (`/scenarios/`)
- `fintech-reporting.json` — Fintech, yeni raporlama modülü
- `ecommerce-returns.json` — E-ticaret, sipariş iade süreci yenileme
- `health-appointment.json` — Sağlık tech, randevu sistemi entegrasyonu

Her senaryo için 3 seviye varyasyonu yaz:
- **Stajyer:** 3 sabah maili, çoktan seçmeli kararlar, basit deliverable
- **Mid:** 4 sabah maili, serbest metin analiz (200-500 kelime), kısa rapor
- **Senior:** 5+ sabah maili, çoklu paydaş çatışması, tam deliverable (BRD/user story/süreç akışı)

#### 3. NPC karakter dosyaları (`/lib/npcs/`)
- `ahmet-pm.ts` — PM, deadline baskısı, hızlı karar bekler
- `selin-dev.ts` — Senior developer, teknik kısıtları savunur, scope creep'e karşı
- `mert-data.ts` — Data analyst, sayılarla konuşur
- `hakan-musteri.ts` — Müşteri temsilcisi, sabırsız, ters, duygusal

Her NPC dosyası:
```typescript
{
  id: 'ahmet-pm',
  name: 'Ahmet Yılmaz',
  role: 'Proje Yöneticisi',
  avatar: '/npcs/ahmet.png',
  personality: 'Deadline baskısı yüksek, sonuç odaklı, kısa mesaj atar',
  tone: 'Direkt, resmi-yarı resmi karışık, acelesi vardır',
  typical_phrases: ['Bunu bugün halletmemiz lazım', 'Senin önerin ne?'],
  system_prompt: '...' // Gemini'ye gönderilecek karakter promptu
}
```

#### 4. Pressure event havuzu (`/scenarios/pressure-events.ts`)
- Angry client mail (3 varyant)
- Scope change isteği (3 varyant)
- Technical blocker (3 varyant)

### Claude Code Prompt Örnekleri

```
/types/scenario.ts dosyasını şu şemayla oluştur: [şema buraya]

Sonra /scenarios/fintech-reporting.json dosyasında 3 seviyeli senaryo yaz:
- Şirket: TechCorp A.Ş., 500 kişilik fintech
- Konu: Yatırım danışmanları yeni raporlama dashboard'u istiyor, dev kapasite yok
- Stajyer seviyesi: 3 sabah maili (Ahmet, Selin, Hakan Bey), 4 çoktan seçmeli karar
- Mid seviyesi: 4 mail + 1 toplantı talebi, serbest metin gereksinim özeti yazma
- Senior seviyesi: 5 mail + paydaş çatışması, tam BRD + user story + risk analizi

KESİNLİKLE kod yazma, sadece JSON content üret. Türkçe yaz, gerçek BA terminolojisi kullan.
```

### Faz Tamamlama Kriterleri

- [x] 3 senaryo JSON dosyası tamamlandı (her biri 3 seviyeli)
- [x] 4 NPC karakter dosyası hazır
- [x] Pressure event havuzu (9 varyant) yazıldı
- [x] TypeScript tipleri tanımlandı
- [x] İçerikler manuel review'dan geçti, BA terminolojisi doğru

---

## 🤖 FAZ 3 — AI Entegrasyon Katmanı

**Hedef:** Gemini ve Claude API'lerini soyutlayan helper layer kur. Henüz UI yok, sadece backend logic.

**Süre tahmini:** 2-3 gün

### Yapılacaklar

#### 1. Gemini entegrasyonu (`/lib/ai/gemini.ts`)
- API key environment variable'dan oku
- `generateNPCResponse(npc, context, userMessage)` fonksiyonu
- System prompt builder: NPC karakteri + senaryo bağlamı + konuşma geçmişi
- Streaming support (NPC mesajları yazılıyor efekti için)
- Error handling + retry logic

#### 2. Claude entegrasyonu (`/lib/ai/claude.ts`)
- `evaluateDeliverable(scenario, level, deliverable)` fonksiyonu
- Sistem promptu: değerlendirme kriterleri + 4 metrik tanımı
- JSON output zorla:
  ```json
  {
    "metrics": { "analitik": 8, "paydas": 6, "oncelik": 7, "iletisim": 9 },
    "overall_feedback": "...",
    "strengths": ["..."],
    "improvements": ["..."],
    "key_insights": ["..."]
  }
  ```
- Token limiti, maliyet logging

#### 3. Cache layer (`/lib/ai/cache.ts`)
- LRU cache veya Firestore tabanlı cache
- Aynı senaryo+seviye+input kombinasyonunda tekrar çağrı yapma
- Geliştirme modunda mock response dön

#### 4. Prompt template'leri (`/lib/ai/prompts.ts`)
- `buildNPCPrompt(npc, scenario, conversationHistory)`
- `buildEvaluationPrompt(scenario, level, deliverable, userActions)`
- Versiyon takibi (prompt değişince A/B test yapabilmek için)

#### 5. API rotaları (`/app/api/`)
- `POST /api/npc/respond` — NPC mesaj üret
- `POST /api/evaluate` — Deliverable değerlendir
- Rate limiting (kullanıcı başına saatte X istek)

### Claude Code Prompt Örnekleri

```
/lib/ai/gemini.ts dosyasını oluştur.
- @google/generative-ai paketini kullan
- generateNPCResponse fonksiyonu: parametreler (npcId, scenarioContext, conversationHistory, userMessage)
- Önce /lib/npcs/[npcId].ts dosyasından karakteri yükle
- System prompt'u buildNPCPrompt ile oluştur
- Gemini 2.0 Flash modelini kullan
- Streaming response döndür
- Error handling: API key yoksa, rate limit yenirse, network hatasında

KESİNLİKLE .env.local oluşturma, GEMINI_API_KEY'in var olduğunu varsay.
KESİNLİKLE /lib/firebase'e dokunma.
```

### Faz Tamamlama Kriterleri

- [x] Gemini ile basit NPC mesajı test üretildi (terminal'de)
- [x] Claude ile dummy deliverable değerlendirildi (JSON output geliyor)
- [x] API rotaları Postman/Thunder Client ile test edildi
- [x] Cache çalışıyor (aynı input → 2. çağrıda API'ye gitmiyor)
- [x] Maliyet log'u tutuluyor

---

## 🏠 FAZ 4 — Anasayfa

**Hedef:** Konseptin satıldığı, simülasyona yönlendiren landing page.

**Süre tahmini:** 3-4 gün

### Yapılacaklar

#### 1. Hero section
- Başlık: "İş Analistinin Bir Gününü Yaşa"
- Alt başlık: "Gerçek paydaşlarla, gerçek baskıyla, gerçek kararlarla."
- 2 CTA: "Simülasyona Başla" (primary) + "Nasıl Çalışır?" (scroll)
- Background: subtle animated gradient veya office mockup illüstrasyon
- Sosyal kanıt placeholder: "X kişi denedi" (şimdilik static)

#### 2. "Nasıl Çalışır?" section
- 3 panelli arayüz mockup (SVG ile çiz)
- 3 adımlı süreç görseli: Senaryo Seç → Bir Gün Yaşa → Performansını Gör
- Scroll-triggered reveal animasyonları (framer-motion)

#### 3. Senaryolar tanıtım kartı
- 3 senaryo kartı: Fintech, E-ticaret, Sağlık Tech
- Her kart: sektör ikonu + başlık + 1-2 satır özet + zorluk göstergesi

#### 4. NPC tanıtım kartları
- 4 NPC kartı (Ahmet, Selin, Mert, Hakan Bey)
- Avatar + isim + rol + tipik replik
- Hover'da kişilik detayı (flip card efekti)

#### 5. Seviye sistemi tanıtımı
- 3 seviye kartı: Stajyer (rehberli), Mid (serbest), Senior (tam simülasyon)
- Her seviye için: hedef kitle + ne öğretir + örnek deliverable

#### 6. "Kimler için" section
- Bilişim/Endüstri Mühendisliği öğrencileri
- Junior BA'lar (kendini test etmek isteyen)
- Kariyer değiştirenler

#### 7. FAQ section
- 5-6 soru: "Ücretli mi?", "Ne kadar sürer?", "Sertifika var mı?", "Mobil çalışır mı?", "Yeniden yapılabilir mi?", "Hangi sektörler var?"
- Accordion component

#### 8. Footer
- mulakatsorulari.com.tr ekosistem linki
- Sosyal medya
- İletişim
- Telif & gizlilik linkleri

### Claude Code Prompt Örnekleri

```
/app/(marketing)/page.tsx dosyasında anasayfayı oluştur.
- Hero section: başlık "İş Analistinin Bir Gününü Yaşa", 2 CTA buton
- "Nasıl Çalışır?" 3 adımlı bölüm
- 3 senaryo kartı (fintech, e-ticaret, sağlık tech)
- 4 NPC kartı (flip card efektli)
- 3 seviye kartı
- FAQ accordion
- Tüm sectionlar arasında 80-120px padding
- Mobil responsive
- Animasyonlar için framer-motion kullan, scroll-triggered

KESİNLİKLE /app/simulasyon/ dizinine dokunma.
KESİNLİKLE NPC ve senaryo dosyalarındaki içeriği değiştirme, sadece import et.
```

### Faz Tamamlama Kriterleri

- [x] Anasayfa tüm section'lar dolu
- [x] Mobile responsive test edildi
- [x] Animasyonlar pürüzsüz çalışıyor
- [x] Lighthouse skoru 90+ (performance)
- [x] CTA'lar doğru rotalara gidiyor

---

## 📖 FAZ 5 — Hakkımızda Sayfası

**Hedef:** Projenin hikayesi, felsefesi ve ekibi tanıtılır.

**Süre tahmini:** 1-2 gün

### Yapılacaklar

#### 1. Hero / intro
- "Neden bu platform?" başlığı
- 2-3 cümlelik özet

#### 2. Misyon section
- Ana misyon: BA mesleğine doğru hazırlık
- "Neden mevcut kaynaklar yetmiyor" argümanı

#### 3. Felsefe section
- Vurgulu alıntı: **"Doğru cevabı buldurmak değil, düşünme biçimini ortaya çıkarmak"**
- Bu felsefenin platforma nasıl yansıdığı (3-4 madde)

#### 4. Hikaye section
- Nasıl başladı, neden bu konsept
- mulakatsorulari.com.tr ekosistemine bağlanışı

#### 5. Ekip kartları
- Barış Ceylan (kurucu/geliştirici) + LinkedIn
- İsmail Tayşi (fikir/kaynaklar) + LinkedIn
- Yaren Yurdakul (analiz) + LinkedIn
- Her kart: foto + isim + rol + 1-2 cümle bio

#### 6. Ekosistem section
- mulakatsorulari.com.tr nedir, ne ilişkisi var
- Diğer projeler (varsa)

#### 7. İletişim
- Basit form: isim + email + mesaj
- Şimdilik email gönderme yok, formspree veya Firebase'e kaydet (sonra eklenecek)

### Claude Code Prompt Örnekleri

```
/app/(marketing)/hakkimizda/page.tsx dosyasını oluştur.
- Misyon, felsefe, hikaye, ekip, ekosistem, iletişim section'ları
- Felsefe section'ında büyük blockquote: "Doğru cevabı buldurmak değil, düşünme biçimini ortaya çıkarmak"
- 3 ekip üyesi kartı (Barış, İsmail, Yaren)
- İletişim formu (sadece UI, şimdilik submit yok)
- Anasayfayla aynı tipografi ve renk paletini kullan

KESİNLİKLE yeni component yaratma, mevcut /components/ui kütüphanesini kullan.
```

### Faz Tamamlama Kriterleri

- [x] Tüm section'lar dolu
- [x] Ekip fotoları placeholder olarak konuldu (gerçek fotolar sonra)
- [x] Mobil responsive

---

## 🎮 FAZ 6 — Simülasyon Sayfası: Onboarding & Layout

**Hedef:** Kullanıcı simülasyona girdiğinde senaryo+seviye seçimi yapar, ardından 3 panelli ana arayüz açılır (henüz boş, sadece iskelet).

**Süre tahmini:** 4-5 gün

### Yapılacaklar

#### 1. Onboarding flow
- `/simulasyon` → senaryo seçim ekranı (3 kart)
- `/simulasyon/[scenarioId]` → seviye seçim ekranı (3 kart, açıklamalı)
- `/simulasyon/[scenarioId]/[level]/intro` → intro screen (NPC'ler tanıtılır, hedef anlatılır, "Hazır mısın?")
- `/simulasyon/[scenarioId]/[level]/play` → ana 3 panelli arayüz

#### 2. State management (Zustand)
- `useSimulationStore`:
  - currentScenario, currentLevel
  - emails, activeTask, pressureEvent
  - userActions log
  - scores (4 metrik)
  - simulationTime (sanal saat)
  - status (idle/playing/completed)
- Persist to sessionStorage

#### 3. 3-panel layout (`/components/simulation/`)
- `<SimulationLayout>` wrapper
- `<InboxPanel>` — sol, 320px sabit genişlik
- `<TaskPanel>` — orta, flex-1
- `<ScorePanel>` — sağ, 320px sabit genişlik
- Üst bar: gün saati, ilerleme, "Çık" butonu
- Mobilde: tab geçişli tek panel

#### 4. Inbox panel iskeleti
- E-posta listesi (placeholder data ile)
- Okunmamış badge
- Aktif konuşma alanı
- Yeni mesaj notification animasyonu

#### 5. Task panel iskeleti
- Task header (başlık + öncelik + deadline)
- İçerik alanı (sekmeler: Brief, Dokümanlar, Yazma alanı)
- Action butonları

#### 6. Score panel iskeleti
- 4 metrik gauge (radial progress)
- Live feedback feed
- Gün saati + ilerleme bar

### Claude Code Prompt Örnekleri

```
/app/simulasyon/page.tsx dosyasında senaryo seçim ekranını oluştur.
- 3 senaryo kartı (içerik /scenarios/ klasöründen oku)
- Her kart tıklanınca /simulasyon/[scenarioId] rotasına git
- Üst bar: "Hangi senaryo ile başlamak istersin?" başlığı

Sonra /app/simulasyon/[scenarioId]/page.tsx için seviye seçim ekranı:
- 3 seviye kartı (stajyer, mid, senior)
- Her kart açıklamalı (ne yapacaksın, ne öğreneceksin)
- Tıklanınca /simulasyon/[scenarioId]/[level]/intro rotasına git

KESİNLİKLE simülasyon ana ekranını (play sayfası) bu fazda yapma, sadece routing kur.
KESİNLİKLE Zustand store'u henüz logic ile doldurma, sadece şemayı oluştur.
```

### Faz Tamamlama Kriterleri

- [x] 4 sayfa rotası açılıyor (senaryo, seviye, intro, play)
- [x] 3 panelli layout iskelet halinde duruyor
- [x] Zustand store şeması hazır
- [x] Mobilde panel tab geçişi çalışıyor
- [x] Henüz hiçbir AI çağrısı yok, sadece mock data

---

## ⚙️ FAZ 7 — Simülasyon Sayfası: Mekanikler & AI Entegrasyon

**Hedef:** Simülasyonun gerçekten "çalışır" hali. Mesajlar gelir, kullanıcı cevaplar, görevler ilerler, pressure event tetiklenir, deliverable submit edilince Claude değerlendirir.

**Süre tahmini:** 7-10 gün

### Yapılacaklar

#### 1. Senaryo akış motoru (`/lib/simulation/engine.ts`)
- Senaryo başlatıldığında morning_emails sırayla yayınla (zamanla)
- Belirli aşamada pressure_event tetikle (örn. ana görevin %50'sinde)
- Kullanıcı aksiyonları log'la
- Sanal saat ilerlet (her dakika gerçek zamanda X saat sanal)

#### 2. Mesajlaşma sistemi
- Inbox'a yeni mesaj geldiğinde notification + sound (opsiyonel)
- Kullanıcı NPC'ye cevap yazınca Gemini'ye gönder, NPC karakteristik cevap dönsün
- Konuşma thread'i (devam eden diyaloglar)
- Mesaj tipleri: email, slack-vari instant message, toplantı talebi

#### 3. Görev sistemi
- Seviyeye göre input tipi:
  - **Stajyer:** Çoktan seçmeli butonlar (`<MultipleChoiceTask>`)
  - **Mid:** Textarea + min/max kelime sayısı (`<FreeTextTask>`)
  - **Senior:** Rich text editor (Tiptap) + template (`<DeliverableEditor>`)
- Otomatik kaydet (sessionStorage'a draft, opsiyonel Firestore)
- Submit butonu → değerlendirme tetikler

#### 4. Pressure event sistemi
- Belirlenen aşamada otomatik tetikle
- Modal popup veya animasyonlu mesaj
- Kullanıcının önceliklerini yeniden değerlendirmesini gerektir
- Log'a "pressure_handled" işle

#### 5. Skor & feedback sistemi
- Her aksiyon sonrası mini feedback (sağ panelde scroll'lu feed)
- Live skor güncelleme (yumuşak animasyon)
- 4 metrik: Analitik, Paydaş Yönetimi, Önceliklendirme, İletişim

#### 6. Final değerlendirme
- Kullanıcı submit edince:
  - Tüm aksiyonları + deliverable'ı Claude'a gönder
  - Loading screen (10-15 saniye sürebilir)
  - Sonuç sayfasına yönlendir

#### 7. Sonuç sayfası (`/simulasyon/[scenarioId]/[level]/sonuc`)
- 4 metrik radar chart (recharts)
- Genel skor + harf notu (A/B/C/D)
- Detaylı feedback (Claude'dan gelen)
- Güçlü yanlar + geliştirilecek alanlar
- "Tekrar dene" / "Başka senaryo" / "Paylaş" CTA'ları
- LinkedIn paylaşım PNG export'u

### Claude Code Prompt Örnekleri

```
/lib/simulation/engine.ts dosyasında senaryo akış motorunu oluştur.
- startSimulation(scenarioId, level) fonksiyonu
- Morning emails'i sırayla yayınla (her biri arasında 30-60 saniye sanal süre)
- Sanal saat: gerçek 1 dakika = sanal 30 dakika
- pressure_event'i, kullanıcı ana görevin %50'sini tamamladığında tetikle
- Tüm state Zustand store'a yazılsın

Sonra /components/simulation/InboxPanel.tsx'i implement et.
- Engine'den gelen mesajları göster
- Mesaja tıklayınca thread aç
- Cevap yazma alanı → /api/npc/respond endpoint'ine POST at
- NPC cevabı geldiğinde inbox'a ekle

KESİNLİKLE /lib/ai/gemini.ts ve /lib/ai/claude.ts dosyalarına dokunma, sadece çağır.
KESİNLİKLE değerlendirme logic'ini bu fazda yazma, FAZ 7'nin son adımında.
```

### Faz Tamamlama Kriterleri

- [x] 1 senaryo + 1 seviye baştan sona oynanabiliyor (mid + fintech öneri)
- [x] NPC'ler karakteristik cevaplar veriyor
- [x] Pressure event doğru zamanda tetikleniyor
- [x] Submit edince Claude değerlendiriyor, sonuç sayfası açılıyor
- [x] Tüm 9 kombinasyon (3 senaryo × 3 seviye) test edildi
- [x] API maliyet log'u: ortalama bir oturum X token tüketiyor

---

## ✨ FAZ 8 — Polish, SEO & Launch

**Hedef:** Production'a hazır hale getir. Performans, SEO, mobil deneyim, küçük detaylar.

**Süre tahmini:** 3-5 gün

### Yapılacaklar

#### 1. Mobil optimizasyon
- Tüm sayfaları 360px-768px arası test et
- Simülasyon sayfasında tab geçişli tek panel
- Touch interactions (swipe ile panel değiştir, opsiyonel)

#### 2. Performans
- Image optimization (next/image, Cloudinary)
- Font subsetting
- Bundle analyzer çalıştır, lazy load
- Lighthouse skorları: 90+ tüm sayfalarda

#### 3. SEO
- Per-page meta tags (title, description, og:image)
- Sitemap.xml (dinamik)
- robots.txt
- Structured data:
  - Anasayfa: WebSite + Organization
  - Simülasyon: EducationalApplication
  - Hakkımızda: Organization
- Türkçe SEO anahtar kelimeleri:
  - "iş analisti simülasyonu"
  - "iş analistinin bir günü"
  - "BA günlük rutin"
  - "iş analisti deneyim"
  - "iş analisti vaka çalışması"
- Per-page Türkçe içerik optimize et

#### 4. Animasyonlar & mikro-etkileşimler
- Framer Motion: sayfa geçişleri, panel slide-in
- Loading states, skeleton screens
- Toast notifications (sonner library)
- Sound effects (opsiyonel: mesaj geldiğinde subtle ping)

#### 5. Hata yönetimi
- 404 sayfası
- API hata durumları (Gemini/Claude düşerse fallback)
- Network error handling
- Sentry veya benzeri logging

#### 6. Analytics
- Vercel Analytics
- Google Analytics 4 (GA4)
- Microsoft Clarity (heatmap & session recording)
- Custom event'ler:
  - `scenario_started`, `scenario_completed`, `scenario_abandoned`
  - `npc_message_sent`, `deliverable_submitted`
  - Skor dağılımları

#### 7. Erişilebilirlik (A11y)
- ARIA labels
- Keyboard navigation
- Focus indicators
- Color contrast (WCAG AA)
- Screen reader test

#### 8. Final test & launch
- Cross-browser test (Chrome, Safari, Firefox, Edge)
- Cross-device test (iOS, Android, desktop)
- 9 kombinasyon E2E test
- API rate limit test (gerçek kullanım simülasyonu)
- Production deploy
- Soft launch: yakın çevreden 5-10 kişiye test ettir
- Geri bildirim topla, hızlı düzeltmeler
- Public launch (LinkedIn duyurusu, mulakatsorulari.com.tr'ye link)

### Claude Code Prompt Örnekleri

```
Tüm sayfaları SEO için optimize et.
- /app/(marketing)/page.tsx için generateMetadata fonksiyonu ekle
- Title: "İş Analistinin Bir Gününü Yaşa | Analistin İş Günü"
- Description: anahtar kelimeleri içeren 150-160 karakter
- og:image, twitter:card meta'ları
- Aynısını /hakkimizda ve /simulasyon için de yap
- /app/sitemap.ts dosyası oluştur, tüm public rotaları ekle
- /app/robots.ts dosyası oluştur

KESİNLİKLE içerik metinlerini değiştirme, sadece meta tag'lere dokun.
```

### Faz Tamamlama Kriterleri

- [x] Lighthouse 90+ tüm sayfalarda
- [x] Mobil deneyim sorunsuz
- [x] SEO meta'lar tüm sayfalarda
- [x] Sitemap + robots.txt aktif
- [x] Analytics çalışıyor
- [x] 5-10 beta kullanıcı testi tamamlandı
- [x] Production'da canlı

---

## 📊 Faz Özeti & Toplam Süre

| Faz | İsim | Süre |
|-----|------|------|
| 1 | Kurulum & Altyapı | 2-3 gün |
| 2 | İçerik & Senaryolar | 3-4 gün |
| 3 | AI Entegrasyon | 2-3 gün |
| 4 | Anasayfa | 3-4 gün |
| 5 | Hakkımızda | 1-2 gün |
| 6 | Simülasyon İskelet | 4-5 gün |
| 7 | Simülasyon Mekanikler | 7-10 gün |
| 8 | Polish & Launch | 3-5 gün |
| **TOPLAM** | | **25-36 gün** |

> Akşam/hafta sonu çalışma temposuyla yaklaşık **5-7 hafta**.

---

## 🎯 Kritik Tavsiyeler

1. **İçerik kod yazmadan önce hazır olsun.** FAZ 2'de senaryoları bitirmeden FAZ 3'e geçme.
2. **Maliyet kontrolü:** API çağrılarında cache + statik içerik karışımı kullan. Her panel etkileşiminde API çağırma.
3. **Geliştirme modunda mock responses:** AI maliyetinden kaçınmak için `process.env.NODE_ENV === 'development'` ise statik dummy response dön.
4. **"Kesinlikle dokunma" kısıtlarını her promptta yaz:** Firebase config, .env, mevcut çalışan modüller.
5. **Faz sonunda commit + manuel test:** Bir sonraki faza geçmeden önce o fazın çalıştığını doğrula.
6. **Kullanıcı testini erken yap:** FAZ 7 sonunda 1 senaryo+1 seviye çalışır olunca yakın çevreden test al, yön değiştir gerekirse.
7. **Antigravity'de Claude Code workflow'u:**
   - Kısa Türkçe promptlar
   - Tek seferde tek dosya/tek görev
   - Satır numarası kullan, token tasarrufu için
   - Faz başında o fazın amacını ve scope'unu net yaz

---

## 🚀 Sonraki Adımlar (MVP Sonrası)

- Üye olma + giriş yapma sistemi (Firebase Auth)
- Performans geçmişi (kullanıcı önceki simülasyonlarını görür)
- Lider tablosu / sosyal kanıt
- Yeni senaryolar (sürekli içerik üretimi)
- Sertifika sistemi
- Mentor modülü (uzman BA'lar feedback verir)
- Şirket modülü (BA adaylarını test eden HR aracı)
- Mobil uygulama (React Native)

---

**Hadi başlayalım! 🎯**

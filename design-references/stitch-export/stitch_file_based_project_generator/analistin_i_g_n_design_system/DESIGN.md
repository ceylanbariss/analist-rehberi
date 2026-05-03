---
name: Analistin İş Günü Design System
colors:
  surface: "#faf9f5"
  surface-dim: "#dadad6"
  surface-bright: "#faf9f5"
  surface-container-lowest: "#ffffff"
  surface-container-low: "#f4f4f0"
  surface-container: "#eeeeea"
  surface-container-high: "#e8e8e4"
  surface-container-highest: "#e3e3df"
  on-surface: "#1a1c1a"
  on-surface-variant: "#424842"
  inverse-surface: "#2f312e"
  inverse-on-surface: "#f1f1ed"
  outline: "#727972"
  outline-variant: "#c2c8c0"
  surface-tint: "#45664d"
  primary: "#32533b"
  on-primary: "#ffffff"
  primary-container: "#4a6b52"
  on-primary-container: "#c5eacb"
  inverse-primary: "#abcfb1"
  secondary: "#8e4d31"
  on-secondary: "#ffffff"
  secondary-container: "#ffaa88"
  on-secondary-container: "#793c22"
  tertiary: "#6a4047"
  on-tertiary: "#ffffff"
  tertiary-container: "#85575e"
  on-tertiary-container: "#ffd7dc"
  error: "#ba1a1a"
  on-error: "#ffffff"
  error-container: "#ffdad6"
  on-error-container: "#93000a"
  primary-fixed: "#c7eccc"
  primary-fixed-dim: "#abcfb1"
  on-primary-fixed: "#01210e"
  on-primary-fixed-variant: "#2e4e37"
  secondary-fixed: "#ffdbce"
  secondary-fixed-dim: "#ffb598"
  on-secondary-fixed: "#370e00"
  on-secondary-fixed-variant: "#71361c"
  tertiary-fixed: "#ffd9dd"
  tertiary-fixed-dim: "#f1b8bf"
  on-tertiary-fixed: "#321117"
  on-tertiary-fixed-variant: "#643b42"
  background: "#faf9f5"
  on-background: "#1a1c1a"
  surface-variant: "#e3e3df"
  background-warm: "#FAF8F3"
  background-tint: "#F2EEE6"
  text-primary: "#1A1A1A"
  border-soft: "#E8E2D4"
  dark-bg: "#1A1F1B"
  dark-surface: "#232924"
  dark-text: "#F2EEE6"
typography:
  display-xl:
    fontFamily: Newsreader
    fontSize: 72px
    fontWeight: "600"
    lineHeight: "1.1"
    letterSpacing: -0.02em
  display-lg:
    fontFamily: Newsreader
    fontSize: 56px
    fontWeight: "600"
    lineHeight: "1.15"
  h1:
    fontFamily: Newsreader
    fontSize: 44px
    fontWeight: "500"
    lineHeight: "1.2"
  h2:
    fontFamily: Newsreader
    fontSize: 28px
    fontWeight: "500"
    lineHeight: "1.3"
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: "400"
    lineHeight: "1.6"
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: "400"
    lineHeight: "1.5"
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: "600"
    lineHeight: "1"
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  section-gap: 8rem
  content-gap: 4rem
  card-padding: 2rem
  grid-gutter: 2rem
  container-max: 1280px
  reading-column: 640px
---

# GOOGLE STITCH PROMPTS — Analistin İş Günü

> **Kullanım:** Her ekran için ayrı prompt'u kopyala, Google Stitch'e yapıştır.  
> **Stratejik notlar:** Stitch görsel-yoğun, kısa brief sever. Her promptta renk kodları + referans estetik + spesifik component listesi var.

---

## 🎨 ORTAK STIL TANIMI (Her promptun başına ekleyebilirsin)

```
DESIGN SYSTEM (use across all screens):
- Aesthetic: Editorial/Magazine, premium, warm, Notion/Stripe/Substack inspired
- Mode: Light mode default
- Background: Off-white #FAF8F3 (warm cream)
- Primary brand: Forest green #4A6B52
- Accent: Terracotta #C77B5C
- Text primary: #1A1A1A
- Borders: soft #E8E2D4
- Typography: Fraunces (serif, headings) + Inter (sans, body)
- Border radius: 12px cards, 8px buttons
- Asymmetric editorial layouts (NOT centered SaaS layouts)
- Generous whitespace, subtle shadows only
- NO gradients, NO glassmorphism, NO bright colors
- Minimal lucide-style icons only
```

---

## 📄 EKRAN 1 — ANASAYFA (Landing Page)

```
Design a premium editorial landing page for a Turkish business analyst simulation platform called "Analistin İş Günü" (A Business Analyst's Day).

AESTHETIC: Notion + Stripe + Substack hybrid. Magazine-style typography. Warm, sophisticated, professional but not corporate-stiff.

COLOR PALETTE:
- Background: #FAF8F3 (warm off-white)
- Primary green: #4A6B52 (forest)
- Accent terracotta: #C77B5C
- Text: #1A1A1A
- Soft borders: #E8E2D4

TYPOGRAPHY:
- Headings: Fraunces serif (italic accents allowed)
- Body: Inter sans-serif
- Hero headline: 72px display size

LAYOUT (top to bottom):

1. NAVBAR (sticky, transparent → cream bg on scroll):
   - Left: Wordmark logo "Analistin İş Günü" in Fraunces 600
   - Center: Nav links "Hakkımızda", "Senaryolar", "SSS"
   - Right: Theme toggle icon + green primary button "Simülasyona Başla"

2. HERO (90vh, asymmetric 60/40 split, NOT centered):
   - LEFT (60%):
     • Small terracotta overline: "BİR İŞ ANALİSTİNİN GÜNLÜĞÜ"
     • Massive headline (Fraunces 72px): "İş analistinin bir gününü, *bir gün* olarak yaşa." (italicize "bir gün")
     • Body paragraph (2-3 lines)
     • Two CTAs: green "Simülasyona Başla" + text link "Konsepti Anla →"
     • Social proof: "Halihazırda 400+ aday denedi"
   - RIGHT (40%):
     • Editorial illustration: rendered laptop showing 3-panel UI mockup
     • Floating notification cards around it ("📧 Hakan Bey: dashboard hazır mı?")
     • Use terracotta + green flat-modern illustration style

3. "NASIL ÇALIŞIR?" (3-column grid, large numbered cards):
   - Each card has huge serif numeral (01, 02, 03 in terracotta Fraunces 64px)
   - Step titles: "Senaryonu Seç", "Bir Gün Yaşa", "Performansını Gör"
   - Each step with descriptive paragraph

4. SCENARIOS SHOWCASE (full-bleed section, slight cream tint #F2EEE6):
   - Heading: "Üç farklı sektör. Üç farklı kriz. Bir aday — sen."
   - 3 alternating editorial cards (image left/right alternates):
     • Fintech — Yeni Raporlama Modülü (image of finance dashboard)
     • E-ticaret — Sipariş İade Süreci (image of warehouse/box)
     • Sağlık Tech — Randevu Sistemi (image of medical clipboard)
   - Each card: sector overline + Fraunces title + 2-3 sentence summary + "Senaryoyu İncele →"

5. NPC TANITIM (4-card grid, 2x2):
   - 4 illustrated portrait cards (warm terracotta tones):
     • Ahmet (PM) — "Bunu bugün halletmemiz lazım"
     • Selin (Developer) — "Bu sprint'e sığmaz"
     • Mert (Data Analyst) — "Sayılara bakalım"
     • Hakan Bey (Müşteri) — "Bu kabul edilemez!"
   - Each card: circular avatar + name + role (terracotta) + 1-line italic quote

6. SEVIYE SİSTEMİ (3 columns):
   - Stajyer (rehberli) — green accent
   - Mid-Level (serbest) — terracotta accent (with "Önerilen" badge)
   - Senior (tam simülasyon) — dark green accent
   - Each card lists what you'll do, what you'll learn, example deliverable

7. PHILOSOPHY SECTION (full-width, big typography):
   - Single huge italic Fraunces quote (display-lg, 56px):
     "Doğru cevabı buldurmak değil, *düşünme biçimini ortaya çıkarmak*."
   - Small attribution below: "— Platform felsefemiz"

8. KIMLER İÇİN (3 persona cards):
   - "Bilişim öğrencileri", "Junior BA'lar", "Kariyer değiştirenler"
   - Editorial card with persona narrative

9. FAQ ACCORDION (5-6 items, generous padding):
   - Editorial accordion style, clean typography

10. FOOTER (3-column):
    - Brand + ecosystem link to "mulakatsorulari.com.tr"
    - Page links
    - Contact + social

OVERALL FEEL: Like reading The Atlantic or Stripe Press homepage. Sophisticated, calm, deliberate. NOT a typical SaaS landing.
```

---

## 📄 EKRAN 2 — HAKKIMIZDA (About Page)

```
Design an "About Us" page for "Analistin İş Günü" — a Turkish BA simulation platform. Editorial article-style layout, like a Substack post or Notion blog page.

AESTHETIC: Long-form editorial, narrow reading column (640px max), generous whitespace.

COLORS: Same as landing — #FAF8F3 bg, forest green #4A6B52, terracotta #C77B5C, text #1A1A1A.
TYPOGRAPHY: Fraunces serif headings + Inter body, large body text (18px) for readability.

LAYOUT:

1. HERO (centered, narrow):
   - Overline: "HİKAYEMİZ" (terracotta, uppercase, small)
   - H1 (Fraunces, 44px): "İş analisti olmak, sınava girmek değil. Bir gün geçirmek."
   - Author meta: "Yazan: Barış Ceylan · Mart 2026"
   - Featured editorial image: warm office desk scene with laptop, post-it notes, coffee cup (top-down angle)

2. INTRO PARAGRAPH (large body text):
   - 2-3 paragraph mission statement
   - Pull quote in middle (Fraunces italic, larger): standout sentence

3. PHILOSOPHY SECTION:
   - Heading + body
   - Quote callout: "Doğru cevabı buldurmak değil, düşünme biçimini ortaya çıkarmak."

4. STORY TIMELINE:
   - Vertical timeline with editorial markers
   - Items:
     • "Mart 2025: Konsept doğdu"
     • "Haziran 2025: İlk prototip"
     • "Ekim 2025: Beta testleri"
     • "Mart 2026: Public lansman"
   - Each entry: date marker + heading + paragraph

5. EKİP (3-column grid, breaks out of narrow column):
   - 3 team member cards:
     • Barış Ceylan — Kurucu & Geliştirici
     • İsmail Tayşi — Konsept & Stratejı
     • Yaren Yurdakul — Analiz & İçerik
   - Each: B&W editorial portrait (warm tones), name in Fraunces, role in terracotta caption, 2-3 sentence bio, LinkedIn icon

6. EKOSİSTEM:
   - Editorial card showing relationship with "mulakatsorulari.com.tr"
   - Small diagram or illustration

7. CONTACT FORM (centered, max-width 480px):
   - Minimal: Name, Email, Message fields
   - Forest green submit button "Mesaj Gönder"

OVERALL: Reads like a thoughtful long-form article. The reader should feel they understand the team's "why" before they leave the page.
```

---

## 📄 EKRAN 3 — SENARYO SEÇİM EKRANI

```
Design a scenario selection screen for "Analistin İş Günü" simulation platform.

AESTHETIC: Editorial cards, premium, NOT a typical "card grid" SaaS pattern.

COLORS: #FAF8F3 bg, green #4A6B52, terracotta #C77B5C, text #1A1A1A.

LAYOUT:

1. TOP: Breadcrumb "Simülasyon › Senaryo Seç" (small, text-secondary)

2. HEADER (left-aligned, narrow column):
   - Overline: "ADIM 1 / 3"
   - H1 (Fraunces 44px): "Hangi senaryoda kendini test etmek istiyorsun?"
   - Subtext: "Her senaryo farklı bir sektör, farklı bir kriz, farklı bir paydaş seti içerir."

3. SCENARIOS (vertical stack, NOT grid — 3 large editorial cards):
   Each card:
   - Full-width (max 880px centered)
   - Horizontal layout: 40% image | 60% content
   - Border 1px #E8E2D4, radius 12px, hover lift effect
   - LEFT: Editorial illustration/photo (sector-themed)
   - RIGHT:
     • Sector overline (terracotta, uppercase)
     • Title (Fraunces 28px): scenario name
     • Description (3-4 lines body text)
     • Tags: difficulty pills (Stajyer/Mid/Senior badges)
     • CTA arrow: "Bu Senaryoyu Seç →"

   Three scenarios:
   1. Fintech — Yeni Raporlama Modülü
      Image: stylized financial dashboard
   2. E-ticaret — Sipariş İade Süreci
      Image: warehouse with packages
   3. Sağlık Tech — Randevu Sistemi Entegrasyonu
      Image: medical clipboard / hospital scene

4. BOTTOM: Small text "Daha önce denedin mi? Devam Et →"

OVERALL: Feels like browsing a curated bookshelf or article list, not a generic "pick a level" gamified screen.
```

---

## 📄 EKRAN 4 — SEVIYE SEÇİM EKRANI

```
Design a difficulty level selection screen.

AESTHETIC: Same editorial premium style.

COLORS: #FAF8F3 bg, green #4A6B52, terracotta #C77B5C.

LAYOUT:

1. TOP:
   - Breadcrumb "Simülasyon › Senaryo › Seviye Seç"
   - Small selected scenario summary: badge "FINTECH" + title "Yeni Raporlama Modülü" + 1-line description

2. HEADER:
   - Overline: "ADIM 2 / 3"
   - H1 (Fraunces 44px): "Zorluk seviyeni seç"
   - Subtext: "Seviye, beklenen çıktının derinliğini ve karşılaşacağın baskıyı belirler."

3. THREE LEVEL CARDS (3-column grid, equal height):

   CARD 1 — STAJYER:
   - Top: small green badge with leaf icon
   - Title: "Stajyer" (Fraunces 24px)
   - Subtitle: "Rehberli"
   - "Ne yaparsın": Çoktan seçmeli kararlar
   - "Ne öğrenirsin": Temel BA refleksleri
   - Example output: "Karar verme egzersizi"
   - Duration: "~20 dakika"
   - CTA at bottom: "Bu Seviyeyi Seç"

   CARD 2 — MID-LEVEL (highlighted):
   - Top: terracotta "ÖNERİLEN" badge
   - Title: "Mid-Level" (Fraunces 24px)
   - Subtitle: "Serbest Cevap"
   - Slightly raised, terracotta-tinted border
   - "Ne yaparsın": Serbest metin analizleri
   - "Ne öğrenirsin": Paydaş yönetimi, gereksinim yazma
   - Example output: "Kısa rapor + müşteri maili"
   - Duration: "~40 dakika"

   CARD 3 — SENIOR:
   - Top: dark green badge with star icon
   - Title: "Senior" (Fraunces 24px)
   - Subtitle: "Tam Simülasyon"
   - "Ne yaparsın": Tam deliverable üretimi
   - "Ne öğrenirsin": BRD yazma, çatışma yönetimi
   - Example output: "BRD + User Story + Risk Analizi"
   - Duration: "~75 dakika"

4. BOTTOM:
   - When a card is selected, it gets a green border + scale up 1.02
   - Below cards, sticky CTA appears: "Devam Et →" (primary green button, large)

OVERALL: Like choosing a course difficulty on a premium learning platform (Masterclass-meets-Stripe).
```

---

## 📄 EKRAN 5 — INTRO SCREEN (Hazırlık Ekranı)

```
Design a cinematic intro screen for entering the simulation. Like the title card of a film.

AESTHETIC: Calm, focused, premium, anticipation-building.

COLORS: #F2EEE6 bg (slightly tinted), green and terracotta accents.

LAYOUT:

1. CENTERED LAYOUT (different from rest, more cinematic):
   - Top: Small "Pazartesi, 09:00 - TechCorp A.Ş." with subtle clock icon
   - Heading (Fraunces 36px italic): "Ofise hoş geldin."
   - Body paragraph (centered, narrow 600px):
     "Bugün, fintech sektörünün önde gelen şirketlerinden TechCorp A.Ş.'nin BA ekibinde bir gün geçireceksin. Yatırım danışmanları yeni bir raporlama dashboard'u istiyor — ama dev kapasitesi yok. Sabah 09:00. Üç paydaştan üç farklı mail bekliyor seni."

2. NPC INTRODUCTION (4-card horizontal row, smaller cards):
   - "Bugün karşılaşacağın kişiler:"
   - Each: small avatar + name + role + 1-word personality tag (e.g., "Acelecidir", "Detaycıdır")

3. SCENARIO BRIEF BOX (left-aligned):
   - "Hedefin: Bugünün sonunda paydaşlara verilecek bir öneri dokümanı hazırlamak."
   - "Beklenen çıktı: Öncelik matrisi + paydaş cevap maili + üst yönetim brifing notu"
   - "Tahmini süre: 40 dakika"

4. BOTTOM CTA (large, centered):
   - "Hazır mısın?" (text)
   - Primary green button "Güne Başla →" (large, 56px)
   - Below: small text "Simülasyon başladıktan sonra duraklatabilirsin."

5. SUBTLE BACKGROUND: Faint editorial illustration of office scene (very low opacity, decorative)

OVERALL: Feels like the moment before stepping on stage — focused, calm, intentional.
```

---

## 📄 EKRAN 6 — ANA SİMÜLASYON EKRANI (3-Panel Workspace)

```
Design the main simulation workspace screen — a 3-panel layout where the user experiences a workday as a Business Analyst. THIS IS THE CORE EXPERIENCE.

AESTHETIC: Editorial productivity tool meets premium email client. Think Notion + Linear + Substack reading mode.

COLORS: Light mode primary, #FAF8F3 main bg, side panels slightly tinted #F2EEE6.

LAYOUT:

1. TOP BAR (sticky, height 56px, white bg with bottom border):
   - LEFT:
     • Small "Çık" button (subtle, danger style)
     • Pipe separator
     • Scenario name + level badge (e.g., "Fintech / Mid-Level")
   - CENTER:
     • Virtual clock (Fraunces 600, 18px): "10:23"
     • Progress bar showing day completion (terracotta fill, narrow)
     • Day phase indicator: "Sabah Mesajları → Ana Görev → Acil Durum"
   - RIGHT:
     • Stress meter (heart-rate style animation, terracotta)
     • Settings/help icon

2. LEFT PANEL — INBOX (320px wide, #F2EEE6 bg, right border):

   Header (sticky):
   - "📥 Gelen Kutusu" overline
   - Unread count badge (terracotta circle with number)

   Email list (scroll):
   Each email card (compact, 80px tall):
   - 40x40 circular avatar (NPC portrait)
   - Sender name + timestamp (right-aligned, small)
   - Subject (1 line, bold if unread)
   - Preview (1 line, secondary color)
   - Active state: terracotta-tinted bg + 3px left border accent
   - Unread: small green dot

   Show 5-7 emails, mix of read/unread:
   - Ahmet (PM): "Bugünkü plan nedir?"
   - Hakan Bey: "Dashboard ne zaman hazır?"
   - Selin (Dev): "Sprint kapasitesi konusunda..."
   - Mert (Data): "Raporlama gereksinimleri için ekteki dosya"
   - System: "🚨 Acil: Toplantı talebi"

   Bottom: Small subdued button "Toplantı Talep Et"

3. CENTER PANEL — ACTIVE TASK (flex-1, white bg, main work area):

   Top section (border-bottom):
   - Phase badge: "ANA GÖREV" terracotta pill
   - Title (Fraunces 24px): "Yeni Raporlama Modülü — Öneri Hazırla"
   - Meta line: "⏰ Deadline: 14:00 · 🎯 Öncelik: Yüksek"

   Tabs row: "Brief" | "Dokümanlar" | "✍️ Yazma Alanı" (active state with green underline)

   Body (scrollable, max-width 720px centered, padding 32px):
   - "Brief" tab content shown:
     • Long-form prose explanation of the task
     • Stakeholder list with avatars
     • Constraints and requirements
     • Editorial reading layout, body-lg font

   OR if "Yazma Alanı" tab active:
     • Borderless textarea, large 18px Inter
     • Word counter bottom-right
     • Toolbar (Senior level): bold, italic, headings, lists
     • Auto-save indicator: "Kaydedildi · 10:24"

   Bottom action bar:
   - Left: "Taslak Kaydet" (ghost button)
   - Right: "Cevap Yaz" (secondary) + "Submit" (primary green, large)

4. RIGHT PANEL — PERFORMANCE (320px wide, #F2EEE6 bg, left border):

   Header: "📊 Performans" overline

   4 metric gauges (compact list, each 80px row):
   - Each row: metric name + circular gauge (40x40, custom SVG with green-to-terracotta gradient) + score number
   - Metrics:
     • Analitik Düşünme: 8/10
     • Paydaş Yönetimi: 6/10
     • Önceliklendirme: 7/10
     • İletişim Kalitesi: 9/10

   Divider

   Live Feedback Feed (scroll):
   - "💡 Iyi başlangıç" (small card)
   - "⚠️ Hakan Bey'i daha erken yanıtlayabilirdin"
   - "✓ Önceliklendirme matrisi mantıklı"
   - Each card: small icon + 1-2 line feedback
   - Newest items animate in from top

   Bottom: Small subdued button "Erken Bitir"

5. PRESSURE EVENT MODAL (overlay state to design):
   - Backdrop: dark with backdrop-blur
   - Modal centered (560px wide, white bg, radius 16px):
     • Top: red/terracotta accent bar
     • "🚨 ACİL DURUM" overline
     • H2 (Fraunces): "Hakan Bey aradı."
     • Body: "Müşteri toplantı için saat 11'i istiyor. Şu an 10:30. Mevcut planını bozman gerekiyor."
     • 30-second countdown ring
     • Two CTAs: "Toplantıyı Kabul Et" + "Saati Ertele"

OVERALL: Should feel like a real work environment — calm but with subtle pressure cues. Editorial polish in every detail. NOT video-game style.
```

---

## 📄 EKRAN 7 — SONUÇ EKRANI (Performance Report)

```
Design the final results / performance report screen after completing a simulation. Editorial report style — like a magazine feature article about the user's performance.

AESTHETIC: Premium editorial report. Like reading a personalized New Yorker article about yourself.

COLORS: #FAF8F3 bg, forest green and terracotta accents.

LAYOUT:

1. HERO SECTION (large, editorial):
   - Overline: "PERFORMANS RAPORU"
   - H1 (Fraunces 56px display): "Senaryoyu tamamladın."
   - Subtitle: "Fintech / Mid-Level · 38 dakika 12 saniye"
   - Right side: large circular score (160px), Fraunces 700 72px number "84", harf notu "B+" in terracotta

2. RADAR CHART SECTION:
   - Heading (Fraunces 28px): "Dört boyutta performansın"
   - Centered radar/spider chart (recharts style):
     • 4 axes: Analitik, Paydaş, Öncelik, İletişim
     • Filled area in green with 30% opacity
     • Outline in terracotta
     • Grid lines subtle
     • Score labels at each vertex
   - Below chart: comparison "Senin seviyendeki ortalamanın üstünde"

3. DETAILED FEEDBACK (long-form editorial article style, narrow column):

   Section 1: "Güçlü Yönlerin" (Heading-lg Fraunces)
   - 2-3 paragraph editorial analysis
   - Pull quote in middle (Fraunces italic): standout achievement
   - Bullet points with green checkmarks

   Section 2: "Geliştirilecek Alanlar" (Heading-lg Fraunces)
   - 2-3 paragraph constructive critique
   - Specific examples from user's actions
   - Bullet points with terracotta arrows

   Section 3: "Kilit İçgörüler" (Heading-lg Fraunces)
   - 3-4 key learnings
   - Editorial card style for each insight

4. NPC YORUMLARI (fun section, editorial card row):
   - Heading: "NPC'ler ne dedi?"
   - 4 mini quote cards:
     • Ahmet (PM): "Hızlı karar verdin, ama benimle daha az iletişim kurdun."
     • Selin (Dev): "Teknik kısıtları anladın, takdir ediyorum."
     • Mert (Data): "Sayılarla destekledin, profesyonelce."
     • Hakan Bey: "Sabırsızdım ama beni yatıştırdın."
   - Each: avatar + name + italic quote + sentiment indicator (👍 or 🤔)

5. NEXT STEPS CTA SECTION (full-width tinted bg):
   - Heading: "Şimdi ne yapmak istersin?"
   - 3 large editorial CTA cards:
     • "Tekrar Dene" — try again with same scenario/level
     • "Başka Senaryo" — try different scenario
     • "Seviyeni Yükselt" — try senior level
   - Bottom: "LinkedIn'de Paylaş" button (terracotta accent) — generates editorial-style PNG share card

6. FOOTER MICRO-CTA:
   - "İş analisti rolünde gelişmek istiyor musun? mulakatsorulari.com.tr ekosistemini keşfet."

OVERALL: Should feel like receiving a thoughtful, personalized assessment from a senior mentor — premium, dignified, actionable.
```

---

## 🎨 EKRAN 8 — TEMA TOGGLE & DARK MODE PREVIEW (Bonus)

```
Show how the platform looks in DARK MODE for the homepage hero and the simulation main screen.

DARK MODE COLORS:
- Background: #1A1F1B (deep forest)
- Secondary bg: #232924
- Cards: #2D342E
- Text primary: #F2EEE6
- Text secondary: #C4BEB0
- Green accent: #7A9B82 (lighter for contrast)
- Terracotta accent: #D89878 (softer)

Show the toggle interaction:
- Top right of navbar: small icon button (sun/moon)
- Animated transition when switching
- All editorial qualities preserved (Fraunces typography, asymmetric layouts, generous spacing)
- Photos/images get slight desaturation in dark mode

Render TWO screens side by side:
1. Homepage hero in dark mode
2. Simulation workspace in dark mode

Maintain the same editorial premium feel — just shifted to a forest-night palette.
```

---

## 📋 KULLANIM KILAVUZU

### Stitch'te en iyi sonuçlar için:

1. **Sıralı çalış:** Önce Anasayfa → sonra Hakkımızda → sonra simülasyon ekranları. Her oluşan tasarımı referans olarak Stitch'in görüntü hafızasında tut.

2. **Iterasyon:** İlk çıktıdan memnun değilsen şu komutları kullan:
   - "Make it more editorial, less SaaS"
   - "Reduce visual noise, more whitespace"
   - "Larger typography, more Stripe-press feel"
   - "Asymmetric layout, not centered"

3. **Renk düzeltmeleri:**
   - "Use exact colors: #FAF8F3 bg, #4A6B52 green, #C77B5C terracotta"
   - "Remove all gradients"
   - "Soften the borders"

4. **Typography düzeltmeleri:**
   - "Headings should be Fraunces serif with italic accents"
   - "Make headlines larger (72px+)"
   - "More magazine-style hierarchy"

5. **Layout düzeltmeleri:**
   - "Break the symmetry — asymmetric editorial layouts"
   - "More like Stripe Press, less like Vercel"
   - "60/40 split for hero, not 50/50"

6. **Export:**
   - PNG/Figma export al
   - Claude Code'a referans olarak göster
   - "Bu Stitch mockup'ına benzer şekilde implement et" promptu kullan

---

## 🔗 ENTEGRASYON İPUCU

Stitch'te oluşturduğun tasarımları Claude Code'a verirken:

```
Bu Stitch mockup'ına bakıyorum (ekran görüntüsünü ekledim).
CLAUDE_DESIGN_BRIEF.md dosyasındaki tüm token'ları ve component spec'lerini takip ederek bu sayfayı implement et.

Spesifik olarak:
- Layout proportions: bu görseldeki gibi
- Typography hierarchy: bu görseldeki gibi
- Spacing & rhythm: bu görseldeki gibi

KESİNLİKLE:
- Generic shadcn renkleri kullanma
- Brief'teki custom token'ları kullan
- Asymmetric layout'u koru
```

Bu kombinasyon (Stitch görsel + Claude brief metni + Claude Code) production-grade çıktı verir.

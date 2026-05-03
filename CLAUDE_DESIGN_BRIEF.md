# DESIGN BRIEF — Analistin İş Günü

> **Bu doküman Antigravity üzerinde Claude Code'a verilecek design + frontend implementation brief'idir.**  
> Stack: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion  
> Felsefe: Editorial/Magazine premium aesthetic, light-first, warm earth tones

---

## 🎨 TASARIM FELSEFESİ

Bu platform **iş analisti mesleğini hikaye gibi anlatan editorial bir deneyim** olmalı. Sıradan bir SaaS/landing page görünümünden kaçın. Hedef referanslar:

- **Stripe** (typography hierarchy, premium hissi)
- **Notion's marketing pages** (warm tones, editorial copy presentation)
- **Substack** (reading-first layout, generous whitespace)
- **Linear's blog** (sophisticated minimalism)

**Kaçınılması gerekenler:**

- Generic SaaS gradients (bright purple, teal, blue)
- Stock illustration aesthetic (undraw.co tarzı)
- Default shadcn theme renkleri
- Glassmorphism (mulakatsorulari'da var, bu farklı bir kimlik olmalı)
- Aşırı animasyon (subtle ve amaçlı olsun)
- Centered-everything layout (asymmetric layouts daha editorial)

---

## 🎨 DESIGN SYSTEM — RENK PALETİ

### Light Mode (varsayılan)

```css
/* Backgrounds */
--bg-primary: #faf8f3; /* Off-white, warm cream */
--bg-secondary: #f2eee6; /* Subtle paper tone */
--bg-tertiary: #e8e2d4; /* Card hover, divider areas */
--bg-elevated: #ffffff; /* Cards, modals */

/* Text */
--text-primary: #1a1a1a; /* Near-black, body text */
--text-secondary: #4a4a4a; /* Secondary copy */
--text-tertiary: #767676; /* Captions, timestamps */
--text-inverse: #faf8f3; /* On dark backgrounds */

/* Brand — Forest Green (primary action, brand) */
--green-50: #f0f4f1;
--green-100: #d8e4da;
--green-300: #8dab94;
--green-500: #4a6b52; /* Primary brand */
--green-600: #3d5b44; /* Hover */
--green-700: #2f4636; /* Active */
--green-900: #1a2820; /* Text on light */

/* Accent — Terracotta (highlights, secondary action) */
--terracotta-50: #fbf1ed;
--terracotta-100: #f5ddd2;
--terracotta-300: #e0a892;
--terracotta-500: #c77b5c; /* Accent */
--terracotta-600: #b0664a; /* Hover */
--terracotta-700: #8f4f37; /* Active */

/* Semantic */
--success: #4a6b52; /* Forest green */
--warning: #d4a04a; /* Mustard yellow */
--error: #b85450; /* Muted red, harmonized */
--info: #6b8aaa; /* Dusty blue */

/* Borders */
--border-subtle: #e8e2d4;
--border-default: #d4ccbc;
--border-strong: #1a1a1a;
```

### Dark Mode (toggle)

```css
--bg-primary: #1a1f1b; /* Deep forest, not pure black */
--bg-secondary: #232924;
--bg-tertiary: #2d342e;
--bg-elevated: #2d342e;

--text-primary: #f2eee6;
--text-secondary: #c4beb0;
--text-tertiary: #8a8576;

--green-500: #7a9b82; /* Lighter for contrast */
--terracotta-500: #d89878; /* Softer in dark */

--border-subtle: #2d342e;
--border-default: #3d4438;
```

---

## 📝 TYPOGRAPHY

### Font Stack

```
Display & Headings: "Fraunces", serif (Google Fonts)
  → Editorial, magazine feel; weights: 400, 600, 700
  → Use opsz axis: opsz=144 for large headings, opsz=14 for small

Body & UI: "Inter", sans-serif (Google Fonts)
  → Weights: 400, 500, 600

Monospace (kod, NPC mesaj timestamp): "JetBrains Mono"
```

### Type Scale (Major Third — 1.25 ratio)

```
display-xl:  72px / 80px line / Fraunces 600 / -0.04em letter-spacing
display-lg:  56px / 64px / Fraunces 600 / -0.03em
display-md:  44px / 52px / Fraunces 600 / -0.02em
display-sm:  36px / 44px / Fraunces 600 / -0.02em

heading-xl:  28px / 36px / Fraunces 600 / -0.01em
heading-lg:  24px / 32px / Fraunces 600
heading-md:  20px / 28px / Inter 600
heading-sm:  18px / 26px / Inter 600

body-lg:     18px / 28px / Inter 400
body-md:     16px / 24px / Inter 400 (default body)
body-sm:     14px / 20px / Inter 400

caption:     13px / 18px / Inter 500 / 0.02em
overline:    12px / 16px / Inter 600 / 0.08em / UPPERCASE
```

### Typography Rules

- Headings → **Fraunces** (serif, editorial)
- Long-form text → **Inter** (readability)
- Anasayfa hero başlık MUTLAKA Fraunces, en az 56px desktop
- Vurgu kelimeler için italic Fraunces kullan, color-shift değil
- Maximum line length: 65-75 karakter (long-form bölümlerde)

---

## 📐 SPACING & LAYOUT

### Spacing Scale (4px base)

```
2xs: 4px   |   xs: 8px    |   sm: 12px   |   md: 16px
lg: 24px   |   xl: 32px   |   2xl: 48px  |   3xl: 64px
4xl: 96px  |   5xl: 128px |   6xl: 160px |   7xl: 200px
```

### Container Widths

```
narrow:   640px  → Long-form prose (Hakkımızda)
default:  1080px → Most pages
wide:     1280px → Marketing landing
ultra:    1440px → Full-bleed sections
```

### Section Spacing

- Marketing sayfaları arasında dikey boşluk: **96px-160px** (mobil: 64-96px)
- Card padding: **24px-32px**
- Form gap: **16-24px**

---

## 🎭 SHADOWS & ELEVATION

```css
--shadow-xs: 0 1px 2px rgba(26, 26, 26, 0.04);
--shadow-sm: 0 2px 8px rgba(26, 26, 26, 0.06);
--shadow-md: 0 4px 16px rgba(26, 26, 26, 0.08);
--shadow-lg: 0 12px 32px rgba(26, 26, 26, 0.1);
--shadow-xl: 0 24px 48px rgba(26, 26, 26, 0.12);

/* Editorial accent shadow (for hero CTAs, key cards) */
--shadow-warm: 0 8px 24px rgba(199, 123, 92, 0.15);
```

**Elevation kullanımı:**

- Cards: `shadow-sm`, hover'da `shadow-md`
- Modals: `shadow-xl`
- Floating CTA: `shadow-warm`
- Sadece gerekirse kullan, varsayılan border-only kart önerilir (editorial hissi)

---

## 🔘 BORDER RADIUS

```
none: 0      |   xs: 4px    |   sm: 6px
md:   8px    |   lg: 12px   |   xl: 16px
2xl: 24px    |   full: 9999px

Editorial pinch: cards genelde 12px, butonlar 8px
Avatar: full
Hero görseller: 16-24px
```

---

## 🧩 COMPONENT SPECIFICATIONS

### Button

```
Variants: primary | secondary | ghost | link

Primary:
  - bg: green-500, hover: green-600, active: green-700
  - text: text-inverse (cream)
  - height: 44px (lg) / 40px (md) / 32px (sm)
  - padding-x: 24px (lg) / 16px (md) / 12px (sm)
  - radius: 8px
  - font: Inter 500, 15px

Secondary:
  - bg: transparent, border: 1.5px solid border-strong
  - text: text-primary
  - hover: bg-tertiary

Accent (CTA):
  - bg: terracotta-500, hover: terracotta-600
  - Use sparingly: max 1 per page

Ghost:
  - bg: transparent
  - hover: bg-secondary

Link:
  - inline, underline-offset-4, hover: terracotta-500
```

### Card

```
Default:
  - bg: bg-elevated (white)
  - border: 1px solid border-subtle
  - radius: 12px
  - padding: 24-32px
  - hover: border-default + translate-y-(-2px) transition 200ms

Editorial (with image):
  - image at top, full-bleed, aspect-ratio: 4/3 or 16/9
  - body: padding 32px
  - title: heading-lg in Fraunces
  - excerpt: body-md in Inter, text-secondary

NPC Card:
  - circular avatar 80x80
  - name + role + 1-line "tipik replik"
  - hover: flip card showing personality details (CSS 3D transform)
```

### Input / Form

```
- Height: 44px
- bg: bg-elevated, border: 1.5px solid border-default
- focus: border-green-500, ring 3px green-100
- radius: 8px
- font: Inter 400, 15px
- padding-x: 16px

Textarea:
  - Same as input but min-height 120px, vertical resize
  - Editorial use: borderless, just bottom-border, large font (for deliverable writing)

Label:
  - caption style, text-secondary
  - margin-bottom: 8px
```

### Badge / Pill

```
- height: 24px
- padding-x: 10px
- radius: full
- font: caption (13px / 500)
- variants:
    neutral: bg-tertiary / text-secondary
    success: green-100 bg / green-700 text
    warning: terracotta-100 bg / terracotta-700 text
    info:    bg with --info / inverse text
```

### Modal

```
- bg-elevated, radius: 16px
- max-width: 560px (default), 720px (wide)
- padding: 32px
- backdrop: rgba(26,26,26,0.5) + backdrop-blur 8px
- entrance: fade + scale(0.96 → 1) over 200ms
```

---

## 🎬 ANIMATION & MOTION

**Genel ilkeler:**

- Subtle, purposeful, 200-400ms duration
- Easing: `cubic-bezier(0.32, 0.72, 0, 1)` (custom ease-out)
- Asla bouncy / playful spring (editorial hissi bozar)

**Framer Motion presets:**

```typescript
// Fade up on scroll (sections)
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.6, ease: [0.32, 0.72, 0, 1] },
};

// Stagger children (card grids)
const stagger = {
  animate: { transition: { staggerChildren: 0.08 } },
};

// Page transition
const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.3 },
};
```

**Hover behaviors:**

- Buttons: bg shift + 50ms transition
- Cards: translate-y(-2px) + shadow shift 200ms
- Links: underline grow from left (1px to full width)

---

## 📄 SAYFA-BAZLI DİREKTİFLER

### 1. ANASAYFA (`/`)

**Yapı (yukarıdan aşağı):**

#### a) Top Bar (sticky, transparan başlangıç → scroll'da bg-elevated/95 + backdrop-blur)

- Sol: Logo (wordmark, Fraunces 600, 20px) — "Analistin İş Günü"
- Orta: Nav (Hakkımızda, Senaryolar, SSS) — Inter 500, 14px
- Sağ: Tema toggle + "Simülasyona Başla" (primary button, sm)

#### b) Hero Section (min-height 90vh)

**Asymmetric editorial hero — KESİNLİKLE centered hero değil**

Layout: 60/40 grid (desktop)

- **Sol (60%):**
  - Overline: "BİR İŞ ANALİSTİNİN GÜNLÜĞÜ" (terracotta-500, overline style)
  - H1: "İş analistinin bir gününü, **bir gün** olarak yaşa." (Fraunces 600, 72px display-xl, italic vurgu "bir gün")
  - Body-lg paragraf: 2-3 cümle, neyin yaşatıldığını anlatır
  - 2 CTA: "Simülasyona Başla" (primary green) + "Konsepti Anla →" (link)
  - Aşağıda: küçük social proof "Halihazırda **400+** aday denedi"
- **Sağ (40%):**
  - Editorial mockup: laptop screen rendered as illustration (3-panel UI preview)
  - Etrafında küçük floating elementler: "📧 Hakan Bey: Bugün dashboard hazır mı?", "⚡ Pressure Event"
  - Fotoğraf değil illustration, terracotta + green tonlarda flat-modern

#### c) "Nasıl Çalışır?" Section (asymmetric 3 sütun)

Overline: "DENEYİM" + Heading-xl: "Üç adımda gerçek bir iş günü"

3 kart yan yana:

1. **Senaryonu Seç** — fintech/e-ticaret/sağlık ikonu
2. **Bir Gün Yaşa** — 3 panelli arayüz screenshot
3. **Performansını Gör** — radar chart preview

Her kart: numbered (01, 02, 03 — Fraunces 700 64px terracotta), heading-lg, body-md.

#### d) Senaryolar Showcase (full-width section, bg-secondary)

Heading-xl: "Üç farklı sektör. Üç farklı kriz. Bir aday — sen."

Editorial card layout (her senaryo için):

- Sol: photo/illustration (sektörü temsil eden)
- Sağ: sektör overline + senaryo başlığı (heading-xl Fraunces) + 2-3 satır özet + "Senaryoyu İncele →"
- Alternating layout: senaryo 1 sola, senaryo 2 sağa, senaryo 3 sola

#### e) NPC'lerle Tanış Section

Heading-xl + lead paragraph

4 NPC kartı grid (2x2 desktop, 1x4 mobile):

- Avatar (illustrated portrait, terracotta tonlarda)
- İsim (Fraunces 600, heading-md)
- Rol (caption, terracotta-500)
- 1 cümle "tipik replik" italic
- Hover: flip card → kişilik özellikleri

#### f) Seviye Sistemi (3 sütun, editorial)

Heading-xl: "Hangi seviyedesin?"

3 kart:

- **Stajyer** (rehberli) — yeşil aksan
- **Mid-Level** (serbest) — terracotta aksan
- **Senior** (tam simülasyon) — koyu yeşil aksan

Her kart: rozet ikonu, başlık, "Ne yaparsın", "Ne öğrenirsin", örnek deliverable.

#### g) Felsefe Section (full-bleed, bg-primary, big typography)

Sadece 1 büyük alıntı (display-lg Fraunces, italic):

> "Doğru cevabı buldurmak değil, _düşünme biçimini ortaya çıkarmak_."

Altında küçük: "— Platform felsefemiz"

#### h) Kimler İçin (3 persona kartı)

Editorial format: persona ismi + 2-3 cümle hikaye + "Sen de mi böylesin?" CTA

#### i) FAQ (Accordion)

5-6 soru, editorial accordion (geniş, generous padding)

#### j) Final CTA Section

Asymmetric: sol foto/illustration, sağ heading + button

#### k) Footer

3 sütun: Marka + ekosistem (mulakatsorulari linki) | Sayfalar | İletişim + sosyal

---

### 2. HAKKIMIZDA (`/hakkimizda`)

**Editorial article layout — narrow container (640px, reading-first)**

#### a) Hero

- Overline: "HİKAYEMİZ"
- H1 (display-md, Fraunces): "İş analisti olmak, sınava girmek değil. Bir gün geçirmek."
- Yayın tarihi + yazar formatı: "Yazan: Barış Ceylan · Mart 2026"
- Featured image: editorial photo (office desk, laptop, post-it notes)

#### b) Misyon (long-form prose)

- Body-lg, 2-3 paragraf
- Pull quote (display-sm Fraunces italic, terracotta vurgu) ortada

#### c) Felsefe Section

- Heading-lg + body-lg
- "Doğru cevabı buldurmak değil..." alıntısı vurgulu

#### d) Hikaye (Timeline)

- Tarih bazlı: "Mart 2025: Konsept doğdu" → "Mayıs 2026: Lansman"
- Her madde: editorial timeline marker (circle + line)

#### e) Ekip Section

**3 sütun grid**
Her ekip üyesi:

- Editorial portrait (B&W foto, hover'da renkli)
- İsim (heading-md Fraunces)
- Rol (caption terracotta)
- 2-3 cümle bio
- LinkedIn ikonu

#### f) Ekosistem

- mulakatsorulari.com.tr ile ilişki
- Editorial card showing the ecosystem

#### g) İletişim Formu

- Narrow centered, max-width 480px
- Minimal form: isim, email, mesaj
- Submit: primary button

---

### 3. SİMÜLASYON SAYFALARI

#### 3.1. Senaryo Seçim (`/simulasyon`)

**Layout:**

- Üstte breadcrumb: "Simülasyon › Senaryo Seç"
- Heading-xl (Fraunces): "Hangi senaryoda kendini test etmek istiyorsun?"
- Subtext: 1-2 cümle açıklama

**3 senaryo, dikey stack (editorial cards):**

- Her kart full-width, max-width 880px center
- Sol (40%): editorial photo/illustration
- Sağ (60%): sektör overline + senaryo başlığı + senaryo brief + "Bu Senaryoyu Seç →"
- Hover: subtle border highlight + arrow movement
- Click: kart kendi içinde animate ederek genişler, level seçim aşamasına geçer (ya da yeni rotaya gider)

#### 3.2. Seviye Seçim (`/simulasyon/[id]`)

**Layout:**

- Üstte: seçilen senaryonun mini özeti (badge + title + 1 cümle)
- Heading-xl: "Zorluk seviyeni seç"

**3 seviye kartı yan yana:**

- Her kart: seviye rozeti (Stajyer/Mid/Senior), açıklama, ne yapacaksın, tahmini süre
- Mid kartı: "Önerilen" terracotta etiketi
- Selection: tıklayınca kart selected state'e geçer (border green, scale 1.02), altta "Devam Et →" CTA çıkar

#### 3.3. Intro Screen (`/simulasyon/[id]/[level]/intro`)

**Cinematic intro:**

- Full-screen, bg-secondary
- Üstte gün bilgisi: "Pazartesi, 09:00"
- Heading-md: "TechCorp A.Ş. ofisine hoş geldin."
- 2-3 paragraf brief: ne olacak, hedef ne, nasıl ilerleyeceksin
- NPC'ler tanıtım grid (4 kart, küçük format)
- Alt: "Hazır mısın?" + "Güne Başla" primary button

#### 3.4. ANA SİMÜLASYON EKRANI (`/simulasyon/[id]/[level]/play`)

**3-Panel Editorial Workspace:**

**Üst Bar (sticky, h: 56px, bg-elevated, border-bottom):**

- Sol: senaryo + seviye + "Çık" butonu (warning style, küçük)
- Orta: sanal saat (Fraunces 600, 18px) + ilerleme bar
- Sağ: stres göstergesi (heart-rate animation, terracotta)

**Sol Panel — Inbox (320px, bg-secondary, border-right):**

```
[Top]: "📥 Gelen Kutusu" overline + unread count badge
[List]:
  - Email cards (compact)
    → NPC avatar (40x40 circle)
    → İsim + zaman (sağa)
    → Subject (1 line, bold if unread)
    → Preview (1 line, text-secondary)
    → Active state: terracotta-50 bg + terracotta-500 left border (3px)
[Bottom]: "Toplantı talep et" küçük buton
```

**Orta Panel — Active Task (flex-1, bg-primary):**

```
Top section (h: 80px, border-bottom):
  - Task pill badge: senaryo phase ("Sabah Mesajları", "Ana Görev", "Acil Durum")
  - Heading-lg (Fraunces): aktif task başlığı
  - Subtext: deadline, öncelik

Body (scroll, padding 32-48px):
  - Tabs: "Brief" | "Dokümanlar" | "Yazma Alanı"
  - Editorial reading layout (max-width 720px center)
  - Brief: long-form prose (body-lg, Inter)
  - Yazma Alanı:
    → Stajyer: Çoktan seçmeli kartlar (radio butonlar değil, full kart)
    → Mid: Borderless textarea, large font (18px), word counter
    → Senior: Rich text editor (Tiptap), template toolbar üstte
  - Bottom action bar: "Kaydet (taslak)" + "Cevap Yaz" + "Submit" butonlar

Empty state: editorial illustration + "Yeni mesaj bekleniyor..."
```

**Sağ Panel — Performance (320px, bg-secondary, border-left):**

```
Top: "📊 Performans" overline

4 metrik gauge (her biri):
  - Metric name (caption)
  - Radial progress (custom SVG, terracotta to green gradient)
  - Skor (Fraunces 600, 24px)

Live Feedback Feed:
  - "Iyi başlangıç" "Önceliklendirme dikkat" gibi mini cardlar
  - Stagger animation, en yenisi en üstte
  - Her kart: ikon + 1-2 satır feedback
  - Auto-fade older items

Bottom: "Sonu Görmek İstiyorum" küçük button (oturumu erken bitir)
```

**Pressure Event Tetiklendiğinde:**

- Tüm ekran kısa "kırmızı flash" (terracotta-100 overlay, 300ms fade)
- Modal açılır: "🚨 ACİL!" headline + olay açıklaması + 30 saniye geri sayım
- Modal kapatınca yeni mesaj inbox'a düşer

#### 3.5. Sonuç Ekranı (`/simulasyon/[id]/[level]/sonuc`)

**Editorial report layout:**

```
[Hero]:
  - Overline: "PERFORMANS RAPORU"
  - H1 (Fraunces display-md): "Senaryoyu tamamladın."
  - Subtext: senaryo + seviye + süre

[Skor Section]:
  - Genel skor: büyük dairesel (160px), Fraunces 700 72px
  - Harf notu (A/B/C/D), terracotta vurgu

[4 Metrik Radar Chart]:
  - Recharts kullan
  - Editorial styling: green/terracotta tonlarda

[Detaylı Feedback]:
  - Editorial article format
  - Headings (heading-lg Fraunces): "Güçlü Yönlerin", "Geliştirilecek Alanlar", "Kilit İçgörüler"
  - Body-lg paragraflar

[NPC Yorumları] (opsiyonel, eğlenceli):
  - "Ahmet (PM): 'Hızlı karar verdin, beğendim.'"
  - "Hakan Bey: 'Beni dinledin, teşekkürler.'"

[CTA Section]:
  - "Tekrar Dene" + "Başka Senaryo" + "Paylaş (LinkedIn)"
  - Paylaş: PNG export with editorial design (sertifika benzeri)
```

---

## 📱 RESPONSIVE BREAKPOINTS

```
mobile:   < 640px    → tek sütun, tab geçişli simülasyon
tablet:   640-1024px → 2 sütun grids
desktop:  1024-1440px → full editorial layout
ultra:    > 1440px   → max-width contained
```

**Simülasyon mobil davranışı:**

- 3 panel → tab navigator (alt nav: Inbox | Görev | Skor)
- Görev panelinde modalda aç/kapat
- Pressure event tam ekran modal

---

## 🎯 ERIŞILEBILIRLIK (A11y)

- WCAG AA contrast ratio (text-primary üzerinde bg-primary kontrastı 13.8:1, ok)
- Focus state: 2px solid green-500 outline + 4px offset
- Keyboard nav: tüm interaktif elementler tab'lanabilir
- Screen reader: ARIA labels her button/link/input için
- Reduced motion: `prefers-reduced-motion` ile animasyonları kapat

---

## 🛠️ İMPLEMENTASYON NOTLARI

**Tailwind config:**

- Yukarıdaki tüm renkleri `theme.extend.colors`'a ekle
- Custom font family: `fraunces`, `inter`, `mono`
- Custom shadows
- Custom animation keyframes

**shadcn config:**

- `--radius: 12px` base
- Tüm component renklerini brand tokenlara map'le

**Klasör yapısı:**

```
/components
  /ui              → shadcn (Button, Card, Input, etc.)
  /layout          → Navbar, Footer, PageContainer
  /marketing       → Hero, FeatureGrid, NPCCard, ScenarioCard
  /simulation      → InboxPanel, TaskPanel, ScorePanel, etc.
  /shared          → ThemeToggle, Logo
```

---

## ⛔ KESİNLİKLE YAPILMAYACAKLAR

1. **Default shadcn theme renkleri kullanma** — her şey kendi token'larımız
2. **Generic Tailwind renkleri (`blue-500`, `gray-700`) kullanma** — sadece custom tokenlar
3. **Lucide icons hariç ikon kütüphanesi ekleme** (Heroicons, FontAwesome NO)
4. **Stock illustration import etme** — tüm görseller custom (Midjourney/Photoshop sonra eklenecek, şimdilik placeholder)
5. **Bouncy animasyonlar** — sadece subtle ease-out
6. **Multiple font families** — sadece Fraunces + Inter (+ Mono)
7. **Glassmorphism / backdrop-blur** (modal backdrop hariç)
8. **Centered hero pattern** — asymmetric editorial layout zorunlu
9. **shadcn'in `border` default'u** — her zaman explicit `border-subtle`/`border-default`
10. **Generic SaaS gradient'ler** — solid renkler tercih

---

## 📦 BAŞLANGIÇ ADIMLARI

1. Tailwind config'i yukarıdaki tokenlarla güncelle
2. `globals.css`'e CSS variables (light + dark) yaz
3. Fraunces + Inter Google Font'tan yükle (`next/font/google`)
4. shadcn base componentleri yukarıdaki spec'lere göre customize et
5. `/components/layout/Navbar.tsx` ve `/components/layout/Footer.tsx` yarat
6. Anasayfa hero'dan başla, bölüm bölüm aşağı in
7. Her component için Storybook gerekmez ama her bölümü tek tek test et

**Bu brief'i her Claude Code promptunun başına bağlam olarak ekle. Spesifik task'leri kısa Türkçe olarak ver, "kesinlikle dokunma" kısıtlarını da yaz.**

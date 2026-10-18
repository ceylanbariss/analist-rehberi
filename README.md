# Analist Rehberi — İş Analisti Simülasyon Platformu

[![Canlı](https://img.shields.io/badge/canlı-analistrehberi.com-black?style=for-the-badge)](https://analistrehberi.com)
![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Gemini](https://img.shields.io/badge/LLM-Gemini_2.5_Flash-8E75B2?style=for-the-badge)

> **"İş analistliğini okumadan önce, bir gün yaşa."**
> _EN: A simulation where aspiring business analysts live through a real workday — AI-driven stakeholders, pressure events and LLM-graded deliverables._

İş analisti olmak isteyenler kitap okuyup video izliyor ama mesleğin kendisini — dolu bir inbox'ı, sabırsız bir PM'i, kızgın bir müşteriyi — hiç deneyimlemiyor. Analist Rehberi bu boşluğu kapatıyor: kullanıcı bir şirkette analistin iş gününü yaşar, yapay zeka ile çalışan paydaşlarla yazışır, karar verir ve yazdığı analiz dört boyutta değerlendirilir.

## Nasıl çalışır?

1. **Senaryo ve seviye seç** — E-ticaret iade süreci, fintech raporlama, sağlık randevu sistemi. Her biri Stajyer / Mid / Senior seviyelerinde (3 × 3 = 9 deneyim).
2. **İş gününü yaşa** — Sabah inbox açılır. Proje yöneticisi, geliştirici, veri analisti ve müşteri temsilcisi (her biri ayrı kişilikte bir **AI NPC**) yazar. Simülasyonun ortasında **baskı olayları** devreye girer: kızgın müşteri, kapsam değişikliği, deadline daralması.
3. **Deliverable üret** — Çoktan seçmeli yok. Boş bir editör, bir paydaş, bir deadline.
4. **Performansını gör** — LLM değerlendiricisi çıktıyı **analitik düşünme, paydaş yönetimi, önceliklendirme ve iletişim** boyutlarında puanlar; radar grafik ve satır satır geri bildirim verir.

## Öne çıkan teknik kararlar

| Konu                              | Yaklaşım                                                                                                                                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **AI paydaşlar (NPC)**            | Her NPC'nin kişiliği, tonu ve tipik cümleleri ayrı tanımlı (`lib/npcs/`). Senaryo bağlamı, seviye ve "baskı aktif mi" bilgisi prompt'a eklenir; aynı soru farklı NPC'de farklı tepki alır.                              |
| **Yapılandırılmış değerlendirme** | Değerlendirici JSON modunda çalışır (`temperature 0.3`); çıktı şemaya göre doğrulanır ve puanlar 0–10 aralığına sabitlenir — modelin uydurma alan ya da aralık dışı skor döndürmesi engellenir (`lib/ai/evaluator.ts`). |
| **Seviyeye göre koçluk**          | Koç endpoint'i stajyere yol gösterir, mid seviyeye sadece ipucu verir, senior'a yalnızca soru sorar (`app/api/coach`).                                                                                                  |
| **Maliyet ve dayanıklılık**       | NPC ve değerlendirme cevapları LRU önbellekte tutulur; API anahtarı yokken mock cevaplarla uygulama yine çalışır.                                                                                                       |
| **LLM bağımsızlığı**              | AI katmanı tek bir modülde (`lib/ai/`); Gemini ve Claude adaptörleri aynı arayüzü uygular.                                                                                                                              |
| **İçerik yönetimi**               | Admin paneliyle senaryo, NPC, baskı olayı ve zaman çizelgesi blokları (e-posta, toplantı, Slack, görev) kod yazmadan oluşturulur; NPC ve değerlendirme prompt'ları AI ile üretilebilir.                                 |

## Mimari

```
Kullanıcı ──► Next.js (App Router)
               ├─ /simulasyon          senaryo · seviye · çalışma alanı
               ├─ /api/npc/respond     NPC cevabı   ─┐
               ├─ /api/coach/respond   seviyeye göre koç ├─► lib/ai ──► Gemini / Claude
               ├─ /api/evaluate        deliverable puanlama ─┘   (önbellek + şema doğrulama)
               └─ /admin               senaryo editörü, kullanıcılar
                         │
                      Firebase (Auth + Firestore)
```

## Proje yapısı

```
app/            sayfalar ve API route'ları (marketing, workspace, admin)
components/     simülasyon, admin editörü ve UI bileşenleri
lib/ai/         LLM adaptörleri, prompt'lar, değerlendirici, önbellek
lib/npcs/       AI paydaş tanımları (PM, geliştirici, veri analisti, müşteri)
scenarios/      senaryo JSON'ları ve baskı olayı havuzu
types/          senaryo ve admin tipleri
```

## Yerelde çalıştırma

```bash
npm install
cp .env.example .env.local   # Gemini ve Firebase anahtarlarını gir
npm run dev                  # http://localhost:3000
```

Gemini anahtarı girilmezse NPC'ler mock cevaplarla çalışır; arayüzü anahtarsız da deneyebilirsiniz.

## Geliştirici

**Barış Ceylan** — [LinkedIn](https://www.linkedin.com/in/bar%C4%B1%C5%9F-ceylan-177296256) · [GitHub](https://github.com/ceylanbariss)

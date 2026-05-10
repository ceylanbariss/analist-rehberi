/**
 * Seed script: fintech-kriz senaryosunun stajyer seviyesine 4 test artefact ekler.
 * Idempotent — tekrar çalıştırınca üzerine yazar.
 *
 * Çalıştırma:
 *   npm run seed:artefacts
 *
 * Gerekli env vars (.env.local):
 *   FIREBASE_ADMIN_PROJECT_ID
 *   FIREBASE_ADMIN_CLIENT_EMAIL
 *   FIREBASE_ADMIN_PRIVATE_KEY
 */

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { initializeApp, cert, getApps, getApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

// Load .env.local manually (cross-platform, no dotenv dependency needed)
const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed
      .slice(eqIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

// ── Firebase Admin init ───────────────────────────────────────────────────

function getAdminApp() {
  if (getApps().length > 0) return getApp();
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Eksik env vars: FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY gerekli.\n" +
        ".env.local dosyasını kontrol et."
    );
  }
  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

const db = getFirestore(getAdminApp());

// ── Artefact data ─────────────────────────────────────────────────────────

const testArtefacts = [
  {
    id: "seed-doc-001",
    type: "jira",
    title: "TECH-247: Raporlama Modülü Veri Tutarsızlığı",
    metadata: {
      jiraId: "TECH-247",
      status: "In Progress",
      priority: "High",
      reporter: "Ahmet Yılmaz (PM)",
      assignee: "Atanmamış",
      sprint: "Sprint 14",
      storyPoints: 8,
      labels: ["dashboard", "veri", "kritik"],
      created: "Bugün 07:45",
      updated: "Bugün 08:50",
    },
    content: {
      description:
        "Canlıya çıkacak raporlama modülünde son dakika testlerinde kritik veri tutarsızlığı tespit edildi. " +
        "Dashboard'da gösterilen satış rakamları ERP sistemindeki değerlerle %12 sapma gösteriyor. " +
        "Modülün bugün saat 14:00'e kadar canlıya alınması planlanıyordu.",
      acceptanceCriteria: [
        "Veri tutarsızlığının kök nedeni tespit edilmeli ve yazılı olarak raporlanmalı",
        "ERP ile dashboard arasındaki sapmanın hangi aşamada oluştuğu belirlenmelidir",
        "Kısa vadeli workaround veya canlıya geçiş kararı paydaşlarla paylaşılmalı",
        "Etkilenen kullanıcı sayısı ve iş etkisi belgelenmelidir",
      ],
      comments: [
        {
          author: "Ahmet Yılmaz",
          role: "PM",
          date: "Bugün 07:45",
          text: "Bu sabah QA'den rapor geldi. Yönetim saat 14:00'e kadar karar bekliyor. İş analisti olarak kök nedeni belirlemenizi ve canlıya geçiş önerinizi en geç saat 11:00'e kadar iletmenizi rica ediyorum.",
        },
        {
          author: "Selin Çelik",
          role: "Tech Lead",
          date: "Bugün 08:20",
          text: "Ön incelememde sorunun veri dönüşüm katmanında olabileceğini düşünüyorum. ETL pipeline'ında son sprint'te yapılan değişiklikle ilişkili olabilir. Detaylı analiz için BA'nın da dahil olması gerekiyor.",
        },
      ],
    },
  },
  {
    id: "seed-doc-002",
    type: "incident",
    title: "INC-2024-089: Önceki Modül — Veri Senkronizasyon Arızası",
    metadata: {
      incidentId: "INC-2024-089",
      severity: "P2 — Yüksek",
      status: "Kapatıldı",
      reportedBy: "Mert Aydın (Data)",
      affectedUsers: "~340 dahili kullanıcı",
      startTime: "Dün 23:15",
      resolvedTime: "Bugün 06:30",
      duration: "7 saat 15 dakika",
    },
    content: {
      summary:
        "Raporlama altyapısının nightly batch job'u dün gece başarısız oldu. " +
        "Bu durum bugün sabah dashboard'larda dünün verilerinin gösterilmemesine yol açtı. " +
        "Sorun geçici workaround ile çözüldü ancak kalıcı düzeltme henüz yapılmadı.",
      timeline: [
        { time: "23:15", event: "Nightly batch job başlatıldı" },
        { time: "23:47", event: "İlk hata logu: 'Connection timeout to ERP API'" },
        { time: "00:03", event: "Job otomatik olarak retry yaptı — başarısız" },
        { time: "06:15", event: "Sabah ekibi durumu fark etti" },
        { time: "06:30", event: "Manuel müdahale ile partial sync tamamlandı" },
        { time: "07:00", event: "İlgili ekiplere bildirim gönderildi" },
      ],
      impact:
        "340 dahili kullanıcı bugün sabah güncel veri göremedi. " +
        "Yönetim raporları etkilendi. 3 müşteri görüşmesi manual veriyle yapılmak zorunda kalındı.",
      rootCause:
        "ERP sisteminin API rate limit'i geçtiğimiz hafta %30 düşürüldü. " +
        "Bu bilgi operasyon ekibiyle paylaşılmamış, batch job konfigürasyonu güncellenmemiş.",
      preventionMeasures: [
        "ERP API rate limit değişiklikleri için otomatik izleme kurulacak",
        "Batch job konfigürasyon değişiklikleri change log'a eklenecek",
        "Nightly job başarısızlığında anında SMS/e-posta uyarısı devreye alınacak",
        "ERP değişiklikleri için BA onay adımı sürece eklenecek",
      ],
    },
  },
  {
    id: "seed-doc-003",
    type: "meeting",
    title: "Acil Paydaş Toplantısı — Canlıya Geçiş Kararı",
    metadata: {
      date: "Bugün, 09:30–10:00 (30 dk)",
      location: "Toplantı Odası A / Zoom",
      organizer: "Ahmet Yılmaz (PM)",
      facilitator: "İş Analisti (Sen)",
    },
    content: {
      attendees: [
        { name: "Ahmet Yılmaz", role: "Product Manager", present: true },
        { name: "Selin Çelik", role: "Tech Lead", present: true },
        { name: "Mert Aydın", role: "Data Analyst", present: true },
        { name: "Hakan Bey", role: "Genel Müdür", present: false, note: "10:00 sonrası uygun" },
      ],
      agenda: [
        "Veri tutarsızlığının teknik analizi (Selin)",
        "İş etkisi değerlendirmesi",
        "Canlıya geçiş / erteleme kararı",
        "Acil aksiyon planı",
      ],
      notes:
        "Hakan Bey toplantıya katılamadı, kararlar yazılı olarak iletilecek. " +
        "Selin teknik analizini sundu: sapmanın ETL katmanındaki timezone dönüşüm hatasından kaynaklandığı belirlendi. " +
        "Fix için tahmini süre 4-6 saat. Grup oylamasında erteleme kararı verildi.",
      actionItems: [
        {
          item: "Veri tutarsızlığı kök neden raporunu hazırla",
          owner: "İş Analisti",
          due: "Bugün 11:00",
          done: false,
        },
        {
          item: "Canlıya geçiş erteleme bildirimini paydaşlara gönder",
          owner: "Ahmet Yılmaz",
          due: "Bugün 10:30",
          done: false,
        },
        {
          item: "Timezone fix'i tamamla ve test et",
          owner: "Selin Çelik",
          due: "Bugün 15:00",
          done: false,
        },
        {
          item: "Yönetim için özet rapor hazırla",
          owner: "Mert Aydın",
          due: "Bugün 12:00",
          done: false,
        },
      ],
    },
  },
  {
    id: "seed-doc-004",
    type: "uat",
    title: "UAT-TC-031: Raporlama Modülü Canlı Öncesi Test",
    metadata: {
      testId: "UAT-TC-031",
      version: "v2.1.0-rc3",
      tester: "Mert Aydın (Data Analyst)",
      date: "Dün 17:00",
      environment: "Staging",
      status: "Rejected",
    },
    content: {
      testCases: [
        {
          id: "TC-01",
          description: "Günlük satış raporu doğruluğu",
          expected: "ERP değerleriyle ±%1 sapma toleransı içinde",
          actual: "Ortalama %12 sapma tespit edildi — kabul edilemez",
          status: "Fail",
        },
        {
          id: "TC-02",
          description: "Tarih filtresi çalışması",
          expected: "Seçilen tarih aralığında doğru veri getirmeli",
          actual: "Timezone sorunu nedeniyle +1 gün kayması var",
          status: "Fail",
        },
        {
          id: "TC-03",
          description: "Kullanıcı rol bazlı veri görünürlüğü",
          expected: "Her kullanıcı yalnızca kendi departman verisini görmeli",
          actual: "Beklendiği gibi çalıştı",
          status: "Pass",
        },
        {
          id: "TC-04",
          description: "Dashboard yükleme süresi",
          expected: "5 saniye altında",
          actual: "Ortalama 3.2 saniye — kabul edilebilir",
          status: "Pass",
        },
      ],
      overallVerdict: "Rejected",
      comments:
        "2 kritik hata nedeniyle (TC-01, TC-02) production'a geçiş onaylanamaz. " +
        "Özellikle veri tutarsızlığı iş kararlarını doğrudan etkiliyor. " +
        "Mühendislik ekibine iade edildi. Düzeltme sonrası regresyon testi gerekli.",
    },
  },
];

// ── Main ──────────────────────────────────────────────────────────────────

async function main() {
  console.log("🔍 'fintech-kriz' senaryosu aranıyor...");

  const snap = await db.collection("scenarios").where("slug", "==", "fintech-kriz").get();

  if (snap.empty) {
    console.error(
      "❌ 'fintech-kriz' senaryosu bulunamadı.\n" +
        "   Admin panelinden senaryoyu oluştur veya slug'ı kontrol et."
    );
    process.exit(1);
  }

  const docRef = snap.docs[0].ref;
  const scenarioData = snap.docs[0].data();
  const scenarioTitle = scenarioData.title ?? "—";
  console.log(`✅ Senaryo bulundu: "${scenarioTitle}" (ID: ${snap.docs[0].id})`);

  // Idempotent — stajyer level documents'ı tamamen değiştir
  await docRef.update({
    "levels.stajyer.documents": testArtefacts,
    updatedAt: FieldValue.serverTimestamp(),
  });

  console.log(`✅ ${testArtefacts.length} artefact stajyer seviyesine yazıldı:`);
  testArtefacts.forEach((a) => console.log(`   • [${a.type}] ${a.title}`));
  console.log(
    "\n🎉 Seed tamamlandı. Admin panelinde fintech-kriz → Stajyer Seviyesi → Dokümanlar bölümünü kontrol et."
  );
}

main().catch((err) => {
  console.error("💥 Seed hatası:", err);
  process.exit(1);
});

// NPC bilgi bağlamı, yapay zekâ kapalıyken kişiliğe uygun yedek yanıtlar ve durum odaklı coach.
import type { LevelKey, SimEvent, SimNPC, SimRuntime, TaskAnswers } from "./types";
import type { Artefact } from "@/types/admin";
import { richDocText } from "./richdoc";
import { wordCount } from "./scoring";

export interface GeneratedDoc {
  title: string;
  content: string;
}

function artefactText(a: Artefact): string {
  // Belgenin özünü düz metne çevir (NPC bilgisi için)
  const c = a.content as unknown as Record<string, unknown>;
  const parts: string[] = [a.title];
  for (const v of Object.values(c)) {
    if (typeof v === "string") parts.push(v);
    else if (Array.isArray(v))
      parts.push(
        v
          .map((x) =>
            typeof x === "string" ? x : Object.values(x as Record<string, unknown>).join(" — ")
          )
          .join("; ")
      );
  }
  return parts.join("\n").slice(0, 2500);
}

/** NPC'nin bildiği her şey: gönderdiği mesajlar, sahip olduğu/paylaştığı belgeler */
export function npcKnowledge(
  rt: SimRuntime,
  npcId: string,
  delivered: SimEvent[],
  generatedDocs: Record<string, GeneratedDoc>
): string {
  const own = delivered.filter((e) => e.npcId === npcId);
  const lines = own.map(
    (e) =>
      `- Gönderdiğin ${e.channel === "slack" ? "Slack mesajı" : "mesaj"} (${e.subject}): ${e.body}`
  );
  for (const e of own) {
    const g = generatedDocs[e.id];
    if (g) lines.push(`- Paylaştığın belge "${g.title}" (tam metin):\n${g.content}`);
    if (e.meeting?.outcome) lines.push(`- Toplantı notun: ${e.meeting.outcome}`);
  }
  const npc = rt.npcs.find((n) => n.id === npcId);
  const first = npc?.name.split(" ")[0]?.toLocaleLowerCase("tr-TR") ?? "";
  for (const d of rt.documents) {
    if (d.rich) {
      const owner = d.rich.owner.toLocaleLowerCase("tr-TR");
      const mine = own.some((e) => e.id === d.eventId) || (first !== "" && owner.includes(first));
      if (mine) lines.push(`- Sendeki belge:\n${richDocText(d.rich)}`);
      continue;
    }
    if (!d.artefact) continue;
    const blob = JSON.stringify(d.artefact.metadata).toLocaleLowerCase("tr-TR");
    if (first && blob.includes(first))
      lines.push(`- Erişimin olan belge:\n${artefactText(d.artefact)}`);
  }
  return lines.join("\n").slice(0, 6000);
}

// ── Kişiliğe uygun yedek yanıt ───────────────────────────────────────────

function traits(npc: SimNPC) {
  const t = `${npc.personality ?? ""} ${npc.tone ?? ""} ${npc.role}`.toLocaleLowerCase("tr-TR");
  return {
    formal: /resmi|kurumsal|mesafeli|saygılı|müşteri|direktör|müdür|yönetici|cfo|ceo/.test(t),
    impatient: /sabırsız|aceleci|sert|direkt|baskı|deadline|sonuç odaklı|gergin/.test(t),
    warm: /samimi|yardımsever|sıcak|güler|destekleyici|nazik/.test(t),
  };
}

const PLACEHOLDER = /(…|\.\.\.|\d\)\s*(…|\.\.\.|$))/m;
const DOC_NOUN =
  /(rapor(u|un|da)?|doküman(ı)?|döküman(ı)?|belge(yi|nin)?|dosya(yı)?|veri(yi|leri)?|tablo(yu)?|excel)(\s|$|[.,?!])/i;
const DOC_VERB =
  /göremiyorum|bulamıyorum|göremedim|paylaş|gönder|ilet|nerede|nerde|atar mısın|eki/i;
const isDocAsk = (t: string) => DOC_NOUN.test(t) && DOC_VERB.test(t);
/** Cümle ortasında kesmeden kısaltır */
const clip = (t: string, max = 220) => {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > 60 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};
const stripGreeting = (t: string) =>
  t
    .split("\n")
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !/^(merhaba|selam|iyi çalışmalar|sevgiler|saygılar)[,!.]?$/i.test(l) &&
        !/^[-–—]\s*\S+$/.test(l)
    )
    .join(" ");

export function personaFallbackReply(opts: {
  npc: SimNPC;
  level: LevelKey;
  userText: string;
  turn: number;
  deadline: string;
  ownEvents: SimEvent[];
  doc?: GeneratedDoc | null;
  /** Bu kişinin gönderdiği, Dokümanlar'da duran belgelerin başlıkları */
  docTitles?: string[];
}): string {
  const { npc, level, userText, turn, deadline, ownEvents, doc, docTitles = [] } = opts;
  const tr = traits(npc);
  const you = tr.formal ? "siz" : "sen";
  const pick = <T>(arr: T[]) => arr[turn % arr.length];

  if (PLACEHOLDER.test(userText)) {
    return tr.impatient
      ? pick([
          `Mesajında maddeler boş kalmış. Ne istediğini net yazarsan hemen dönerim; tahmin yürütmeye vaktim yok.`,
          `Yine boş maddeler… Hangi bilgiye ihtiyacın var, tek tek yaz lütfen.`,
        ])
      : tr.formal
        ? `Mesajınızdaki maddeler doldurulmamış görünüyor. Hangi bilgilere ihtiyaç duyduğunuzu yazarsanız ${deadline}'dan önce dönüş yaparım.`
        : `Sanırım maddeleri doldurmayı unuttun 🙂 Neye ihtiyacın var, yazarsan bakarım.`;
  }

  if (isDocAsk(userText)) {
    if (doc) {
      const highlights = doc.content
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("##"))
        .slice(0, 3)
        .join(" ");
      return `${tr.formal ? "Raporu paylaştım, Dokümanlar sekmesinde tam hâli var." : "Raporu attım, Dokümanlar sekmesinde duruyor."} Öne çıkan kısım şu: ${highlights.slice(0, 380)}${level === "senior" ? " Yorumunu bekliyorum." : ""}`;
    }
    if (docTitles.length) {
      const names = docTitles
        .slice(0, 2)
        .map((t) => `"${t}"`)
        .join(" ve ");
      return tr.formal
        ? `${names} Dokümanlar sekmesinde, tamamını oradan açabilirsiniz. Orada bulamadığınız bir rakam olursa hangisi olduğunu yazın.`
        : `${names} Dokümanlar sekmesinde, tamamı orada. İçinde bulamadığın bir rakam olursa hangisi olduğunu yaz, bakayım.`;
    }
    const mine = ownEvents[0];
    return tr.formal
      ? `Paylaştığım bilgilerin özeti şöyle: ${(mine ? clip(stripGreeting(mine.body)) : undefined) ?? "elimdeki veriler henüz derlenmedi."} Belirli bir metrik veya kırılım gerekiyorsa hangisi olduğunu yazın, ona göre ileteyim.`
      : `Elimdeki özet şu: ${(mine ? clip(stripGreeting(mine.body)) : undefined) ?? "veriler hâlâ derleniyor."} Hangi metrik ya da kırılım lazım, onu yaz; ona göre göndereyim.`;
  }

  if (/ne zaman|saat|deadline|teslim|bugün/i.test(userText)) {
    return tr.impatient
      ? `Teslim ${deadline}. Benden önce senin netleştirmen gereken şey ne, onu söyle.`
      : `Teslim ${deadline}. Bu arada benden ihtiyacın olan bir şey varsa şimdiden ${you === "siz" ? "iletin" : "ilet"}.`;
  }

  if (wordCount(userText) < 5) {
    return tr.impatient
      ? pick([
          `Biraz daha açar mısın? Neyi kastediyorsun?`,
          `Bu kadar kısa yazınca anlamıyorum, ne istiyorsun?`,
        ])
      : `Tam anlayamadım, biraz açar ${you === "siz" ? "mısınız" : "mısın"}?`;
  }

  const byLevel: Record<LevelKey, string[]> = {
    stajyer: [
      `Mantıklı bir başlangıç. Bir de ${npc.role.toLocaleLowerCase("tr-TR")} olarak benim en çok önemsediğim şey kapsamın netleşmesi; bunu da not et.`,
      `Tamam, bu yaklaşım işe yarar. İstersen kararını yazıya dökmeden önce bir de etkilenecek ekiplerle teyit et.`,
    ],
    mid: [
      `Anladım. Peki bunun önceliği ne, hangi veriye dayanıyorsun?`,
      `Olabilir ama somut bir öneri görmem lazım: ne, kim, ne zaman?`,
    ],
    senior: [
      `Bu benim önceliğimle çelişiyor. Neden bunu öne alalım, gerekçen ne?`,
      `Bunu kabul etmem için riskini ve maliyetini görmem lazım. Rakamla gel.`,
    ],
  };
  const base = pick(byLevel[level]);
  return tr.formal ? base.replace(/\bsen\b/g, "siz") : base;
}

// ── Coach durum özeti ve kural tabanlı coach ─────────────────────────────

export interface CoachInput {
  rt: SimRuntime;
  level: LevelKey;
  virtualTime: string;
  delivered: SimEvent[];
  readIds: Set<string>;
  handledIds: Set<string>;
  meetingAnswered: Set<string>;
  answers: TaskAnswers;
  taskPct: number;
  pressurePending: boolean;
  docTitles: string[];
  missingDocEvents: SimEvent[];
  senderName: (e: SimEvent) => string;
}

export function coachStateText(i: CoachInput): string {
  const t = i.rt.task;
  const lines: string[] = [
    `Seviye: ${i.level}. Sanal saat ${i.virtualTime}, teslim ${i.rt.deadline}.`,
    `Görev: ${t.kind === "multiple-choice" ? "çoktan seçmeli kararlar" : t.kind === "short-report" ? "kısa rapor" : "bölümlü BRD"} — "${t.title}", %${i.taskPct} tamamlandı.`,
  ];
  if (t.kind === "brd") {
    const missing = t.sections.filter(
      (s) => s.required && wordCount(i.answers.sections[s.id] ?? "") < 15
    );
    if (missing.length)
      lines.push(`Eksik zorunlu BRD bölümleri: ${missing.map((m) => m.label).join(", ")}`);
  }
  lines.push("Gelen kutusu (yeniden eskiye):");
  for (const e of i.delivered.slice(0, 14)) {
    const st = [
      i.readIds.has(e.id) ? "okundu" : "OKUNMADI",
      e.channel === "meeting"
        ? i.meetingAnswered.has(e.id)
          ? "davet yanıtlandı"
          : "DAVET BEKLİYOR"
        : "",
      e.requiresResponse && !i.handledIds.has(e.id) ? "YANIT BEKLİYOR" : "",
    ]
      .filter(Boolean)
      .join(", ");
    lines.push(
      `- ${i.senderName(e)} — ${e.channel} — "${e.subject}" (${st}): ${e.body.slice(0, 160)}`
    );
  }
  lines.push(
    i.docTitles.length
      ? `Dokümanlar sekmesi: ${i.docTitles.join("; ")}`
      : "Dokümanlar sekmesi: boş."
  );
  if (i.missingDocEvents.length)
    lines.push(
      `İçeriği yüklenemeyen belge paylaşımları: ${i.missingDocEvents.map((e) => `${i.senderName(e)} — ${e.subject}`).join("; ")}`
    );
  if (i.pressurePending) lines.push("Baskı anı: YANITLANMADI.");
  return lines.join("\n");
}

export function ruleCoach(i: CoachInput, question?: string): string {
  const q = (question ?? "").toLocaleLowerCase("tr-TR");
  const lv = i.level;
  const name = (e: SimEvent) => i.senderName(e);
  const say = (stajyer: string, mid: string, senior: string) =>
    lv === "stajyer" ? stajyer : lv === "mid" ? mid : senior;

  if (isDocAsk(q) || /rapor nerede|raporu göremiyorum|rapor yok/i.test(q)) {
    const m = i.missingDocEvents[0];
    if (m) {
      const first = name(m).split(" ")[0];
      return say(
        `${name(m)} raporu paylaştığını söylüyor ama rapor içeriği şu an sisteme yüklenmedi. ${first}'e yanıt yazıp raporun kendisini iste ve neye ihtiyacın olduğunu netleştir: hangi dönem, hangi metrikler (ör. zamanında teslim oranı, gecikme süresi, maliyet) ve hangi kırılım (bölge, depo, ekip). Belirsiz bir "bilgi lazım" mesajı yerine bu üç maddeyi yazman cevabı hızlandırır.`,
        `Rapor içeriği sistemde yok. ${first}'den raporu isterken dönem, metrik ve kırılımı tek mesajda netleştir.`,
        `Elinde rapor yokken analize dayanak ne olacak? ${first}'den tam olarak hangi veriyi istemen gerekiyor ve bu veri hangi kararını değiştirir?`
      );
    }
    if (i.docTitles.length)
      return say(
        `Belgeler orta paneldeki "Dokümanlar" sekmesinde: ${i.docTitles.slice(0, 3).join(", ")}. Açıp rakamları not al, raporunda bu rakamlara atıf yap.`,
        `Dokümanlar sekmesine bak: ${i.docTitles.slice(0, 3).join(", ")}.`,
        `Dokümanlardaki rakamlar hangi paydaşın iddiasını destekliyor, hangisini çürütüyor?`
      );
  }

  if (i.pressurePending)
    return say(
      `Önce baskı anına yanıt ver, gelen kutusunda işaretli mesaj seni bekliyor. Kabul ya da ret yazmadan önce etkisini (süre, kapsam, risk) bir cümleyle belirt ve bir sonraki adımı öner.`,
      `Baskı anı yanıtsız duruyor; bekledikçe zaman puanın düşüyor.`,
      `Baskı anındaki talebi kabul edersen neyi feda ediyorsun?`
    );

  const meeting = i.delivered.find((e) => e.channel === "meeting" && !i.meetingAnswered.has(e.id));
  if (meeting)
    return say(
      `${name(meeting)} seni "${meeting.meeting?.topic ?? meeting.subject}" toplantısına çağırdı. Katılırsan toplantıdan sonra işine yarayacak bir not gelecek; reddedeceksen bilgiyi nasıl alacağını düşün.`,
      `"${meeting.meeting?.topic ?? meeting.subject}" davetini yanıtlamadın.`,
      `${name(meeting)}'in toplantısı senin teslimine ne katar, ne götürür?`
    );

  const waiting = i.delivered.find((e) => e.requiresResponse && e.npcId && !i.handledIds.has(e.id));
  if (waiting)
    return say(
      `${name(waiting)}'in "${waiting.subject}" mesajı yanıt bekliyor. Kısa bir yanıtla ne yapacağını ve ne zaman döneceğini söyle; belirsiz noktaları madde madde sor.`,
      `${name(waiting)} hâlâ yanıt bekliyor: "${waiting.subject}".`,
      `${name(waiting)}'in mesajındaki asıl risk ne, ve sen bunu nasıl yöneteceksin?`
    );

  const t = i.rt.task;
  if (t.kind === "brd") {
    const missing = t.sections.filter(
      (s) => s.required && wordCount(i.answers.sections[s.id] ?? "") < 15
    );
    if (missing.length)
      return say(
        `BRD'de şu zorunlu bölümler boş ya da çok kısa: ${missing.map((m) => m.label).join(", ")}. Gelen mesajlardaki rakamları ilgili bölüme taşı.`,
        `Eksik zorunlu bölümler: ${missing.map((m) => m.label).join(", ")}.`,
        `${missing[0].label} bölümünü yazarken hangi paydaşın itirazını öngörüyorsun?`
      );
  }
  if (t.kind === "short-report" && wordCount(i.answers.report) < t.minWords)
    return say(
      `Raporun ${wordCount(i.answers.report)} kelime; hedef ${t.minWords}-${t.maxWords}. Görevdeki başlıkları sırayla kullan ve her başlıkta en az bir veriye dayan.`,
      `Rapor hedefin altında (${wordCount(i.answers.report)}/${t.minWords} kelime).`,
      `Raporunun ilk paragrafını okuyan yönetici hangi kararı vermeli?`
    );
  if (t.kind === "multiple-choice") {
    const open = t.questions.find(
      (qq) =>
        !i.answers.choices[qq.id] &&
        (!qq.unlockAfterEventId || i.delivered.some((e) => e.id === qq.unlockAfterEventId))
    );
    if (open)
      return say(
        `Görev sekmesinde yanıtlanmamış bir karar var: "${open.question.slice(0, 120)}". İlgili mesajı tekrar oku ve seçenekleri "kime, neyi, neden" sorularıyla tart.`,
        `Açık bir karar sorusu var: "${open.question.slice(0, 90)}…"`,
        `Açık karar sorusunda en cazip seçeneğin gizli maliyeti ne?`
      );
  }
  return say(
    `Şu an iyi gidiyorsun. Teslimden önce gelen kutusunda yanıtsız mesaj kalmadığından emin ol ve çıktını ${i.rt.deadline}'dan önce teslim et.`,
    `Hazır görünüyorsun; teslim saati ${i.rt.deadline}.`,
    `Teslim etmeden önce: çıktın hangi paydaşı memnun etmeyecek ve bunu nasıl karşılayacaksın?`
  );
}

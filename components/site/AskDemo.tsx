"use client";

import { useState } from "react";
import { initialsOf } from "./People";

const QUESTIONS = [
  { id: "muglak", label: "Muğlak soru", text: "Selam, bu konuda ne düşünüyorsun?" },
  {
    id: "net",
    label: "Net soru",
    text: "Tuzla'daki fazla siparişi Kemalpaşa'ya kaydırmayı düşünüyorum. Senin tarafında bunu engelleyen ne var?",
  },
] as const;

const PEOPLE = [
  {
    name: "Deniz Arslan",
    role: "Operasyon Direktörü",
    temper: "Kısa konuşur, rakam ister",
    color: "#35616E",
    muglak: "Hangi konuda? Raporu okuduysan bir sonuçla gel.",
    net: "Benim tarafımda engel yok. Zamanında teslim oranına etkisini yaz, öğleden sonra yönetime götüreyim.",
  },
  {
    name: "İrem Şahin",
    role: "Depo Süreçleri Müdürü",
    temper: "Ekibini korur, sahayı bilir",
    color: "#A4532F",
    muglak: "Ne düşüneyim, ekibim üç haftadır fazla mesaide. Biraz daha açık sorar mısın?",
    net: "Yer var ama oradaki ekip aynı gün siparişine alışık değil. Bana bir hafta ver, iki kişiyi Tuzla'dan göndereyim.",
  },
  {
    name: "Emre Kılıç",
    role: "Teknoloji Ürün Lideri",
    temper: "Rahat, ama kapsamı kollar",
    color: "#5D5478",
    muglak: "Selam! Konu geniş, nereden başlasak bilemedim. Sprint planına bir göz attın mı?",
    net: "Yönlendirme kuralı bizde duruyor, küçük bir iş. Yalnız bu sprint dolu, bir şeyi çıkarmamız gerekir. Hangisini çıkaralım?",
  },
];

export function AskDemo() {
  const [q, setQ] = useState<"muglak" | "net">("muglak");
  const active = QUESTIONS.find((x) => x.id === q)!;
  return (
    <div className="ask">
      <div role="group" aria-label="Sorunun biçimi" className="ask-switch">
        {QUESTIONS.map((x) => (
          <button key={x.id} type="button" aria-pressed={q === x.id} onClick={() => setQ(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="ask-mine">{active.text}</p>
      <ul aria-live="polite">
        {PEOPLE.map((p) => (
          <li key={p.name}>
            <span className="ask-avatar" style={{ background: p.color }} aria-hidden>
              {initialsOf(p.name)}
            </span>
            <div>
              <p>
                <b>{p.name}</b>, {p.role}
              </p>
              <p className="ask-temper">{p.temper}</p>
              <p key={q} className="ask-answer">
                {p[q]}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

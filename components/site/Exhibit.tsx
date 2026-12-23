// Her senaryonun kendi raporundan çıkan tek veri ve sorduğu soru.
import type { ReactNode } from "react";

interface ExhibitDef {
  question: string;
  caption: string;
  tone: string;
  art: ReactNode;
}

const T = ({
  x,
  y,
  children,
  size = 15,
  bold = false,
  anchor = "start",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  bold?: boolean;
  anchor?: "start" | "middle" | "end";
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontWeight={bold ? 700 : 450}
    textAnchor={anchor}
    fill="currentColor"
  >
    {children}
  </text>
);

const EXHIBITS: Record<string, ExhibitDef> = {
  "lojistik-onceliklendirme": {
    question: "Kapasite kâğıt üzerinde yetiyor. Siparişler neden gecikiyor?",
    caption: "Zamanında teslim oranı, son üç ay",
    tone: "#E3EBED",
    art: (
      <>
        <path d="M0 88H400" stroke="currentColor" strokeDasharray="3 5" opacity=".5" />
        <T x={0} y={108} size={13}>
          Sözleşmelerin alt sınırı %85
        </T>
        <path d="M46 38 L200 55 L354 110" fill="none" stroke="#35616E" strokeWidth="5" />
        {[
          [46, 38, "%94"],
          [200, 55, "%91"],
          [354, 110, "%81"],
        ].map(([x, y, l]) => (
          <g key={l as string}>
            <circle cx={x as number} cy={y as number} r="7" fill="#35616E" />
            <T
              x={x as number}
              y={(y as number) + (l === "%81" ? 36 : -16)}
              anchor="middle"
              size={22}
              bold
            >
              {l}
            </T>
          </g>
        ))}
      </>
    ),
  },
  "egitim-tech-degisim-yonetimi": {
    question: "Teknoloji çalışıyor. Eğitmenler neden istemiyor?",
    caption: "Pilot memnuniyeti, 5 üzerinden",
    tone: "#F6EACB",
    art: (
      <>
        {(
          [
            ["Ses ve görüntü", 4.1],
            ["Ders planlama", 3.0],
            ["Arayüz", 2.6],
            ["Destek", 2.4],
          ] as const
        ).map(([l, v], i) => (
          <g key={l} transform={`translate(0 ${14 + i * 38})`}>
            <T x={0} y={5}>
              {l}
            </T>
            <path d="M130 0H345" stroke="currentColor" opacity=".25" />
            <path d={`M130 0H${130 + v * 43}`} stroke="currentColor" strokeWidth="3" />
            <circle cx={130 + v * 43} cy="0" r="8" fill={i ? "#A4532F" : "#2C5A66"} />
            <T x={400} y={6} anchor="end" bold size={18}>
              {v.toFixed(1).replace(".", ",")}
            </T>
          </g>
        ))}
      </>
    ),
  },
  "ecommerce-kampanya": {
    question: "Yönetim anında iade istiyor. İadelerin nedeni bu ekranda mı?",
    caption: "Ayda 8.400 iadenin nedenleri",
    tone: "#F0E1D8",
    art: (
      <>
        {(
          [
            ["Yanlış ürün", 31, "#A4532F"],
            ["Açıklamayla uyuşmuyor", 28, "#C98562"],
            ["Fikir değişikliği", 22, "#8FA0A3"],
            ["Hasarlı", 19, "#5B7076"],
          ] as const
        ).map(([l, v, c], i, a) => {
          const x = a.slice(0, i).reduce((s, r) => s + r[1], 0) * 4;
          return (
            <g key={l}>
              <rect x={x} y="8" width={v * 4 - 3} height="46" fill={c} />
              <text x={x + 9} y="38" fontSize="18" fontWeight="700" fill="#fff">
                %{v}
              </text>
              <rect x={i % 2 ? 214 : 0} y={i < 2 ? 82 : 116} width="13" height="13" fill={c} />
              <T x={(i % 2 ? 214 : 0) + 21} y={(i < 2 ? 82 : 116) + 12}>
                {l}
              </T>
            </g>
          );
        })}
      </>
    ),
  },
  "saglik-randevu": {
    question: "Kardiyoloji daha az randevuyla neden daha çok iptal yaşıyor?",
    caption: "Çakışma nedeniyle günlük iptal",
    tone: "#E1E9E8",
    art: (
      <>
        {(
          [
            ["Kardiyoloji", 142, 19],
            ["Ortopedi", 168, 17],
            ["Dahiliye", 221, 14],
          ] as const
        ).map(([l, n, c], i) => (
          <g key={l} transform={`translate(0 ${10 + i * 50})`}>
            <T x={0} y={8}>
              {l}
            </T>
            <T x={0} y={27} size={13}>
              {n} randevu
            </T>
            {Array.from({ length: c }, (_, k) => (
              <rect
                key={k}
                x={118 + k * 12.5}
                y="-3"
                width="8"
                height="26"
                fill={i ? "#5F8791" : "#A4532F"}
              />
            ))}
            <T x={400} y={18} anchor="end" bold size={20}>
              {c}
            </T>
          </g>
        ))}
      </>
    ),
  },
  "fintech-kriz": {
    question: "Raporu otomatikleştirmek on iki hatanın hepsini çözer mi?",
    caption: "Son üç aydaki raporlama hataları",
    tone: "#E6E4EC",
    art: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x={(i % 6) * 48}
            y={Math.floor(i / 6) * 48 + 4}
            width="40"
            height="40"
            fill={i < 10 ? "#5D5478" : "#A4532F"}
          />
        ))}
        <T x={0} y={130}>
          10 elle yapılan adımda
        </T>
        <T x={192} y={130}>
          2 kaynak veride
        </T>
      </>
    ),
  },
};

export const exhibitFor = (slug: string) => EXHIBITS[slug];

export function Exhibit({ slug }: { slug: string }) {
  const e = EXHIBITS[slug];
  if (!e) return null;
  return (
    <figure className="exhibit" style={{ background: e.tone }}>
      <figcaption>{e.caption}</figcaption>
      <svg viewBox="0 0 400 156" role="img" aria-label={e.caption}>
        {e.art}
      </svg>
    </figure>
  );
}

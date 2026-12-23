// Beş boyutlu (0–10) radar grafik — bağımlılıksız SVG.
interface Axis {
  label: string;
  value: number; // 0–10
}

export function RadarChart({
  axes,
  compare,
  size = 300,
}: {
  axes: Axis[];
  /** Karşılaştırma katmanı (ör. önceki deneme) */
  compare?: number[];
  size?: number;
}) {
  const c = size / 2;
  const r = size / 2 - 52;
  const n = axes.length;
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (i: number, v: number) => {
    const a = angle(i);
    const d = (Math.max(0, Math.min(10, v)) / 10) * r;
    return [c + Math.cos(a) * d, c + Math.sin(a) * d];
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(",")).join(" ");

  return (
    <svg
      viewBox={`-48 -8 ${size + 96} ${size + 16}`}
      width="100%"
      style={{ maxWidth: size + 96 }}
      role="img"
      aria-label={`Yetkinlik radarı: ${axes.map((a) => `${a.label} ${a.value}/10`).join(", ")}`}
    >
      {[2, 4, 6, 8, 10].map((lv) => (
        <polygon
          key={lv}
          points={poly(axes.map(() => lv))}
          fill="none"
          stroke="#CBD3D3"
          strokeWidth={lv === 10 ? 1.2 : 0.8}
        />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 10);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#CBD3D3" strokeWidth={0.8} />;
      })}
      {compare && (
        <polygon
          points={poly(compare)}
          fill="rgba(142,77,49,0.08)"
          stroke="#9A4A24"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
      )}
      <polygon
        points={poly(axes.map((a) => a.value))}
        fill="rgba(50,83,59,0.18)"
        stroke="#2C5A66"
        strokeWidth={2}
      />
      {axes.map((a, i) => {
        const [x, y] = pt(i, a.value);
        return <circle key={i} cx={x} cy={y} r={3.5} fill="#2C5A66" />;
      })}
      {axes.map((a, i) => {
        const ang = angle(i);
        const lx = c + Math.cos(ang) * (r + 26);
        const ly = c + Math.sin(ang) * (r + 22);
        const anchor =
          Math.abs(Math.cos(ang)) < 0.2 ? "middle" : Math.cos(ang) > 0 ? "start" : "end";
        return (
          <g key={a.label}>
            <text x={lx} y={ly} textAnchor={anchor} fontSize={11} fontWeight={600} fill="#4B585A">
              {a.label}
            </text>
            <text
              x={lx}
              y={ly + 13}
              textAnchor={anchor}
              fontSize={11}
              fontWeight={700}
              fill="#2C5A66"
            >
              {a.value.toFixed(1).replace(".", ",")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

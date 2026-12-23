"use client";

import { motion, type MotionValue } from "framer-motion";

// Ofis penceresinden görünen şehir: [x, genişlik, yükseklik]
const BACK: [number, number, number][] = [
  [0, 90, 120],
  [96, 60, 170],
  [162, 110, 95],
  [300, 70, 150],
  [378, 90, 200],
  [474, 120, 110],
  [640, 80, 180],
  [728, 64, 130],
  [800, 130, 160],
  [980, 74, 215],
  [1062, 110, 125],
  [1210, 90, 175],
  [1308, 70, 140],
  [1386, 120, 100],
  [1540, 60, 190],
];
const FRONT: [number, number, number][] = [
  [20, 130, 70],
  [190, 90, 105],
  [330, 150, 58],
  [520, 100, 92],
  [690, 160, 62],
  [900, 96, 112],
  [1040, 150, 66],
  [1230, 110, 98],
  [1390, 170, 60],
];

export function Skyline({ lights }: { lights: MotionValue<number> }) {
  return (
    <svg
      aria-hidden
      className="film-skyline"
      viewBox="0 0 1600 220"
      preserveAspectRatio="xMidYMax slice"
    >
      <g fill="#1D4A57" opacity=".22">
        {BACK.map(([x, w, ht]) => (
          <rect key={x} x={x} y={220 - ht} width={w} height={ht} />
        ))}
      </g>
      <g fill="#173C44" opacity=".42">
        {FRONT.map(([x, w, ht]) => (
          <rect key={x} x={x} y={220 - ht} width={w} height={ht} />
        ))}
      </g>
      <motion.g style={{ opacity: lights }} fill="#FFE08A">
        {[...BACK, ...FRONT].flatMap(([x, w, ht], b) =>
          Array.from({ length: Math.floor(w / 18) * Math.floor(ht / 22) }, (_, i) => {
            const cols = Math.floor(w / 18);
            if ((i * 7 + b * 5) % 4 === 0 || (i * 3 + b) % 5 < 2) return null;
            return (
              <rect
                key={`${x}-${i}`}
                x={x + 7 + (i % cols) * 18}
                y={220 - ht + 9 + Math.floor(i / cols) * 22}
                width="7"
                height="9"
              />
            );
          })
        )}
      </motion.g>
    </svg>
  );
}

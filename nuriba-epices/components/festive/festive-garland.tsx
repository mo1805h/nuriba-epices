"use client";

import { useDecor } from "./use-decor";

// String of lights hanging under the header, on every page.
// Purely decorative: no clicks, hidden from screen readers.

const SEGMENTS = 22; // 22 x 112px covers wide screens; the rest is cut off
const W = 112;
const POINTS = [0.22, 0.5, 0.78].map((t) => ({
  x: W * t,
  // point on the wire  M0 4 Q56 22 112 4
  y: (1 - t) * (1 - t) * 4 + 2 * t * (1 - t) * 22 + t * t * 4,
}));

const COLORS = {
  noel: ["#c1121f", "#fff4dc", "#2f9e57"],
  "nouvel-an": ["#ffffff", "#c7d2fe", "#e5e7eb"],
};

function Star({ x, y, fill }: { x: number; y: number; fill: string }) {
  const cy = y + 9;
  return (
    <path
      d={`M${x} ${cy - 6.5} L${x + 1.8} ${cy - 1.8} L${x + 6.5} ${cy} L${x + 1.8} ${cy + 1.8} L${x} ${cy + 6.5} L${x - 1.8} ${cy + 1.8} L${x - 6.5} ${cy} L${x - 1.8} ${cy - 1.8} Z`}
      fill={fill}
    />
  );
}

export default function FestiveGarland() {
  const decor = useDecor();
  if (!decor) return null;
  const colors = COLORS[decor];
  const wire = decor === "noel" ? "#1f4d2e" : "#c7d2fe";

  return (
    <div
      aria-hidden="true"
      className="festive-garland pointer-events-none absolute inset-x-0 top-full -mt-1 h-[40px] overflow-hidden"
    >
      <div className="flex w-max">
        {Array.from({ length: SEGMENTS }, (_, s) => (
          <svg key={s} width={W} height="40" viewBox={`0 0 ${W} 40`} className="block shrink-0">
            <path d={`M0 4 Q56 22 ${W} 4`} fill="none" stroke={wire} strokeWidth="1.5" opacity="0.9" />
            {decor === "noel" && (
              // little holly sprig where two loops of the garland meet
              <g transform="translate(0 4)">
                <path d="M0 0 C-7 -1 -11 3 -12 7 C-8 5 -4 5 0 0 Z" fill="#1f6b3a" />
                <path d="M0 0 C7 -1 11 3 12 7 C8 5 4 5 0 0 Z" fill="#2f9e57" />
                <circle cx="-1.8" cy="2.2" r="2.1" fill="#c1121f" />
                <circle cx="1.8" cy="2.6" r="2.1" fill="#e11d48" />
              </g>
            )}
            {POINTS.map((p, i) => {
              const n = s * 3 + i;
              const fill = colors[n % colors.length];
              return (
                <g
                  key={i}
                  className="festive-bulb"
                  style={{ animationDelay: `${((n * 7) % 11) * 0.23}s` }}
                >
                  <circle cx={p.x} cy={p.y + 9} r="9" fill={fill} opacity="0.28" className="festive-glow" />
                  {decor === "noel" ? (
                    <>
                      <rect x={p.x - 2} y={p.y} width="4" height="3.4" rx="0.8" fill="#1f4d2e" />
                      <ellipse cx={p.x} cy={p.y + 9} rx="3.8" ry="5.6" fill={fill} />
                    </>
                  ) : (
                    <Star x={p.x} y={p.y} fill={fill} />
                  )}
                </g>
              );
            })}
          </svg>
        ))}
      </div>
    </div>
  );
}

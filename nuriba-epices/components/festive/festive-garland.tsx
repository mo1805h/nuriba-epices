"use client";

import { useDecor } from "./use-decor";

// String of lights hanging under the header, on every page.
// Purely decorative: no clicks, hidden from screen readers.

const SEGMENTS = 26; // 26 x 96px covers wide screens; the rest is cut off
const POINTS = [0.2, 0.5, 0.8].map((t) => ({
  x: 96 * t,
  // point on the wire  M0 3 Q48 17 96 3
  y: (1 - t) * (1 - t) * 3 + 2 * t * (1 - t) * 17 + t * t * 3,
}));

const COLORS = {
  noel: ["#c1121f", "#fff4dc", "#2f9e57"],
  "nouvel-an": ["#ffffff", "#c7d2fe", "#e5e7eb"],
};

function Star({ x, y, fill }: { x: number; y: number; fill: string }) {
  const cy = y + 7;
  return (
    <path
      d={`M${x} ${cy - 5} L${x + 1.4} ${cy - 1.4} L${x + 5} ${cy} L${x + 1.4} ${cy + 1.4} L${x} ${cy + 5} L${x - 1.4} ${cy + 1.4} L${x - 5} ${cy} L${x - 1.4} ${cy - 1.4} Z`}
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
      className="festive-garland pointer-events-none absolute inset-x-0 top-full h-[30px] overflow-hidden"
    >
      <div className="flex w-max">
        {Array.from({ length: SEGMENTS }, (_, s) => (
          <svg key={s} width="96" height="30" viewBox="0 0 96 30" className="block shrink-0">
            <path d="M0 3 Q48 17 96 3" fill="none" stroke={wire} strokeWidth="1.2" opacity="0.85" />
            {POINTS.map((p, i) => {
              const n = s * 3 + i;
              const fill = colors[n % colors.length];
              return (
                <g
                  key={i}
                  className="festive-bulb"
                  style={{ animationDelay: `${((n * 7) % 11) * 0.23}s` }}
                >
                  <circle cx={p.x} cy={p.y + 7} r="6.5" fill={fill} opacity="0.28" className="festive-glow" />
                  {decor === "noel" ? (
                    <>
                      <rect x={p.x - 1.6} y={p.y} width="3.2" height="2.6" rx="0.6" fill="#1f4d2e" />
                      <ellipse cx={p.x} cy={p.y + 7} rx="2.9" ry="4.3" fill={fill} />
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

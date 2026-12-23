"use client";

import type { Decor } from "@/lib/themes";
import { useDecor } from "./use-decor";

// Garland hanging under the header, on every page. Each theme has its own:
// Noël lights + holly, Nouvel An crystal drops, Saint-Valentin hearts, fête nationale
// bunting, Ramadan crescents & eight-point stars, Tabaski lanterns, Black Friday tags.
// Purely decorative: no clicks, hidden from screen readers.

const W = 112; // width of one loop of the garland
const SEGMENTS = 22; // 22 x 112px covers wide screens; the rest is cut off

/** Point on the wire  M0 4 Q56 22 112 4  at position t (0..1). */
function onWire(t: number) {
  return { x: W * t, y: (1 - t) * (1 - t) * 4 + 2 * t * (1 - t) * 22 + t * t * 4 };
}
const THREE = [0.22, 0.5, 0.78].map(onWire);
const FIVE = [0.1, 0.3, 0.5, 0.7, 0.9].map(onWire);

const WIRE: Record<Decor, string> = {
  noel: "#1f4d2e",
  "nouvel-an": "#c7d2fe",
  "saint-valentin": "#fbcfe8",
  independance: "#ffffff",
  ramadan: "#e9dcc0",
  tabaski: "#e9dcc0",
  "black-friday": "#9ca3af",
};

function delay(n: number) {
  // negative delay: every piece starts mid-animation, none waits at full brightness
  return { animationDelay: `-${((n * 7) % 11) * 0.23}s` };
}

/* ---------- ornaments, drawn hanging from (x, y) ---------- */

function Bulb({ x, y, fill, n }: { x: number; y: number; fill: string; n: number }) {
  return (
    <g className="festive-anim festive-twinkle" style={delay(n)}>
      <circle cx={x} cy={y + 9} r="9" fill={fill} className="festive-anim festive-glow" opacity="0.2" style={delay(n)} />
      <rect x={x - 2} y={y} width="4" height="3.4" rx="0.8" fill="#1f4d2e" />
      <ellipse cx={x} cy={y + 9} rx="3.8" ry="5.6" fill={fill} />
      <ellipse cx={x - 1.2} cy={y + 7} rx="1" ry="1.8" fill="#ffffff" opacity="0.55" />
    </g>
  );
}

/** Five-point star (the Burkina flag star). */
function fivePoint(x: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? r : r * 0.42;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

/** Eight-point star, as in Islamic geometric decoration. */
function eightPoint(x: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const rr = k % 2 === 0 ? r : r * 0.62;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

/** Faceted crystal drop, like a chandelier pendant (Nouvel An). */
function Crystal({ x, y, fill, n }: { x: number; y: number; fill: string; n: number }) {
  const top = y + 4;
  return (
    <g className="festive-anim festive-swing" style={delay(n)}>
      <line x1={x} y1={y} x2={x} y2={top} stroke="#e0e7ff" strokeWidth="0.6" />
      <circle cx={x} cy={top + 8} r="8" fill={fill} className="festive-anim festive-glow" opacity="0.2" style={delay(n)} />
      <path d={`M${x} ${top} L${x + 3.6} ${top + 7} L${x} ${top + 15} L${x - 3.6} ${top + 7} Z`} fill={fill} />
      <path d={`M${x} ${top} L${x + 3.6} ${top + 7} L${x} ${top + 8.5} Z`} fill="#ffffff" opacity="0.55" />
      <path d={`M${x - 3.6} ${top + 7} L${x} ${top + 8.5} L${x} ${top + 15} Z`} fill="#1e1b4b" opacity="0.18" />
    </g>
  );
}

/** Small hanging eight-point star (Ramadan). */
function HangingStar({ x, y, n }: { x: number; y: number; n: number }) {
  const cy = y + 11;
  return (
    <g className="festive-anim festive-swing" style={delay(n)}>
      <line x1={x} y1={y} x2={x} y2={cy - 5} stroke="#e9dcc0" strokeWidth="0.6" />
      <circle cx={x} cy={cy} r="7" fill="#fdf6e3" className="festive-anim festive-glow" opacity="0.2" style={delay(n)} />
      <path d={eightPoint(x, cy, 5.2)} fill="#fdf6e3" />
    </g>
  );
}

function Heart({ x, y, fill, n }: { x: number; y: number; fill: string; n: number }) {
  const cy = y + 6;
  return (
    <g className="festive-anim festive-swing" style={delay(n)}>
      <line x1={x} y1={y} x2={x} y2={cy} stroke="#fbcfe8" strokeWidth="0.7" />
      <path
        d={`M${x} ${cy + 11} C${x - 9} ${cy + 5} ${x - 7} ${cy - 2} ${x - 3.5} ${cy} C${x - 2} ${cy + 0.8} ${x} ${cy + 2.5} ${x} ${cy + 2.5} C${x} ${cy + 2.5} ${x + 2} ${cy + 0.8} ${x + 3.5} ${cy} C${x + 7} ${cy - 2} ${x + 9} ${cy + 5} ${x} ${cy + 11} Z`}
        fill={fill}
      />
    </g>
  );
}

function Pennant({ x, y, fill, star, n }: { x: number; y: number; fill: string; star: boolean; n: number }) {
  return (
    <g className="festive-anim festive-flutter" style={delay(n)}>
      <path d={`M${x - 8} ${y - 1} L${x + 8} ${y + 1} L${x} ${y + 17} Z`} fill={fill} />
      {star && <path d={fivePoint(x, y + 5.5, 2.8)} fill="#f2c94c" />}
    </g>
  );
}

function Crescent({ x, y, n }: { x: number; y: number; n: number }) {
  const cy = y + 11;
  return (
    <g className="festive-anim festive-swing" style={delay(n)}>
      <line x1={x} y1={y} x2={x} y2={cy - 6} stroke="#e9dcc0" strokeWidth="0.6" />
      <path
        d={`M${x + 2} ${cy - 6.5} A6.5 6.5 0 1 0 ${x + 2} ${cy + 6.5} A5 5 0 1 1 ${x + 2} ${cy - 6.5} Z`}
        fill="#fdf6e3"
      />
    </g>
  );
}

function Lantern({ x, y, glass, n }: { x: number; y: number; glass: string; n: number }) {
  return (
    <g className="festive-anim festive-swing" style={delay(n)}>
      <line x1={x} y1={y} x2={x} y2={y + 3} stroke="#e9dcc0" strokeWidth="0.8" />
      <circle cx={x} cy={y + 12} r="10" fill="#fff4dc" className="festive-anim festive-glow" opacity="0.2" style={delay(n)} />
      <path d={`M${x - 3} ${y + 3} L${x + 3} ${y + 3} L${x + 4.5} ${y + 6} L${x - 4.5} ${y + 6} Z`} fill="#1f4d3a" />
      <rect x={x - 4.5} y={y + 6} width="9" height="11" rx="3.5" fill={glass} />
      <line x1={x} y1={y + 6} x2={x} y2={y + 17} stroke="#1f4d3a" strokeWidth="0.7" opacity="0.6" />
      <path d={`M${x - 4.5} ${y + 17} L${x + 4.5} ${y + 17} L${x + 2.5} ${y + 19.5} L${x - 2.5} ${y + 19.5} Z`} fill="#1f4d3a" />
      <line x1={x} y1={y + 19.5} x2={x} y2={y + 23} stroke="#c1121f" strokeWidth="1" />
    </g>
  );
}

function Tag({ x, y, red, n }: { x: number; y: number; red: boolean; n: number }) {
  const fill = red ? "#e63946" : "#ffffff";
  return (
    <g className="festive-anim festive-swing" style={delay(n)}>
      <line x1={x} y1={y} x2={x} y2={y + 4} stroke="#9ca3af" strokeWidth="0.6" />
      <path d={`M${x} ${y + 4} L${x + 6} ${y + 9} L${x + 6} ${y + 22} L${x - 6} ${y + 22} L${x - 6} ${y + 9} Z`} fill={fill} />
      <circle cx={x} cy={y + 9} r="1.3" fill="#111111" />
      <line x1={x - 3} y1={y + 15} x2={x + 3} y2={y + 15} stroke={red ? "#ffffff" : "#111111"} strokeWidth="0.8" opacity="0.5" />
      <line x1={x - 3} y1={y + 18} x2={x + 1.5} y2={y + 18} stroke={red ? "#ffffff" : "#111111"} strokeWidth="0.8" opacity="0.5" />
    </g>
  );
}

function HollySprig() {
  return (
    <g transform="translate(0 4)">
      <path d="M0 0 C-7 -1 -11 3 -12 7 C-8 5 -4 5 0 0 Z" fill="#1f6b3a" />
      <path d="M0 0 C7 -1 11 3 12 7 C8 5 4 5 0 0 Z" fill="#2f9e57" />
      <circle cx="-1.8" cy="2.2" r="2.1" fill="#c1121f" />
      <circle cx="1.8" cy="2.6" r="2.1" fill="#e11d48" />
    </g>
  );
}

function Segment({ decor, s }: { decor: Decor; s: number }) {
  let items: React.ReactNode = null;

  switch (decor) {
    case "noel":
      items = THREE.map((p, i) => (
        <Bulb key={i} {...p} n={s * 3 + i} fill={["#c1121f", "#fff4dc", "#2f9e57"][(s * 3 + i) % 3]} />
      ));
      break;
    case "nouvel-an":
      items = THREE.map((p, i) => (
        <Crystal key={i} {...p} n={s * 3 + i} fill={["#ffffff", "#c7d2fe", "#e0e7ff"][(s * 3 + i) % 3]} />
      ));
      break;
    case "saint-valentin":
      items = THREE.map((p, i) => (
        <Heart key={i} {...p} n={s * 3 + i} fill={["#e11d48", "#fda4af", "#ffffff"][(s * 3 + i) % 3]} />
      ));
      break;
    case "independance":
      items = FIVE.map((p, i) => {
        const red = (s * 5 + i) % 2 === 0;
        return <Pennant key={i} {...p} n={s * 5 + i} fill={red ? "#ef2b2d" : "#009e49"} star={!red && i % 4 === 1} />;
      });
      break;
    case "ramadan":
      items = THREE.map((p, i) =>
        (s * 3 + i) % 2 === 0 ? (
          <Crescent key={i} {...p} n={s * 3 + i} />
        ) : (
          <HangingStar key={i} {...p} n={s * 3 + i} />
        )
      );
      break;
    case "tabaski":
      items = THREE.map((p, i) => (
        <Lantern key={i} {...p} n={s * 3 + i} glass={(s * 3 + i) % 3 === 1 ? "#d9f2e3" : "#fff4dc"} />
      ));
      break;
    case "black-friday":
      items = THREE.map((p, i) => <Tag key={i} {...p} n={s * 3 + i} red={(s * 3 + i) % 3 === 1} />);
      break;
  }

  return (
    <svg width={W} height="44" viewBox={`0 0 ${W} 44`} className="block shrink-0 overflow-visible">
      <path d={`M0 4 Q56 22 ${W} 4`} fill="none" stroke={WIRE[decor]} strokeWidth="1.4" opacity="0.85" />
      {decor === "noel" && <HollySprig />}
      {items}
    </svg>
  );
}

export default function FestiveGarland() {
  const decor = useDecor();
  if (!decor) return null;

  return (
    <div
      aria-hidden="true"
      className="festive-garland pointer-events-none absolute inset-x-0 top-full -mt-1 h-[46px] overflow-hidden"
    >
      <div className="flex w-max">
        {Array.from({ length: SEGMENTS }, (_, s) => (
          <Segment key={s} decor={decor} s={s} />
        ))}
      </div>
    </div>
  );
}

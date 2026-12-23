"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Decor } from "@/lib/themes";
import { seeded, wishYear } from "./use-decor";

// Full festive hero for the Noël and Nouvel An themes: a lit scene with depth
// (soft out-of-focus lights, hanging glass ornaments drawn with real shading,
// a blurred foreground), elegant type, and slow motion. It replaces the normal
// hero while the theme is on. Everything decorative is aria-hidden and never
// catches clicks; the text and buttons stay on top.

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* --------------------------- ornament drawing --------------------------- */

type Finish = { base: string; light: string; dark: string };
type Pattern = "snowflake" | "stars" | "dots" | "bands" | "plain" | "flag";

const FINISH: Record<string, Finish> = {
  red: { base: "#b3121c", light: "#ff6a5c", dark: "#3d0306" },
  pearl: { base: "#ece4d4", light: "#ffffff", dark: "#7d725f" },
  pine: { base: "#1d5a36", light: "#6fbf8e", dark: "#04170c" },
  frost: { base: "#c7ccd6", light: "#ffffff", dark: "#434a5c" },
  midnight: { base: "#2b2766", light: "#8b86e0", dark: "#07061a" },
  wine: { base: "#8f1233", light: "#f0657f", dark: "#2a0310" },
};

function snowflakePath(cx: number, cy: number, R: number) {
  let d = "";
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 - Math.PI / 2;
    const ex = cx + Math.cos(a) * R;
    const ey = cy + Math.sin(a) * R;
    d += `M${cx} ${cy} L${ex.toFixed(2)} ${ey.toFixed(2)} `;
    for (const [t, len] of [
      [0.42, 0.28],
      [0.7, 0.2],
    ]) {
      const bx = cx + Math.cos(a) * R * t;
      const by = cy + Math.sin(a) * R * t;
      for (const side of [-1, 1]) {
        const b = a + side * (Math.PI / 4);
        d += `M${bx.toFixed(2)} ${by.toFixed(2)} L${(bx + Math.cos(b) * R * len).toFixed(2)} ${(by + Math.sin(b) * R * len).toFixed(2)} `;
      }
    }
  }
  return d;
}

function starPoints(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? r : r * 0.44;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return pts.join(" ");
}

function Ornament({
  id,
  r,
  string,
  finish,
  pattern,
  ink,
  ribbon,
}: {
  id: string;
  r: number; // ball radius in px (desktop)
  string: number; // length of the hanging string
  finish: Finish;
  pattern: Pattern;
  ink: string; // colour of the painted pattern
  ribbon?: string; // satin ribbon colour instead of a thin string
}) {
  const w = r * 2 + 24;
  const cx = w / 2;
  const capH = r * 0.24;
  const cy = string + capH + r - r * 0.04;
  const h = cy + r + 12;
  const rnd = seeded(r * 31 + string);
  // pattern marks shrink toward the edge of the ball, as on a real sphere
  // spread evenly with the golden angle, plus a little jitter, so marks never clump
  const n = pattern === "dots" ? 26 : 14;
  const scatter = Array.from({ length: n }, (_, i) => {
    const ang = i * 2.39996 + rnd() * 0.4;
    const dist = Math.sqrt((i + 0.5) / n) * r * 0.92;
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist;
    const scale = Math.sqrt(Math.max(0.05, 1 - (dist / r) ** 2));
    return { x, y, scale };
  });

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" className="block overflow-visible">
      <defs>
        <radialGradient id={`${id}-ball`} cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor={finish.light} />
          <stop offset="38%" stopColor={finish.base} />
          <stop offset="100%" stopColor={finish.dark} />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="38%" cy="32%" r="72%">
          <stop offset="45%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id={`${id}-spec`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-rim`} cx="72%" cy="80%" r="35%">
          <stop offset="0%" stopColor="#ffe9c8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffe9c8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#6f747d" />
          <stop offset="22%" stopColor="#f5f6f8" />
          <stop offset="45%" stopColor="#a9aeb7" />
          <stop offset="62%" stopColor="#eef0f3" />
          <stop offset="100%" stopColor="#5d626b" />
        </linearGradient>
        {ribbon && (
          <linearGradient id={`${id}-ribbon`} x1="0" x2="1">
            <stop offset="0%" stopColor={ribbon} stopOpacity="0.75" />
            <stop offset="45%" stopColor={ribbon} />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="70%" stopColor={ribbon} />
            <stop offset="100%" stopColor={ribbon} stopOpacity="0.7" />
          </linearGradient>
        )}
        <clipPath id={`${id}-clip`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* string or satin ribbon */}
      {ribbon ? (
        <path
          d={`M${cx - 5} 0 L${cx + 5} 0 L${cx + 2} ${string + 2} L${cx - 2} ${string + 2} Z`}
          fill={`url(#${id}-ribbon)`}
        />
      ) : (
        <line x1={cx} y1="0" x2={cx} y2={string + 1} stroke="#f3ead8" strokeOpacity="0.55" strokeWidth="1" />
      )}

      {/* loop and metal cap */}
      <ellipse cx={cx} cy={string + 1} rx={r * 0.07} ry={r * 0.09} fill="none" stroke="#c9ced6" strokeWidth={Math.max(1.2, r * 0.025)} />
      <rect x={cx - r * 0.21} y={string + r * 0.08} width={r * 0.42} height={capH} rx={r * 0.03} fill={`url(#${id}-metal)`} />
      {[-0.12, -0.04, 0.04, 0.12].map((t) => (
        <line key={t} x1={cx + r * t} y1={string + r * 0.1} x2={cx + r * t} y2={string + r * 0.08 + capH - 2} stroke="#3f444c" strokeOpacity="0.25" strokeWidth="0.8" />
      ))}

      {/* glass ball */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-ball)`} />

      {/* painted pattern, wrapped by the shading laid over it */}
      <g clipPath={`url(#${id}-clip)`}>
        {pattern === "snowflake" && (
          <>
            <path d={snowflakePath(cx + r * 0.05, cy, r * 0.62)} stroke={ink} strokeWidth={r * 0.055} strokeLinecap="round" fill="none" />
            <circle cx={cx + r * 0.05} cy={cy} r={r * 0.09} fill={ink} />
            {scatter.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={r * 0.035 * p.scale} fill={ink} opacity={Math.hypot(p.x - cx, p.y - cy) > r * 0.68 ? 0.9 : 0} />
            ))}
          </>
        )}
        {pattern === "stars" &&
          scatter.map((p, i) => (
            <polygon key={i} points={starPoints(p.x, p.y, r * 0.12 * p.scale)} fill={ink} opacity="0.85" />
          ))}
        {pattern === "dots" &&
          scatter.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r * 0.045 * p.scale} fill={ink} opacity="0.8" />)}
        {pattern === "bands" && (
          <>
            <ellipse cx={cx} cy={cy - r * 0.18} rx={r * 1.02} ry={r * 0.2} fill="none" stroke={ink} strokeWidth={r * 0.06} />
            <ellipse cx={cx} cy={cy + r * 0.22} rx={r * 1.02} ry={r * 0.24} fill="none" stroke={ink} strokeWidth={r * 0.03} opacity="0.8" />
          </>
        )}
        {pattern === "flag" && (
          // Burkina Faso flag painted on the glass: red over green, yellow star
          <>
            <rect x={cx - r} y={cy - r} width={r * 2} height={r} fill="#ef2b2d" opacity="0.9" />
            <rect x={cx - r} y={cy} width={r * 2} height={r} fill="#009e49" opacity="0.9" />
            <polygon points={starPoints(cx, cy, r * 0.34)} fill="#fcd116" />
          </>
        )}
        <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-shade)`} />
        <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-rim)`} />
      </g>

      {/* window reflection and sharp highlight */}
      <ellipse
        cx={cx - r * 0.36}
        cy={cy - r * 0.4}
        rx={r * 0.3}
        ry={r * 0.17}
        transform={`rotate(-32 ${cx - r * 0.36} ${cy - r * 0.4})`}
        fill={`url(#${id}-spec)`}
      />
      <circle cx={cx - r * 0.42} cy={cy - r * 0.46} r={r * 0.045} fill="#fff" opacity="0.9" />
    </svg>
  );
}

/* Anything hanging from the top of the scene, swinging gently.
   w and h are its desktop size; it scales down on phones (--s). */
function HangingObject({
  left,
  w,
  h,
  depth,
  blur = 0,
  swing,
  delay,
  children,
}: {
  left: string;
  w: number;
  h: number;
  depth: number;
  blur?: number;
  swing: number;
  delay: number;
  children: ReactNode;
}) {
  return (
    <div className="festive-layer absolute top-0" style={{ left, "--depth": depth } as Vars}>
      <div
        className="festive-anim festive-hang"
        style={{
          width: `calc(var(--s) * ${w}px)`,
          height: `calc(var(--s) * ${h}px)`,
          marginLeft: `calc(var(--s) * ${-w / 2}px)`,
          animationDuration: `${swing}s`,
          animationDelay: `-${delay}s`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* A hanging glass ball. */
function Hanging({
  left,
  r,
  string,
  depth,
  blur = 0,
  swing,
  delay,
  ...rest
}: {
  left: string;
  r: number;
  string: number;
  depth: number;
  blur?: number;
  swing: number;
  delay: number;
} & Omit<Parameters<typeof Ornament>[0], "r" | "string">) {
  return (
    <HangingObject left={left} w={r * 2 + 24} h={string + r * 0.24 + r * 2 + 12} depth={depth} blur={blur} swing={swing} delay={delay}>
      <Ornament r={r} string={string} {...rest} />
    </HangingObject>
  );
}

/* ------------------------- out-of-focus lights ------------------------- */

function Bokeh({ seed, colors, count }: { seed: number; colors: string[]; count: number }) {
  const rnd = seeded(seed);
  const lights = Array.from({ length: count }, (_, i) => {
    const big = i % 4 === 0;
    return {
      // most lights sit behind the ornaments, few behind the text
      left: rnd() < 0.75 ? 45 + rnd() * 57 : rnd() * 45,
      top: rnd() * 100,
      size: big ? 140 + rnd() * 120 : 24 + rnd() * 70,
      color: colors[i % colors.length],
      alpha: big ? 0.18 + rnd() * 0.12 : 0.35 + rnd() * 0.35,
      ring: !big && rnd() > 0.85,
      drift: 14 + rnd() * 16,
      delay: rnd() * 20,
      depth: big ? 6 : 14,
    };
  });
  return (
    <>
      {lights.map((l, i) => (
        <div key={i} className="festive-layer absolute" style={{ left: `${l.left}%`, top: `${l.top}%`, "--depth": l.depth } as Vars}>
          <span
            className="festive-anim festive-bokeh block rounded-full"
            style={{
              width: l.size,
              height: l.size,
              marginLeft: -l.size / 2,
              marginTop: -l.size / 2,
              background: l.ring
                ? `radial-gradient(circle, rgb(${l.color} / ${l.alpha * 0.5}) 0 58%, rgb(${l.color} / ${l.alpha * 0.8}) 66%, transparent 72%)`
                : `radial-gradient(circle, rgb(${l.color} / ${l.alpha}) 0%, rgb(${l.color} / ${l.alpha * 0.45}) 45%, transparent 70%)`,
              animationDuration: `${l.drift}s`,
              animationDelay: `-${l.delay}s`,
            }}
          />
        </div>
      ))}
    </>
  );
}

/* ------------------------- Noël: pine branches ------------------------- */

function PineBranch({ seed, flip, style }: { seed: number; flip?: boolean; style: CSSProperties }) {
  const rnd = seeded(seed);
  const dark: string[] = [];
  const light: string[] = [];
  const stems: string[] = [];
  // a main twig and a few side twigs, each covered in needles of uneven length
  const twig = (x0: number, y0: number, x1: number, y1: number, bend: number, density: number) => {
    const cx = (x0 + x1) / 2 + bend;
    const cy = (y0 + y1) / 2 + Math.abs(bend) * 0.6;
    stems.push(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`);
    for (let t = 0; t <= 1; t += density) {
      const x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
      const dir = Math.atan2(y1 - y0, x1 - x0);
      for (const side of [-1, 1]) {
        const len = (26 + rnd() * 18) * (1 - t * 0.45);
        const a = dir + side * (0.75 + rnd() * 0.5);
        const seg = `M${x.toFixed(1)} ${y.toFixed(1)} q${(Math.cos(a) * len * 0.5 + (rnd() - 0.5) * 4).toFixed(1)} ${(Math.sin(a) * len * 0.5).toFixed(1)} ${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len + 6).toFixed(1)}`;
        (rnd() > 0.35 ? dark : light).push(seg);
      }
    }
  };
  twig(0, 20, 440, 150, 60, 0.02);
  twig(140, 62, 230, 190, -30, 0.05);
  twig(290, 104, 400, 230, -20, 0.06);
  twig(80, 40, 120, -20, 20, 0.08);
  return (
    <svg viewBox="0 -30 470 280" className="absolute" style={{ ...style, transform: flip ? "scaleX(-1)" : undefined }}>
      <path d={stems.join(" ")} stroke="#2a1c10" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d={dark.join(" ")} stroke="#123f25" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d={light.join(" ")} stroke="#2e7048" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ------------------------- Nouvel An: streamers ------------------------- */

function Streamer({ color }: { color: string }) {
  // a curled paper ribbon seen from the side
  let d = "M0 0";
  for (let k = 0; k < 6; k++) d += " c 14 4 14 16 0 18 c -14 2 -14 14 0 18";
  return (
    <svg viewBox="-16 -4 32 230" width="16" height="115" className="block overflow-visible">
      <path d={d} stroke={color} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d={d} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" fill="none" transform="translate(-1 0)" />
    </svg>
  );
}

function Streamers({ seed, colors }: { seed: number; colors: string[] }) {
  const rnd = seeded(seed);
  const items = Array.from({ length: 7 }, (_, i) => ({
    left: 48 + rnd() * 50,
    duration: 16 + rnd() * 10,
    delay: rnd() * 26,
    spin: (rnd() - 0.5) * 120,
    scale: 0.6 + rnd() * 0.6,
    color: colors[i % colors.length],
  }));
  return (
    <>
      {items.map((s, i) => (
        <div
          key={i}
          className="festive-anim festive-drop absolute -top-32"
          style={
            {
              left: `${s.left}%`,
              animationDuration: `${s.duration}s`,
              animationDelay: `-${s.delay}s`,
              "--spin": `${s.spin}deg`,
              scale: String(s.scale),
            } as Vars
          }
        >
          <Streamer color={s.color} />
        </div>
      ))}
    </>
  );
}

function Snowfall() {
  const rnd = seeded(7);
  return (
    <>
      {Array.from({ length: 22 }, (_, i) => {
        const size = 2 + rnd() * 3;
        return (
          <span
            key={i}
            className="festive-anim festive-fall absolute -top-3 rounded-full bg-white"
            style={
              {
                left: `${rnd() * 100}%`,
                width: size,
                height: size,
                opacity: 0.35 + rnd() * 0.4,
                animationDuration: `${14 + rnd() * 10}s`,
                animationDelay: `-${rnd() * 24}s`,
                "--drift": `${(rnd() - 0.5) * 60}px`,
                "--rest": `${20 + rnd() * 560}px`,
              } as Vars
            }
          />
        );
      })}
    </>
  );
}

/* ------------------------- more hanging objects ------------------------- */

/** Thin string from the top of the scene down to y. */
function Thread({ x, y, color = "#f3ead8" }: { x: number; y: number; color?: string }) {
  return <line x1={x} y1="0" x2={x} y2={y} stroke={color} strokeOpacity="0.55" strokeWidth="1" />;
}

const HEART = "M50 88C22 66 6 51 6 32 6 18 17 8 30 8c8.6 0 15.6 4.6 20 11.6C54.4 12.6 61.4 8 70 8c13 0 24 10 24 24 0 19-16 34-44 56z";

/** Glass heart with shading and highlights (Saint-Valentin). */
function GlassHeart({ id, size, string, finish }: { id: string; size: number; string: number; finish: Finish }) {
  const s = size / 100;
  return (
    <svg viewBox={`0 0 ${size + 20} ${string + size + 10}`} width="100%" height="100%" className="block overflow-visible">
      <defs>
        <radialGradient id={`${id}-g`} cx="34%" cy="30%" r="80%">
          <stop offset="0%" stopColor={finish.light} />
          <stop offset="40%" stopColor={finish.base} />
          <stop offset="100%" stopColor={finish.dark} />
        </radialGradient>
        <radialGradient id={`${id}-spec`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Thread x={size / 2 + 10} y={string + 8 * s} color="#fbe3ea" />
      <g transform={`translate(10 ${string}) scale(${s})`}>
        <path d={HEART} fill={`url(#${id}-g)`} />
        <path d={HEART} fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1.5" />
        <ellipse cx="30" cy="28" rx="12" ry="7" transform="rotate(-30 30 28)" fill={`url(#${id}-spec)`} />
        <circle cx="25" cy="25" r="2.2" fill="#fff" opacity="0.9" />
        <path d="M74 58 C70 66 63 72 56 77" stroke="#fff" strokeOpacity="0.25" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Faceted five-point star, lit from the top left (fête nationale). */
function FacetedStar({ size, string, color }: { size: number; string: number; color: { light: string; mid: string; dark: string } }) {
  const R = size / 2;
  const cx = R + 10;
  const cy = string + R + 4;
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? R : R * 0.42;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
  // each point is two facets; facets facing the light are lighter
  const facets = pts.map((p, k) => {
    const q = pts[(k + 1) % 10];
    const mx = (p[0] + q[0]) / 2 - cx;
    const my = (p[1] + q[1]) / 2 - cy;
    const lit = (-mx - my) / Math.hypot(mx, my);
    const fill = lit > 0.35 ? color.light : lit > -0.35 ? color.mid : color.dark;
    return <polygon key={k} points={`${cx},${cy} ${p[0].toFixed(2)},${p[1].toFixed(2)} ${q[0].toFixed(2)},${q[1].toFixed(2)}`} fill={fill} />;
  });
  return (
    <svg viewBox={`0 0 ${size + 20} ${string + size + 10}`} width="100%" height="100%" className="block overflow-visible">
      <Thread x={cx} y={cy - R} />
      {facets}
      <circle cx={cx - R * 0.25} cy={cy - R * 0.45} r={R * 0.05} fill="#fff" opacity="0.85" />
    </svg>
  );
}

/** Lantern with pierced metal and a warm light inside (Ramadan, Tabaski). */
function Lantern({ id, size, string, metal }: { id: string; size: number; string: number; metal: string }) {
  const w = size;
  const h = size * 1.9;
  const x0 = 10;
  const y0 = string;
  return (
    <svg viewBox={`0 0 ${w + 20} ${string + h + 10}`} width="100%" height="100%" className="block overflow-visible">
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="55%" r="60%">
          <stop offset="0%" stopColor="#fff7e2" />
          <stop offset="55%" stopColor="#ffe6b8" />
          <stop offset="100%" stopColor="#d9a56a" />
        </radialGradient>
        <radialGradient id={`${id}-spill`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9c4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffe9c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" x2="1">
          <stop offset="0%" stopColor={metal} />
          <stop offset="35%" stopColor="#8f9a92" />
          <stop offset="55%" stopColor={metal} />
          <stop offset="100%" stopColor="#0c1411" />
        </linearGradient>
        <clipPath id={`${id}-glass`}>
          <path d={`M${x0 + w * 0.14} ${y0 + h * 0.3} L${x0 + w * 0.86} ${y0 + h * 0.3} L${x0 + w * 0.94} ${y0 + h * 0.52} L${x0 + w * 0.8} ${y0 + h * 0.8} L${x0 + w * 0.2} ${y0 + h * 0.8} L${x0 + w * 0.06} ${y0 + h * 0.52} Z`} />
        </clipPath>
      </defs>
      <Thread x={x0 + w / 2} y={y0 + h * 0.02} />
      {/* soft light spilling around the lantern */}
      <g opacity="0.55">
        <ellipse cx={x0 + w / 2} cy={y0 + h * 0.55} rx={w * 1.2} ry={h * 0.62} fill={`url(#${id}-spill)`} className="festive-anim festive-flicker" />
      </g>
      {/* ring and dome */}
      <circle cx={x0 + w / 2} cy={y0 + h * 0.04} r={w * 0.06} fill="none" stroke={metal} strokeWidth="2" />
      <path d={`M${x0 + w * 0.5} ${y0 + h * 0.07} C${x0 + w * 0.82} ${y0 + h * 0.12} ${x0 + w * 0.9} ${y0 + h * 0.24} ${x0 + w * 0.86} ${y0 + h * 0.3} L${x0 + w * 0.14} ${y0 + h * 0.3} C${x0 + w * 0.1} ${y0 + h * 0.24} ${x0 + w * 0.18} ${y0 + h * 0.12} ${x0 + w * 0.5} ${y0 + h * 0.07} Z`} fill={`url(#${id}-metal)`} />
      {/* lit glass with a pierced pattern laid over it */}
      <g clipPath={`url(#${id}-glass)`}>
        <rect x={x0} y={y0 + h * 0.28} width={w} height={h * 0.55} fill={`url(#${id}-glow)`} className="festive-anim festive-flicker" />
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 5 }, (_, col) => {
            const cx = x0 + w * (0.1 + col * 0.2) + (row % 2 ? w * 0.1 : 0);
            const cy = y0 + h * (0.36 + row * 0.12);
            const r = w * 0.075;
            return (
              <path
                key={`${row}-${col}`}
                d={`M${cx} ${cy - r} L${cx + r * 0.38} ${cy - r * 0.38} L${cx + r} ${cy} L${cx + r * 0.38} ${cy + r * 0.38} L${cx} ${cy + r} L${cx - r * 0.38} ${cy + r * 0.38} L${cx - r} ${cy} L${cx - r * 0.38} ${cy - r * 0.38} Z`}
                fill="none"
                stroke={metal}
                strokeWidth={w * 0.03}
                opacity="0.85"
              />
            );
          })
        )}
        {[0.3, 0.5, 0.7].map((t) => (
          <line key={t} x1={x0 + w * t} y1={y0 + h * 0.3} x2={x0 + w * t} y2={y0 + h * 0.8} stroke={metal} strokeWidth={w * 0.035} />
        ))}
      </g>
      {/* base and finial */}
      <path d={`M${x0 + w * 0.2} ${y0 + h * 0.8} L${x0 + w * 0.8} ${y0 + h * 0.8} L${x0 + w * 0.66} ${y0 + h * 0.88} L${x0 + w * 0.34} ${y0 + h * 0.88} Z`} fill={`url(#${id}-metal)`} />
      <path d={`M${x0 + w * 0.5} ${y0 + h * 0.88} L${x0 + w * 0.56} ${y0 + h * 0.95} L${x0 + w * 0.5} ${y0 + h} L${x0 + w * 0.44} ${y0 + h * 0.95} Z`} fill={metal} />
    </svg>
  );
}

/** Large crescent moon with a soft halo (Ramadan). */
function Moon({ size }: { size: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div className="festive-anim festive-halo absolute -inset-[35%] rounded-full bg-[radial-gradient(circle,rgba(253,246,227,0.22),transparent_65%)]" />
      <svg viewBox="0 0 100 100" width={size} height={size} className="relative">
        <defs>
          <radialGradient id="moonlight" cx="35%" cy="60%" r="70%">
            <stop offset="0%" stopColor="#fffaf0" />
            <stop offset="70%" stopColor="#f6ecd2" />
            <stop offset="100%" stopColor="#e3d3ae" />
          </radialGradient>
          <mask id="crescent-cut">
            <rect width="100" height="100" fill="white" />
            <circle cx="64" cy="38" r="38" fill="black" />
          </mask>
        </defs>
        <circle cx="46" cy="52" r="40" fill="url(#moonlight)" mask="url(#crescent-cut)" />
        <circle cx="24" cy="62" r="2.4" fill="#d9c79f" opacity="0.5" mask="url(#crescent-cut)" />
        <circle cx="31" cy="78" r="1.6" fill="#d9c79f" opacity="0.45" mask="url(#crescent-cut)" />
      </svg>
    </div>
  );
}

/** Very faint eight-point star lattice, as in Islamic geometric art. */
function GeoLattice({ id, color }: { id: string; color: string }) {
  return (
    <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={id} width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M40 8 L49 31 L72 40 L49 49 L40 72 L31 49 L8 40 L31 31 Z" fill="none" stroke={color} strokeWidth="1" />
          <rect x="22" y="22" width="36" height="36" fill="none" stroke={color} strokeWidth="1" transform="rotate(45 40 40)" />
          <circle cx="0" cy="0" r="6" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="80" cy="80" r="6" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="80" cy="0" r="6" fill="none" stroke={color} strokeWidth="1" />
          <circle cx="0" cy="80" r="6" fill="none" stroke={color} strokeWidth="1" />
        </pattern>
        <radialGradient id={`${id}-fade`} cx="75%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="100%" height="100%" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} mask={`url(#${id}-mask)`} opacity="0.09" />
    </svg>
  );
}

/** Price tag on a string (Black Friday). */
function PriceTag({ id, w, string, dark }: { id: string; w: number; string: number; dark?: boolean }) {
  const h = w * 1.55;
  const x0 = 10;
  const y0 = string;
  return (
    <svg viewBox={`0 0 ${w + 20} ${string + h + 10}`} width="100%" height="100%" className="block overflow-visible">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={dark ? "#2a2a2a" : "#ff4d5a"} />
          <stop offset="55%" stopColor={dark ? "#111111" : "#d62839"} />
          <stop offset="100%" stopColor={dark ? "#050505" : "#8d1020"} />
        </linearGradient>
      </defs>
      <Thread x={x0 + w / 2} y={y0 + w * 0.22} color="#d1d5db" />
      <path
        d={`M${x0 + w / 2} ${y0} L${x0 + w} ${y0 + w * 0.42} L${x0 + w} ${y0 + h - 6} Q${x0 + w} ${y0 + h} ${x0 + w - 6} ${y0 + h} L${x0 + 6} ${y0 + h} Q${x0} ${y0 + h} ${x0} ${y0 + h - 6} L${x0} ${y0 + w * 0.42} Z`}
        fill={`url(#${id}-g)`}
      />
      <path d={`M${x0 + w / 2} ${y0} L${x0 + w} ${y0 + w * 0.42} L${x0 + w} ${y0 + h * 0.5}`} fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.2" />
      <circle cx={x0 + w / 2} cy={y0 + w * 0.3} r={w * 0.08} fill="#0a0a0a" stroke="#d1d5db" strokeOpacity="0.6" strokeWidth="1.2" />
      <rect x={x0 + w * 0.22} y={y0 + h * 0.55} width={w * 0.56} height="2.5" rx="1" fill="#fff" opacity="0.55" />
      <rect x={x0 + w * 0.22} y={y0 + h * 0.66} width={w * 0.36} height="2.5" rx="1" fill="#fff" opacity="0.35" />
    </svg>
  );
}

/** Rose petals drifting down (Saint-Valentin). */
function Petals({ seed }: { seed: number }) {
  const rnd = seeded(seed);
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const size = 12 + rnd() * 12;
        return (
          <div
            key={i}
            className="festive-anim festive-drop absolute -top-10"
            style={
              {
                left: `${40 + rnd() * 58}%`,
                animationDuration: `${15 + rnd() * 10}s`,
                animationDelay: `-${rnd() * 25}s`,
                "--spin": `${(rnd() - 0.5) * 300}deg`,
              } as Vars
            }
          >
            <svg viewBox="0 0 20 24" width={size} height={size * 1.2} className="block">
              <defs>
                <radialGradient id={`petal-${i}`} cx="40%" cy="35%" r="75%">
                  <stop offset="0%" stopColor={i % 3 === 0 ? "#ffd1dc" : "#f43f5e"} />
                  <stop offset="100%" stopColor={i % 3 === 0 ? "#e8879c" : "#881337"} />
                </radialGradient>
              </defs>
              <path d="M10 1 C17 5 19 14 13 22 C11 23.5 9 23.5 7 22 C1 14 3 5 10 1 Z" fill={`url(#petal-${i})`} opacity="0.85" />
            </svg>
          </div>
        );
      })}
    </>
  );
}

/** Ribbons of fabric in the flag colours, drifting down (fête nationale). */
function FlagConfetti({ seed }: { seed: number }) {
  const rnd = seeded(seed);
  const colors = ["#ef2b2d", "#009e49", "#ef2b2d", "#009e49", "#f6efe2"];
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <div
          key={i}
          className="festive-anim festive-drop absolute -top-10"
          style={
            {
              left: `${42 + rnd() * 56}%`,
              animationDuration: `${14 + rnd() * 10}s`,
              animationDelay: `-${rnd() * 24}s`,
              "--spin": `${(rnd() - 0.5) * 420}deg`,
            } as Vars
          }
        >
          <span
            className="block rounded-[1px]"
            style={{ width: 5 + rnd() * 3, height: 14 + rnd() * 8, background: colors[i % colors.length], opacity: 0.9 }}
          />
        </div>
      ))}
    </>
  );
}

/* ------------------------------ the hero ------------------------------ */

function useParallax() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--mx", mx.toFixed(3));
        el.style.setProperty("--my", my.toFixed(3));
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}

function Actions() {
  return (
    <div className="mt-9 flex flex-wrap gap-3">
      <Link
        href="/produits"
        className="rounded-full bg-[#f6efe2] px-8 py-3.5 text-sm font-bold text-[#10251a] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] transition-all hover:-translate-y-0.5 hover:bg-white"
      >
        Découvrir nos épices
      </Link>
      <Link
        href="/a-propos"
        className="rounded-full border border-white/30 px-8 py-3.5 text-sm font-medium text-white/90 backdrop-blur-sm transition-all hover:border-white/70 hover:bg-white/10"
      >
        Notre histoire
      </Link>
    </div>
  );
}

function NoelHero() {
  const ref = useParallax();
  return (
    <section
      ref={ref}
      className="festive-hero relative isolate flex min-h-[700px] items-end overflow-hidden md:min-h-[640px] md:items-center"
      style={{ background: "radial-gradient(ellipse 90% 80% at 78% 25%, #1f4f33 0%, #0d2a19 45%, #06140c 100%)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Bokeh seed={12} count={22} colors={["255 232 196", "255 232 196", "225 45 60", "255 214 170", "120 200 150"]} />
        <div className="festive-layer absolute inset-0" style={{ "--depth": 10 } as Vars}>
          <PineBranch seed={3} flip style={{ right: "-6%", top: "-60px", width: "min(600px, 80vw)", filter: "blur(1.6px)", opacity: 0.95 }} />
          <PineBranch seed={9} style={{ left: "40%", top: "-90px", width: "min(380px, 45vw)", filter: "blur(4px)", opacity: 0.5 }} />
        </div>
        {/* ornaments: far, middle and near */}
        <Hanging id="n-far" left="57%" r={30} string={150} depth={8} blur={2.5} swing={7} delay={1} finish={FINISH.pine} pattern="dots" ink="#f3ead8" />
        <Hanging id="n-cream" left="66%" r={58} string={60} depth={18} swing={6.2} delay={2.4} finish={FINISH.pearl} pattern="stars" ink="#b3121c" />
        <Hanging id="n-red" left="81%" r={104} string={130} depth={26} swing={7.5} delay={0} finish={FINISH.red} pattern="snowflake" ink="#fbf6ec" ribbon="#9b0d16" />
        <Hanging id="n-green" left="94%" r={46} string={250} depth={20} swing={5.6} delay={3.1} finish={FINISH.pine} pattern="bands" ink="#e9dcc0" />
        <Snowfall />
        {/* blurred ornament close to the camera */}
        <div className="festive-layer absolute -bottom-24 left-[44%] hidden md:block" style={{ "--depth": 40 } as Vars}>
          <div style={{ width: 230, height: 230, filter: "blur(12px)", opacity: 0.45 }}>
            <Ornament id="n-near" r={100} string={0} finish={FINISH.red} pattern="plain" ink="#fff" />
          </div>
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_70%,rgba(3,10,6,0.65),transparent_60%)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-10 md:px-8 md:py-28">
        <div className="max-w-xl animate-fade-up">
          <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.45em] text-[#e9dcc0]/80">
            NURIBA · Édition des fêtes
          </p>
          <p className="font-elegant text-2xl font-medium uppercase tracking-[0.5em] text-white/90 md:text-3xl">Joyeux</p>
          <h1 className="font-script mt-3 text-[5.5rem] leading-[0.9] text-[#f6efe2] drop-shadow-[0_6px_30px_rgba(0,0,0,0.45)] md:text-[8.5rem]">
            Noël
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/75">
            Des épices naturelles pour vos plats de fête, sélectionnées avec soin et livrées à Ouagadougou.
          </p>
          <Actions />
        </div>
      </div>
    </section>
  );
}

function NouvelAnHero() {
  const ref = useParallax();
  const year = String(wishYear());
  return (
    <section
      ref={ref}
      className="festive-hero relative isolate flex min-h-[700px] items-end overflow-hidden md:min-h-[640px] md:items-center"
      style={{ background: "radial-gradient(ellipse 90% 80% at 75% 20%, #2a2569 0%, #141235 48%, #07061a 100%)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Bokeh seed={2027} count={24} colors={["255 255 255", "199 210 254", "253 186 196", "255 236 214", "255 255 255"]} />
        <Hanging id="y-far" left="60%" r={34} string={200} depth={8} blur={2.5} swing={7} delay={1.4} finish={FINISH.frost} pattern="snowflake" ink="#ffffff" />
        <Hanging id="y-pearl" left="72%" r={86} string={70} depth={22} swing={6.6} delay={0.4} finish={FINISH.pearl} pattern="stars" ink="#a7afc2" />
        <Hanging id="y-wine" left="87%" r={74} string={190} depth={26} swing={7.8} delay={2.2} finish={FINISH.wine} pattern="snowflake" ink="#fbe7ea" />
        <Hanging id="y-frost" left="80%" r={42} string={330} depth={16} swing={5.4} delay={3} finish={FINISH.frost} pattern="dots" ink="#ffffff" />
        <Streamers seed={31} colors={["#f6efe2", "#fecdd3", "#e0e7ff"]} />
        <div className="festive-layer absolute -bottom-24 left-[46%] hidden md:block" style={{ "--depth": 40 } as Vars}>
          <div style={{ width: 220, height: 220, filter: "blur(12px)", opacity: 0.45 }}>
            <Ornament id="y-near" r={96} string={0} finish={FINISH.wine} pattern="plain" ink="#fff" />
          </div>
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_70%,rgba(4,3,14,0.7),transparent_60%)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-10 md:px-8 md:py-28">
        <div className="max-w-xl animate-fade-up">
          <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.45em] text-[#e0e7ff]/80">
            NURIBA vous souhaite une
          </p>
          <p className="font-elegant text-2xl font-medium uppercase tracking-[0.5em] text-white/90 md:text-3xl">Bonne</p>
          <h1 className="font-script mt-3 text-[5rem] leading-[0.9] text-[#f6efe2] md:text-[7.5rem]">Année</h1>
          <p
            className="font-elegant -mt-1 text-[4.5rem] font-semibold leading-none tracking-[0.06em] [font-variant-numeric:lining-nums] md:text-[6.5rem]"
            suppressHydrationWarning
            aria-label={year}
          >
            <span className="bg-gradient-to-b from-white to-[#e9dcc0] bg-clip-text text-transparent">{year.slice(0, 2)}</span>
            <span className="text-transparent [-webkit-text-stroke:1.5px_rgba(246,239,226,0.85)]">{year.slice(2)}</span>
          </p>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/75">
            Une nouvelle année pleine de saveurs. Merci d&apos;avoir cuisiné avec nous.
          </p>
          <Actions />
        </div>
      </div>
    </section>
  );
}

type HeroText = { kicker: string; caps: string; script: string; scriptSize?: string; subtitle: string; kickerColor: string };

function HeroShell({ background, text, children }: { background: string; text: HeroText; children: ReactNode }) {
  const ref = useParallax();
  return (
    <section
      ref={ref}
      className="festive-hero relative isolate flex min-h-[700px] items-end overflow-hidden md:min-h-[640px] md:items-center"
      style={{ background }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {children}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_70%,rgba(0,0,0,0.6),transparent_60%)]" />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-10 md:px-8 md:py-28">
        <div className="max-w-xl animate-fade-up">
          <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.45em]" style={{ color: text.kickerColor }}>
            {text.kicker}
          </p>
          <p className="font-elegant text-2xl font-medium uppercase tracking-[0.5em] text-white/90 md:text-3xl">{text.caps}</p>
          <h1 className={`font-script mt-3 leading-[0.95] text-[#f6efe2] drop-shadow-[0_6px_30px_rgba(0,0,0,0.45)] ${text.scriptSize ?? "text-[5rem] md:text-[7.5rem]"}`}>
            {text.script}
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/75">{text.subtitle}</p>
          <Actions />
        </div>
      </div>
    </section>
  );
}

function IndependanceHero() {
  return (
    <HeroShell
      background="radial-gradient(ellipse 90% 80% at 78% 25%, #11603a 0%, #07331d 45%, #021309 100%)"
      text={{
        kicker: "Burkina Faso · 11 décembre",
        caps: "Bonne fête",
        script: "nationale",
        subtitle: "Des épices pour célébrer le Faso en famille, autour d'un bon plat.",
        kickerColor: "rgba(246,239,226,0.8)",
      }}
    >
      <Bokeh seed={1960} count={20} colors={["255 236 214", "239 43 45", "0 158 73", "255 255 255", "239 43 45"]} />
      <HangingObject left="62%" w={66} h={190} depth={10} blur={2} swing={6.4} delay={1.2}>
        <FacetedStar size={46} string={140} color={{ light: "#ffe27a", mid: "#f2c94c", dark: "#a8841f" }} />
      </HangingObject>
      <Hanging id="i-flag" left="74%" r={84} string={80} depth={22} swing={7} delay={0.3} finish={FINISH.red} pattern="flag" ink="#fff" />
      <HangingObject left="86%" w={130} h={340} depth={26} swing={7.6} delay={2.1}>
        <FacetedStar size={110} string={220} color={{ light: "#ffe27a", mid: "#f2c94c", dark: "#a8841f" }} />
      </HangingObject>
      <Hanging id="i-green" left="95%" r={50} string={150} depth={18} swing={5.8} delay={3} finish={FINISH.pine} pattern="bands" ink="#f6efe2" />
      <FlagConfetti seed={811} />
    </HeroShell>
  );
}

function SaintValentinHero() {
  return (
    <HeroShell
      background="radial-gradient(ellipse 90% 80% at 78% 25%, #6f1238 0%, #2f0716 48%, #12030a 100%)"
      text={{
        kicker: "14 février",
        caps: "Bonne",
        script: "Saint-Valentin",
        scriptSize: "text-[3.6rem] md:text-[6rem]",
        subtitle: "Un dîner à deux mérite des saveurs d'exception.",
        kickerColor: "rgba(253,205,218,0.85)",
      }}
    >
      <Bokeh seed={214} count={20} colors={["255 214 224", "244 63 94", "255 236 214", "253 164 175"]} />
      <HangingObject left="62%" w={66} h={210} depth={10} blur={2} swing={6} delay={1}>
        <GlassHeart id="h-far" size={46} string={150} finish={FINISH.pearl} />
      </HangingObject>
      <HangingObject left="75%" w={190} h={270} depth={22} swing={6.8} delay={0.4}>
        <GlassHeart id="h-big" size={170} string={90} finish={{ base: "#c8102e", light: "#ff7a8a", dark: "#4a0410" }} />
      </HangingObject>
      <HangingObject left="90%" w={130} h={360} depth={26} swing={7.4} delay={2.2}>
        <GlassHeart id="h-rose" size={110} string={240} finish={{ base: "#f4a7b9", light: "#ffffff", dark: "#9c3d55" }} />
      </HangingObject>
      <Petals seed={14} />
    </HeroShell>
  );
}

function RamadanHero() {
  return (
    <HeroShell
      background="radial-gradient(ellipse 90% 80% at 78% 25%, #175565 0%, #0b2b34 48%, #04141a 100%)"
      text={{
        kicker: "NURIBA vous souhaite un",
        caps: "Ramadan",
        script: "Moubarak",
        subtitle: "Des épices pour des repas de rupture du jeûne pleins de saveurs.",
        kickerColor: "rgba(253,246,227,0.8)",
      }}
    >
      <GeoLattice id="r-lattice" color="#fdf6e3" />
      <Bokeh seed={9} count={16} colors={["253 246 227", "255 233 196", "120 190 200"]} />
      <div className="festive-layer absolute right-[4%] top-[8%] hidden md:block" style={{ "--depth": 6 } as Vars}>
        <Moon size={150} />
      </div>
      <HangingObject left="62%" w={60} h={230} depth={12} blur={1.5} swing={6.6} delay={1.3}>
        <Lantern id="r-l1" size={40} string={150} metal="#1c3a35" />
      </HangingObject>
      <HangingObject left="73%" w={100} h={290} depth={22} swing={7.2} delay={0.2}>
        <Lantern id="r-l2" size={80} string={130} metal="#1c3a35" />
      </HangingObject>
      <HangingObject left="84%" w={70} h={360} depth={18} swing={6} delay={2.4}>
        <Lantern id="r-l3" size={52} string={250} metal="#1c3a35" />
      </HangingObject>
    </HeroShell>
  );
}

function TabaskiHero() {
  return (
    <HeroShell
      background="radial-gradient(ellipse 90% 80% at 76% 35%, #2f6a4d 0%, #12301f 50%, #061409 100%)"
      text={{
        kicker: "Aïd el-Kébir",
        caps: "Bonne fête de",
        script: "Tabaski",
        subtitle: "Nos épices pour viande et grillades, prêtes pour le repas de fête.",
        kickerColor: "rgba(253,246,227,0.8)",
      }}
    >
      <GeoLattice id="t-lattice" color="#f3ead8" />
      <div className="absolute right-[10%] top-[30%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,233,196,0.22),transparent_65%)]" />
      <Bokeh seed={1447} count={22} colors={["255 233 196", "255 244 220", "255 233 196", "160 210 170"]} />
      <HangingObject left="60%" w={56} h={200} depth={10} blur={2} swing={6.4} delay={1}>
        <Lantern id="t-l1" size={36} string={130} metal="#3a2f25" />
      </HangingObject>
      <HangingObject left="70%" w={90} h={300} depth={20} swing={7} delay={2.6}>
        <Lantern id="t-l2" size={70} string={160} metal="#3a2f25" />
      </HangingObject>
      <HangingObject left="82%" w={120} h={300} depth={26} swing={7.8} delay={0.5}>
        <Lantern id="t-l3" size={100} string={90} metal="#3a2f25" />
      </HangingObject>
      <HangingObject left="93%" w={66} h={360} depth={16} swing={5.8} delay={3.4}>
        <Lantern id="t-l4" size={46} string={260} metal="#3a2f25" />
      </HangingObject>
    </HeroShell>
  );
}

function BlackFridayHero() {
  return (
    <HeroShell
      background="radial-gradient(ellipse 90% 80% at 78% 25%, #262626 0%, #0d0d0d 50%, #000000 100%)"
      text={{
        kicker: "NURIBA",
        caps: "Black",
        script: "Friday",
        subtitle: "Découvrez nos prix du moment sur toute la gamme.",
        kickerColor: "rgba(230,57,70,0.9)",
      }}
    >
      <div className="absolute right-[12%] top-[20%] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(230,57,70,0.18),transparent_65%)]" />
      <Bokeh seed={1124} count={14} colors={["255 255 255", "230 57 70", "180 180 180"]} />
      <div className="festive-anim festive-sweep absolute -inset-y-10 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <Hanging id="b-ball" left="63%" r={40} string={170} depth={10} blur={1.5} swing={6.2} delay={1.4} finish={{ base: "#1a1a1a", light: "#6b6b6b", dark: "#000000" }} pattern="plain" ink="#fff" />
      <HangingObject left="74%" w={110} h={300} depth={22} swing={7} delay={0.2}>
        <PriceTag id="b-t1" w={90} string={150} />
      </HangingObject>
      <HangingObject left="86%" w={90} h={370} depth={26} swing={7.6} delay={2.3}>
        <PriceTag id="b-t2" w={70} string={250} dark />
      </HangingObject>
      <Hanging id="b-red" left="95%" r={46} string={110} depth={18} swing={5.6} delay={3} finish={FINISH.red} pattern="plain" ink="#fff" />
    </HeroShell>
  );
}

export default function FestiveHero({ decor }: { decor: Decor }) {
  switch (decor) {
    case "noel":
      return <NoelHero />;
    case "nouvel-an":
      return <NouvelAnHero />;
    case "independance":
      return <IndependanceHero />;
    case "saint-valentin":
      return <SaintValentinHero />;
    case "ramadan":
      return <RamadanHero />;
    case "tabaski":
      return <TabaskiHero />;
    case "black-friday":
      return <BlackFridayHero />;
  }
}

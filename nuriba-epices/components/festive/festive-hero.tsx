"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { seeded, wishYear } from "./use-decor";

// Full festive hero for the Noël and Nouvel An themes: a lit scene with depth
// (soft out-of-focus lights, hanging glass ornaments drawn with real shading,
// a blurred foreground), elegant type, and slow motion. It replaces the normal
// hero while the theme is on. Everything decorative is aria-hidden and never
// catches clicks; the text and buttons stay on top.

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* --------------------------- ornament drawing --------------------------- */

type Finish = { base: string; light: string; dark: string };
type Pattern = "snowflake" | "stars" | "dots" | "bands" | "plain";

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

/* A hanging ornament placed in the scene. Sizes scale down on phones (--s). */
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
  const w = r * 2 + 24;
  const h = string + r * 0.24 + r * 2 + 12;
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
        <Ornament r={r} string={string} {...rest} />
      </div>
    </div>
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

export default function FestiveHero({ decor }: { decor: "noel" | "nouvel-an" }) {
  return decor === "noel" ? <NoelHero /> : <NouvelAnHero />;
}

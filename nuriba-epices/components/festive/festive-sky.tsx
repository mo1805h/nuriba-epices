"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Decor } from "@/lib/themes";
import { useDecor, seeded, wishYear } from "./use-decor";

// What moves over the hero image, one scene per theme. Everything sits behind
// the hero text and buttons and never catches clicks.

type Vars = CSSProperties & Record<`--${string}`, string>;

/* ------------------------------ Noël: snow ------------------------------ */

function Snow() {
  const rnd = seeded(42);
  const flakes = Array.from({ length: 34 }, (_, i) => {
    const far = i % 3 === 0; // a far layer: smaller, softer, slower
    return {
      far,
      left: rnd() * 100,
      size: far ? 2 + rnd() * 2 : 4 + rnd() * 4,
      duration: far ? 16 + rnd() * 8 : 9 + rnd() * 7,
      delay: -rnd() * 20,
      drift: (rnd() - 0.5) * 70,
      opacity: far ? 0.35 + rnd() * 0.2 : 0.6 + rnd() * 0.35,
      rest: 20 + rnd() * 540,
    };
  });
  return (
    <>
      {flakes.map((f, i) => (
        <span
          key={i}
          className={`festive-anim festive-fall absolute -top-3 rounded-full bg-white ${f.far ? "blur-[1px]" : ""}`}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
              "--rest": `${f.rest}px`,
            } as Vars
          }
        />
      ))}
    </>
  );
}

/* --------------- confetti (Nouvel An, fête nationale) --------------- */

type Shape = "rect" | "ribbon" | "dot";

function Confetti({ colors, seed, count, shapes }: { colors: string[]; seed: number; count: number; shapes: Shape[] }) {
  const rnd = seeded(seed);
  const pieces = Array.from({ length: count }, (_, i) => {
    const shape = shapes[i % shapes.length];
    const size =
      shape === "ribbon" ? { w: 4, h: 16 + rnd() * 10 } : shape === "dot" ? { w: 7, h: 7 } : { w: 8 + rnd() * 4, h: 11 + rnd() * 5 };
    return {
      shape,
      ...size,
      left: rnd() * 100,
      duration: 9 + rnd() * 8,
      flip: 1.4 + rnd() * 1.8,
      delay: -rnd() * 18,
      drift: (rnd() - 0.5) * 120,
      rest: 20 + rnd() * 540,
      color: colors[i % colors.length],
    };
  });
  return (
    <>
      {pieces.map((p, i) => (
        // outer span falls and drifts, inner span flips in 3D like real paper
        <span
          key={i}
          className="festive-anim festive-fall absolute -top-5"
          style={
            {
              left: `${p.left}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--drift": `${p.drift}px`,
              "--rest": `${p.rest}px`,
              perspective: "300px",
            } as Vars
          }
        >
          <span
            className={`festive-anim festive-flip block ${p.shape === "dot" ? "rounded-full" : "rounded-[1px]"}`}
            style={{
              width: p.w,
              height: p.h,
              background: p.color,
              opacity: 0.9,
              animationDuration: `${p.flip}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        </span>
      ))}
    </>
  );
}

/* ---------------- fireworks bursts (Nouvel An) ---------------- */

function Fireworks() {
  const bursts = [
    { left: 70, top: 10, size: 130, color: "#ffffff", delay: 0 },
    { left: 85, top: 30, size: 100, color: "#e0e7ff", delay: 2.2 },
    { left: 58, top: 26, size: 90, color: "#fecdd3", delay: 4.1 },
  ];
  return (
    <>
      {bursts.map((b, i) => (
        <svg
          key={i}
          viewBox="-50 -50 100 100"
          width={b.size}
          height={b.size}
          className="festive-anim festive-burst absolute hidden sm:block"
          style={{ left: `${b.left}%`, top: `${b.top}%`, animationDelay: `${b.delay}s` }}
        >
          {Array.from({ length: 22 }, (_, k) => {
            const a = (k / 22) * Math.PI * 2 + (k % 2) * 0.12;
            const r = k % 2 === 0 ? 38 : 27;
            // sparks hang a little lower on one side, as if falling
            return (
              <circle
                key={k}
                cx={Math.cos(a) * r}
                cy={Math.sin(a) * r + (Math.sin(a) > 0 ? 4 : 0)}
                r={k % 2 === 0 ? 1.6 : 1.1}
                fill={b.color}
                opacity={k % 3 === 0 ? 0.6 : 0.95}
              />
            );
          })}
        </svg>
      ))}
    </>
  );
}

/* ------ twinkling lights in the sky: soft points, or flag stars ------ */

function fivePointPath(r: number) {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 === 0 ? r : r * 0.42;
    pts.push(`${(10 + Math.cos(a) * rr).toFixed(2)} ${(10 + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}

function Stars({
  seed,
  count,
  color,
  area,
  flag = false,
}: {
  seed: number;
  count: number;
  color: string;
  area: [number, number];
  flag?: boolean;
}) {
  const rnd = seeded(seed);
  const stars = Array.from({ length: count }, () => ({
    left: area[0] + rnd() * (area[1] - area[0]),
    top: 4 + rnd() * 60,
    size: flag ? 9 + rnd() * 6 : 3 + rnd() * 3,
    delay: rnd() * 5,
    duration: 3.5 + rnd() * 3,
  }));
  return (
    <>
      {stars.map((s, i) =>
        flag ? (
          <svg
            key={i}
            viewBox="0 0 20 20"
            width={s.size}
            height={s.size}
            className="festive-anim festive-glimmer absolute"
            style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
          >
            <path d={fivePointPath(9)} fill={color} />
          </svg>
        ) : (
          <span
            key={i}
            className="festive-anim festive-glimmer absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              background: color,
              boxShadow: `0 0 ${s.size * 2}px ${s.size / 2}px ${color}66`,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        )
      )}
    </>
  );
}

/* --------------- Saint-Valentin: hearts rising softly --------------- */

function Hearts() {
  const rnd = seeded(214);
  const colors = ["#fda4af", "#ffffff", "#e11d48", "#fbcfe8"];
  const hearts = Array.from({ length: 12 }, (_, i) => ({
    left: rnd() * 100,
    size: 10 + rnd() * 16,
    duration: 11 + rnd() * 9,
    delay: -rnd() * 20,
    sway: 1.8 + rnd() * 1.5,
    opacity: 0.35 + rnd() * 0.35,
    rest: 40 + rnd() * 500,
    color: colors[i % colors.length],
  }));
  return (
    <>
      {hearts.map((h, i) => (
        <span
          key={i}
          className="festive-anim festive-rise absolute -bottom-8"
          style={
            {
              left: `${h.left}%`,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              "--rest": `${h.rest}px`,
            } as Vars
          }
        >
          <svg
            viewBox="0 0 24 22"
            width={h.size}
            height={h.size}
            className="festive-anim festive-sway block"
            style={{ opacity: h.opacity, animationDuration: `${h.sway}s` }}
          >
            <path d="M12 21C5 15.5 1 11.8 1 7.2 1 3.8 3.6 1.3 6.8 1.3c2.1 0 4 1.2 5.2 3 1.2-1.8 3.1-3 5.2-3 3.2 0 5.8 2.5 5.8 5.9 0 4.6-4 8.3-11 13.8z" fill={h.color} />
          </svg>
        </span>
      ))}
    </>
  );
}

/* ------------- Ramadan: crescent moon, stars, shooting star ------------- */

function Moon() {
  return (
    <div className="absolute right-[6%] top-[9%] hidden sm:block">
      <div className="festive-anim festive-halo absolute -inset-10 rounded-full bg-[#fdf6e3]/15 blur-2xl" />
      <svg viewBox="0 0 100 100" width="96" height="96" className="relative">
        <defs>
          <radialGradient id="nuriba-moonlight" cx="35%" cy="60%" r="70%">
            <stop offset="0%" stopColor="#fffaf0" />
            <stop offset="70%" stopColor="#f6ecd2" />
            <stop offset="100%" stopColor="#e9dcc0" />
          </radialGradient>
          <mask id="nuriba-crescent">
            <rect width="100" height="100" fill="white" />
            <circle cx="64" cy="40" r="38" fill="black" />
          </mask>
        </defs>
        <circle cx="46" cy="52" r="40" fill="url(#nuriba-moonlight)" mask="url(#nuriba-crescent)" opacity="0.95" />
      </svg>
    </div>
  );
}

function ShootingStar() {
  return <span className="festive-anim festive-shoot absolute left-[55%] top-[12%] block h-px w-24 bg-gradient-to-r from-transparent via-white to-white" />;
}

/* --------------- Tabaski: hanging lanterns and light motes --------------- */

function HangingLantern({ left, length, size, delay }: { left: string; length: number; size: number; delay: number }) {
  return (
    <div className="festive-anim festive-swing-slow absolute top-0" style={{ left, animationDelay: `${delay}s` }}>
      <div className="mx-auto w-px bg-[#e9dcc0]/70" style={{ height: length }} />
      <div className="relative">
        <div className="festive-anim festive-halo absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff4dc]/30 blur-xl" style={{ width: size * 2.2, height: size * 2.2 }} />
        <svg viewBox="0 0 40 70" width={size} height={size * 1.75} className="relative">
          <path d="M14 2 L26 2 L30 10 L10 10 Z" fill="#1f4d3a" />
          <path d="M10 10 L30 10 C36 22 36 42 30 54 L10 54 C4 42 4 22 10 10 Z" fill="#fff4dc" opacity="0.92" />
          <path d="M20 10 L20 54 M13 10 C9 24 9 40 13 54 M27 10 C31 24 31 40 27 54" stroke="#1f4d3a" strokeWidth="1.4" fill="none" opacity="0.55" />
          <path d="M10 54 L30 54 L26 60 L14 60 Z" fill="#1f4d3a" />
          <path d="M20 60 L20 70" stroke="#c1121f" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}

function Motes() {
  const rnd = seeded(1447);
  const motes = Array.from({ length: 14 }, () => ({
    left: 40 + rnd() * 58,
    size: 3 + rnd() * 4,
    duration: 12 + rnd() * 10,
    delay: -rnd() * 20,
    rest: 40 + rnd() * 480,
  }));
  return (
    <>
      {motes.map((m, i) => (
        <span
          key={i}
          className="festive-anim festive-rise absolute -bottom-3 rounded-full bg-[#fff4dc] shadow-[0_0_10px_3px_rgba(255,244,220,0.6)]"
          style={
            {
              left: `${m.left}%`,
              width: m.size,
              height: m.size,
              opacity: 0.7,
              animationDuration: `${m.duration}s`,
              animationDelay: `${m.delay}s`,
              "--rest": `${m.rest}px`,
            } as Vars
          }
        />
      ))}
    </>
  );
}

/* ---------------- Black Friday: light sweep and glints ---------------- */

function Sweep() {
  return (
    <div className="festive-anim festive-sweep absolute -inset-y-10 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
  );
}

/* ------------------------------ scenes ------------------------------ */

const SCENES: Record<Decor, () => ReactNode> = {
  noel: () => <Snow />,
  "nouvel-an": () => (
    <>
      <Fireworks />
      <Confetti seed={2027} count={26} colors={["#ffffff", "#e0e7ff", "#c7d2fe", "#fecdd3", "#ffffff", "#e11d48"]} shapes={["rect", "ribbon", "rect", "dot"]} />
      
    </>
  ),
  independance: () => (
    <>
      <Confetti seed={1960} count={24} colors={["#ef2b2d", "#009e49", "#ffffff", "#ef2b2d", "#009e49"]} shapes={["ribbon", "ribbon", "rect"]} />
      <Stars seed={811} count={4} color="#f2c94c" area={[52, 96]} flag />
    </>
  ),
  "saint-valentin": () => <Hearts />,
  ramadan: () => (
    <>
      <Moon />
      <Stars seed={9} count={14} color="#fdf6e3" area={[40, 98]} />
      <ShootingStar />
    </>
  ),
  tabaski: () => (
    <>
      <HangingLantern left="70%" length={60} size={34} delay={0} />
      <HangingLantern left="80%" length={110} size={42} delay={0.8} />
      <HangingLantern left="90%" length={40} size={28} delay={1.6} />
      <Motes />
      <Stars seed={10} count={8} color="#fdf6e3" area={[40, 98]} />
    </>
  ),
  "black-friday": () => (
    <>
      <Sweep />
      
    </>
  ),
};

export default function FestiveSky() {
  const decor = useDecor();
  if (!decor) return null;
  const Scene = SCENES[decor];
  return (
    <div aria-hidden="true" className="festive-sky pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      <Scene />
    </div>
  );
}

/* ------------------------------ greeting ------------------------------ */

function greetingFor(decor: Decor) {
  switch (decor) {
    case "noel":
      return "Joyeuses fêtes de fin d'année";
    case "nouvel-an":
      return `Bonne année ${wishYear()}`;
    case "saint-valentin":
      return "Bonne Saint-Valentin";
    case "independance":
      return "Bonne fête nationale";
    case "ramadan":
      return "Ramadan Moubarak";
    case "tabaski":
      return "Bonne fête de Tabaski";
    case "black-friday":
      return "Black Friday";
  }
}

/** Small greeting above the hero logo while a festive theme is on:
 *  a thin line and the words in the serif italic, like a magazine kicker. */
export function FestiveGreeting() {
  const decor = useDecor();
  if (!decor) return null;
  return (
    <p className="mb-5 flex items-center gap-3 font-display text-base italic text-white/90 md:text-lg" suppressHydrationWarning>
      <span aria-hidden="true" className="h-px w-10 bg-white/50" />
      {greetingFor(decor)}
    </p>
  );
}

/** Light texture laid over a promo banner (parent must be relative + isolate). */
export function FestiveBannerTexture() {
  const decor = useDecor();
  if (!decor) return null;
  return <span aria-hidden="true" className={`festive-banner festive-banner-${decor} pointer-events-none absolute inset-0 -z-10`} />;
}

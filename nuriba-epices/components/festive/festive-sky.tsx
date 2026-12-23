"use client";

import { useDecor, seeded, wishYear } from "./use-decor";

// Snow (Christmas) or confetti + sparkles (New Year) falling over the hero image.
// Sits behind the hero text and buttons, never catches clicks.

function Snow() {
  const rnd = seeded(42);
  const flakes = Array.from({ length: 26 }, () => ({
    left: rnd() * 100,
    size: 3 + rnd() * 5,
    duration: 9 + rnd() * 9,
    delay: -rnd() * 18,
    drift: (rnd() - 0.5) * 60,
    opacity: 0.45 + rnd() * 0.45,
    rest: 20 + rnd() * 540,
  }));
  return (
    <>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="festive-fall absolute -top-3 rounded-full bg-white"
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
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}

const CONFETTI = ["#ffffff", "#c7d2fe", "#a5b4fc", "#fda4af", "#2f9e57", "#e11d48"];

function Confetti() {
  const rnd = seeded(2027);
  const pieces = Array.from({ length: 24 }, (_, i) => ({
    left: rnd() * 100,
    w: 4 + rnd() * 4,
    h: 7 + rnd() * 6,
    duration: 8 + rnd() * 8,
    delay: -rnd() * 16,
    drift: (rnd() - 0.5) * 80,
    color: CONFETTI[i % CONFETTI.length],
    rest: 20 + rnd() * 540,
  }));
  const sparkles = Array.from({ length: 9 }, () => ({
    left: 45 + rnd() * 52,
    top: 8 + rnd() * 80,
    size: 8 + rnd() * 10,
    delay: rnd() * 3,
  }));
  return (
    <>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="festive-fall festive-spin absolute -top-3 rounded-[1px]"
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.h,
              background: p.color,
              opacity: 0.85,
              animationDuration: `${p.duration}s, ${p.duration / 3}s`,
              animationDelay: `${p.delay}s, ${p.delay}s`,
              "--drift": `${p.drift}px`,
              "--rest": `${p.rest}px`,
            } as React.CSSProperties
          }
        />
      ))}
      {sparkles.map((s, i) => (
        <svg
          key={`s${i}`}
          className="festive-sparkle absolute"
          width={s.size}
          height={s.size}
          viewBox="0 0 20 20"
          style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` }}
        >
          <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#ffffff" />
        </svg>
      ))}
    </>
  );
}

export default function FestiveSky() {
  const decor = useDecor();
  if (!decor) return null;
  return (
    <div aria-hidden="true" className="festive-sky pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      {decor === "noel" ? <Snow /> : <Confetti />}
    </div>
  );
}

/** Small greeting shown above the hero logo while a festive theme is on. */
export function FestiveGreeting() {
  const decor = useDecor();
  if (!decor) return null;
  const noel = decor === "noel";
  return (
    <p
      className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm"
      suppressHydrationWarning
    >
      {noel ? (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3c-3 4-7 5-8 10 4-1 6 0 8 3 2-3 4-4 8-3-1-5-5-6-8-10z" fill="#2f9e57" />
          <circle cx="10" cy="14" r="2.2" fill="#e11d48" />
          <circle cx="14" cy="15" r="2.2" fill="#e11d48" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#c7d2fe" />
        </svg>
      )}
      {noel ? "Joyeuses fêtes de fin d'année" : `Bonne année ${wishYear()}`}
    </p>
  );
}

/** Light snow / sparkle texture laid over a promo banner (parent must be relative). */
export function FestiveBannerTexture() {
  const decor = useDecor();
  if (!decor) return null;
  return <span aria-hidden="true" className={`festive-banner-${decor} pointer-events-none absolute inset-0 -z-10`} />;
}

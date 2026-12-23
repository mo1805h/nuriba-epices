"use client";

import { useSettings } from "@/context/settings-context";
import { getTheme } from "@/lib/themes";

/** "noel" | "nouvel-an" when the active theme has festive decorations, else null. */
export function useDecor() {
  const { activeThemeId } = useSettings();
  return getTheme(activeThemeId).decor ?? null;
}

/** Small deterministic random generator, so server and browser draw the same decor. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Year to wish: next year in December, this year otherwise. */
export function wishYear(now = new Date()) {
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}

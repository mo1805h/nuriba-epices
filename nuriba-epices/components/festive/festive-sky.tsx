"use client";

import { useDecor } from "./use-decor";

/** Light texture laid over a promo banner while a festive theme is on
 *  (parent must be relative + isolate). */
export function FestiveBannerTexture() {
  const decor = useDecor();
  if (!decor) return null;
  return <span aria-hidden="true" className={`festive-banner festive-banner-${decor} pointer-events-none absolute inset-0 -z-10`} />;
}

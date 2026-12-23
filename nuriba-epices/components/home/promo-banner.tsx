"use client";

import { useSettings } from "@/context/settings-context";
import { formatFCFA } from "@/lib/utils";
import Link from "next/link";
import { isRunning } from "@/lib/promotions";
import { FestiveBannerTexture } from "@/components/festive/festive-sky";

export default function PromoBanner() {
  const { settings, promotions, bundles: packs, products } = useSettings();
  const running = promotions.filter((p) => isRunning(p) && p.show_banner);
  const pack = packs.find((b) => b.active && b.items.length > 0);
  const bundle = pack
    ? {
        name: pack.name,
        description: pack.description ?? "",
        price: pack.price,
        oldPrice: pack.items.reduce(
          (s, it) => s + (products.find((p) => p.id === it.product_id)?.price ?? 0) * it.quantity,
          0
        ),
      }
    : null;

  return (
    <section className="mx-auto max-w-7xl px-5 pt-6 md:px-8">
      {running.map((p) => (
        <Link
          key={p.id}
          href="/produits"
          className="relative isolate overflow-hidden mb-3 flex flex-col items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-deep-green to-spice px-6 py-4 text-center transition-transform hover:scale-[1.01] sm:flex-row sm:text-left"
        >
          <FestiveBannerTexture />
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔥</span>
            <div>
              <p className="text-sm font-bold text-white">{p.title}</p>
              {p.description && <p className="text-xs text-white/85">{p.description}</p>}
              {p.ends_at && (
                <p className="text-[11px] text-white/70">
                  Jusqu&apos;au {new Date(p.ends_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
                </p>
              )}
            </div>
          </div>
          <span className="rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-deep-green">-{p.percent}% · J&apos;en profite</span>
        </Link>
      ))}

      {/* PROMOTION 1: LAUNCH OFFER */}
      {settings.promoBannerActive && (
        <div className="relative isolate overflow-hidden flex flex-col items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-spice to-[#a83200] px-6 py-4 text-center sm:flex-row sm:text-left">
          <FestiveBannerTexture />
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎉</span>

            <div>
              <p className="text-sm font-bold text-white">
                Offre de lancement NURIBA !
              </p>

              <p className="text-xs text-white/80">
                {settings.promoBannerText}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-deep-green">
            -23% 🔥
          </span>
        </div>
      )}

      {/* PROMOTION 2: BUNDLE OFFER */}
      {settings.bundleBannerActive && bundle && (
        <div className="relative isolate overflow-hidden mt-3 flex flex-col items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-mid-green to-[#0e2a1a] px-6 py-4 text-center sm:flex-row sm:text-left">
          <FestiveBannerTexture />
          <div>
            <p className="text-sm font-bold text-white">
              {bundle.name}
            </p>

            <p className="text-xs text-white/80">
              {bundle.description}
            </p>
          </div>

          <span className="rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-deep-green">
            {formatFCFA(bundle.price)} au lieu de{" "}
            {formatFCFA(bundle.oldPrice)}
          </span>

        </div>
      )}

    </section>
  );
}

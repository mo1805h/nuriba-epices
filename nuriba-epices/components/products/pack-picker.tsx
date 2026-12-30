"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useSettings } from "@/context/settings-context";
import { formatFCFA } from "@/lib/utils";
import type { Pack, PackChoice } from "@/types";

/** Lets the customer compose an "au choix" pack before it goes in the cart. */
export default function PackPicker({
  pack,
  onClose,
  onConfirm,
}: {
  pack: Pack;
  onClose: () => void;
  onConfirm: (choices: PackChoice[]) => void;
}) {
  const { products } = useSettings();
  const available = products.filter((p) => p.inStock);
  const max = pack.choose_count ?? 0;
  const [picked, setPicked] = useState<Record<string, number>>({});
  const count = Object.values(picked).reduce((s, q) => s + q, 0);
  const left = max - count;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  function change(id: string, delta: 1 | -1) {
    if (delta === 1 && left <= 0) return;
    setPicked((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));
  }

  function confirm() {
    onConfirm(
      available
        .filter((p) => picked[p.id] > 0)
        .map((p) => ({ product_id: p.id, name: p.name.trim(), quantity: picked[p.id] }))
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center sm:px-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Choisir ${max} épices`}
        className="flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-soft p-5">
          <div>
            <h3 className="font-display text-xl font-bold text-deep-green">Choisissez vos {max} épices</h3>
            <p className="mt-1 text-sm text-muted">Vous pouvez prendre deux fois la même.</p>
          </div>
          <button onClick={onClose} className="p-1 text-xl text-muted" aria-label="Fermer">✕</button>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto p-4">
          {available.map((p) => {
            const q = picked[p.id] ?? 0;
            return (
              <li
                key={p.id}
                className={`flex items-center gap-3 rounded-xl border-2 p-2 ${q ? "border-deep-green bg-cream" : "border-border-soft"}`}
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                  <Image src={p.image} alt="" fill className="object-cover" sizes="56px" />
                </div>
                <span className="min-w-0 flex-1 text-sm font-semibold text-deep-green">{p.name}</span>
                <div className="flex items-center gap-1">
                  {q > 0 && (
                    <>
                      <button
                        onClick={() => change(p.id, -1)}
                        className="h-10 w-10 rounded-lg bg-border-soft text-lg font-bold"
                        aria-label={`Retirer ${p.name}`}
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{q}</span>
                    </>
                  )}
                  <button
                    onClick={() => change(p.id, 1)}
                    disabled={left <= 0}
                    className="h-10 w-10 rounded-lg bg-deep-green text-lg font-bold text-white disabled:opacity-30"
                    aria-label={`Ajouter ${p.name}`}
                  >
                    +
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="border-t border-border-soft p-4">
          <button
            onClick={confirm}
            disabled={left !== 0}
            className="w-full rounded-xl bg-deep-green py-3.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {left > 0
              ? `Encore ${left} épice${left > 1 ? "s" : ""} à choisir`
              : `Ajouter au panier · ${formatFCFA(pack.price)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

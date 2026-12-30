"use client";

import { useState } from "react";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { useSettings } from "@/context/settings-context";
import { formatFCFA } from "@/lib/utils";
import type { RecipeVideo } from "@/types";

/** The spices used in a recipe, and one button that puts them all in the cart. */
export default function RecipeSpices({ recipe, onAdded }: { recipe: RecipeVideo; onAdded: () => void }) {
  const { products, getPricing } = useSettings();
  const { addItems } = useCart();
  // Quantities changed by the customer; otherwise the recipe's own quantity is used
  const [changed, setChanged] = useState<Record<string, number>>({});

  // A product deleted from the shop simply disappears from the recipe
  const lines = (recipe.items ?? []).flatMap((it) => {
    const product = products.find((p) => p.id === it.product_id);
    if (!product) return [];
    const quantity = product.inStock ? changed[product.id] ?? it.quantity : 0;
    return [{ product, quantity, price: getPricing(product).price }];
  });
  if (lines.length === 0) return null;

  const chosen = lines.filter((l) => l.quantity > 0);
  const count = chosen.reduce((s, l) => s + l.quantity, 0);
  const total = chosen.reduce((s, l) => s + l.price * l.quantity, 0);

  function order() {
    addItems(chosen.map(({ product, quantity }) => ({ product, quantity })));
    onAdded();
  }

  return (
    <>
      <section className="px-5 pb-4 pt-5">
        <h3 className="font-display text-lg font-bold text-deep-green">Les épices de cette recette</h3>
        <ul className="mt-2 divide-y divide-border-soft">
          {lines.map(({ product, quantity, price }) => (
            <li key={product.id} className="flex items-center gap-3 py-2.5">
              <div className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream ${quantity ? "" : "opacity-40"}`}>
                <Image src={product.image} alt="" fill className="object-cover" sizes="48px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${quantity ? "text-deep-green" : "text-muted"}`}>{product.name.trim()}</p>
                <p className="text-xs text-muted">{product.inStock ? formatFCFA(price) : "Rupture de stock"}</p>
              </div>
              {product.inStock && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setChanged((c) => ({ ...c, [product.id]: quantity - 1 }))}
                    disabled={quantity === 0}
                    className="h-10 w-10 rounded-lg bg-border-soft text-lg font-bold disabled:opacity-40"
                    aria-label={`Retirer ${product.name.trim()}`}
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                  <button
                    onClick={() => setChanged((c) => ({ ...c, [product.id]: quantity + 1 }))}
                    className="h-10 w-10 rounded-lg bg-border-soft text-lg font-bold"
                    aria-label={`Ajouter ${product.name.trim()}`}
                  >
                    +
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      {/* Stays visible while the video plays */}
      <div className="sticky bottom-0 z-10 order-last mt-auto border-t border-border-soft bg-white p-4">
        <button
          onClick={order}
          disabled={count === 0}
          className="w-full rounded-xl bg-deep-green py-3.5 text-sm font-bold text-white hover:bg-mid-green disabled:opacity-50"
        >
          {count === 0 ? "Aucune épice sélectionnée" : `Commander ces épices · ${formatFCFA(total)}`}
        </button>
      </div>
    </>
  );
}

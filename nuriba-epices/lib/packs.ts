import type { CartItem, Pack, PackChoice, Product } from "@/types";

/** A pack can be shown if it has fixed contents, or lets the customer choose. */
export function isPackVisible(pack: Pack) {
  return pack.active && (!!pack.choose_count || pack.items.length > 0);
}

/** Price of the same spices bought one by one. For an "au choix" pack this is
 *  the lowest possible total, so the saving shown is never exaggerated. */
export function packNormalPrice(pack: Pack, products: Product[]) {
  if (pack.choose_count) {
    const prices = products.filter((p) => p.inStock).map((p) => p.price);
    return prices.length ? Math.min(...prices) * pack.choose_count : 0;
  }
  return pack.items.reduce(
    (s, it) => s + (products.find((p) => p.id === it.product_id)?.price ?? 0) * it.quantity,
    0
  );
}

export function choicesLabel(choices: PackChoice[]) {
  return choices.map((c) => (c.quantity > 1 ? `${c.quantity} × ` : "") + c.name.trim()).join(", ");
}

/** Item name with the chosen spices, for the WhatsApp message and the summary. */
export function itemLabel(item: CartItem) {
  return item.choices?.length ? `${item.name} (${choicesLabel(item.choices)})` : item.name;
}

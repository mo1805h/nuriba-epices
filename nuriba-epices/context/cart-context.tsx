"use client";

import { track } from "@/lib/track";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { CartItem, Pack, PackChoice, Product } from "@/types";
import { useSettings } from "@/context/settings-context";

interface CartContextValue {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  /** Adds several products at once (e.g. all the spices of a recipe). */
  addItems: (lines: { product: Product; quantity: number }[]) => void;
  addPack: (pack: Pack, choices?: PackChoice[]) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = "nuriba-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, getPricing, bundles } = useSettings();
  const [storedItems, setItems] = useState<CartItem[]>([]);
  // Prices always follow the current product price + running promotions
  const items: CartItem[] = storedItems.map((i) => {
    if (i.bundleId) {
      const b = bundles.find((x) => x.id === i.bundleId);
      return b ? { ...i, price: b.price, name: b.name, image: b.image || i.image } : i;
    }
    const p = products.find((x) => x.id === i.productId);
    return p ? { ...i, price: getPricing(p).price, name: p.name, image: p.image } : i;
  });
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount (client only)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setItems(JSON.parse(raw));
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedItems));
  }, [storedItems, hydrated]);

  function addItem(product: Product, quantity = 1) {
    addItems([{ product, quantity }]);
  }

  function addItems(lines: { product: Product; quantity: number }[]) {
    if (lines.length === 0) return;
    track("add_to_cart", { items: lines.map((l) => ({ name: l.product.name, quantity: l.quantity })) });
    setItems((prev) =>
      lines.reduce<CartItem[]>((cart, { product, quantity }) => {
        if (cart.some((i) => i.productId === product.id)) {
          return cart.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i));
        }
        return [
          ...cart,
          {
            productId: product.id,
            name: product.name,
            price: getPricing(product).price,
            image: product.image,
            quantity,
          },
        ];
      }, prev)
    );
    setIsOpen(true);
  }

  function addPack(pack: Pack, choices?: PackChoice[]) {
    const quantity = 1;
    track("add_to_cart", { items: [{ name: pack.name, quantity }] });
    // Two packs with different spices stay on separate lines
    const suffix = choices?.length
      ? ":" + choices.map((c) => `${c.product_id}x${c.quantity}`).sort().join("+")
      : "";
    const key = "pack:" + pack.id + suffix;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === key);
      if (existing) {
        return prev.map((i) => (i.productId === key ? { ...i, quantity: i.quantity + quantity } : i));
      }
      const firstProduct = products.find((p) => p.id === (choices?.[0]?.product_id ?? pack.items[0]?.product_id));
      return [
        ...prev,
        {
          productId: key,
          bundleId: pack.id,
          ...(choices?.length ? { choices } : {}),
          name: pack.name,
          price: pack.price,
          image: pack.image || firstProduct?.image || "/images/logo.png",
          quantity,
        },
      ];
    });
    setIsOpen(true);
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        addItems,
        addPack,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

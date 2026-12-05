import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./types";

export type CartItem = Pick<
  Product,
  "id" | "slug" | "name_en" | "name_ur" | "unit_en" | "unit_ur" | "price" | "image_url"
> & { quantity: number };

type CartState = {
  items: CartItem[];
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (product: Product) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const MAX_QTY = 50;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (p) =>
        set((s) => {
          const existing = s.items.find((i) => i.id === p.id);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.id === p.id ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + 1) } : i,
              ),
            };
          }
          const item: CartItem = {
            id: p.id,
            slug: p.slug,
            name_en: p.name_en,
            name_ur: p.name_ur,
            unit_en: p.unit_en,
            unit_ur: p.unit_ur,
            price: p.price,
            image_url: p.image_url,
            quantity: 1,
          };
          return { items: [...s.items, item] };
        }),
      setQuantity: (id, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) =>
                  i.id === id ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i,
                ),
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "dairy-co-cart",
      partialize: (s) => ({ items: s.items }),
      // The server has no cart: hydrate after mount (see __root.tsx) to avoid a mismatch.
      skipHydration: true,
    },
  ),
);

export function cartCount(items: readonly CartItem[]): number {
  return items.reduce((n, i) => n + i.quantity, 0);
}

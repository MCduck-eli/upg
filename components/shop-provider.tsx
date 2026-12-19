"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ComponentId } from "@/lib/components-data";
import { addToCart, removeFromCart, type Cart } from "@/lib/cart";

/** Element at the scroll position where the exploded view is complete. */
export const EXPLODED_ANCHOR_ID = "komponentlar";

interface ShopState {
  selectedId: ComponentId | null;
  hoveredId: ComponentId | null;
  cart: Cart<ComponentId>;
  select: (id: ComponentId | null) => void;
  hover: (id: ComponentId | null) => void;
  /** Scrolls to the exploded view and opens the component there. */
  explore: (id: ComponentId) => void;
  add: (id: ComponentId) => void;
  remove: (id: ComponentId) => void;
}

const ShopContext = createContext<ShopState | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [selectedId, select] = useState<ComponentId | null>(null);
  const [hoveredId, hover] = useState<ComponentId | null>(null);
  const [cart, setCart] = useState<Cart<ComponentId>>({});

  const add = useCallback(
    (id: ComponentId) => setCart((current) => addToCart(current, id)),
    [],
  );
  const remove = useCallback(
    (id: ComponentId) => setCart((current) => removeFromCart(current, id)),
    [],
  );
  const explore = useCallback((id: ComponentId) => {
    document.getElementById(EXPLODED_ANCHOR_ID)?.scrollIntoView();
    select(id);
  }, []);

  const value = useMemo(
    () => ({ selectedId, hoveredId, cart, select, hover, explore, add, remove }),
    [selectedId, hoveredId, cart, explore, add, remove],
  );

  return <ShopContext value={value}>{children}</ShopContext>;
}

export function useShop(): ShopState {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop must be used inside ShopProvider");
  return shop;
}

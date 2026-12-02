"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { toSatang } from "@/domain/money";

const CART_KEY = "paa-daeng-cart-005";
const LAST_ORDER_KEY = "paa-daeng-last-order-005";

export type CartItem = {
  foodId: number;
  name: string;
  priceBaht: string;
  imageKey: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  totalSatang: number;
  ready: boolean;
  lastOrderNo: string | null;
  add: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (foodId: number, quantity: number) => void;
  remove: (foodId: number) => void;
  clear: () => void;
  rememberOrder: (orderNo: string) => void;
};

const listeners = new Set<() => void>();
let cartItems: CartItem[] = [];
let lastOrderNo: string | null = null;
let hydrated = false;

function emit() {
  for (const listener of listeners) listener();
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.foodId === "number" &&
    typeof item.name === "string" &&
    typeof item.priceBaht === "string" &&
    typeof item.imageKey === "string" &&
    typeof item.quantity === "number"
  );
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const storedCart = localStorage.getItem(CART_KEY);
  if (storedCart) {
    try {
      const parsed: unknown = JSON.parse(storedCart);
      if (Array.isArray(parsed)) cartItems = parsed.filter(isCartItem);
    } catch {
      localStorage.removeItem(CART_KEY);
    }
  }
  lastOrderNo = localStorage.getItem(LAST_ORDER_KEY);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getItems() {
  hydrate();
  return cartItems;
}

function getLastOrder() {
  hydrate();
  return lastOrderNo;
}

function writeItems(next: CartItem[]) {
  cartItems = next;
  localStorage.setItem(CART_KEY, JSON.stringify(next));
  emit();
}

const CartContext = createContext<CartContextValue | null>(null);
const emptyItems: CartItem[] = [];

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getItems, () => emptyItems);
  const remembered = useSyncExternalStore(subscribe, getLastOrder, () => null);
  const ready = useSyncExternalStore(
    subscribe,
    () => {
      hydrate();
      return hydrated;
    },
    () => false,
  );

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalSatang = items.reduce((sum, item) => sum + toSatang(item.priceBaht) * item.quantity, 0);
    return {
      items,
      count,
      totalSatang,
      ready,
      lastOrderNo: remembered,
      add: (item) => {
        const current = getItems();
        const existing = current.find((line) => line.foodId === item.foodId);
        if (!existing) {
          writeItems([...current, { ...item, quantity: 1 }]);
          return;
        }
        writeItems(
          current.map((line) =>
            line.foodId === item.foodId ? { ...line, quantity: Math.min(20, line.quantity + 1) } : line,
          ),
        );
      },
      setQuantity: (foodId, quantity) => {
        writeItems(
          getItems().flatMap((line) => {
            if (line.foodId !== foodId) return [line];
            if (quantity < 1) return [];
            return [{ ...line, quantity: Math.min(20, quantity) }];
          }),
        );
      },
      remove: (foodId) => writeItems(getItems().filter((line) => line.foodId !== foodId)),
      clear: () => writeItems([]),
      rememberOrder: (orderNo) => {
        lastOrderNo = orderNo;
        localStorage.setItem(LAST_ORDER_KEY, orderNo);
        emit();
      },
    };
  }, [items, ready, remembered]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}

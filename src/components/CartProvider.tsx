"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { addItem, countItems, removeItem, updateQuantity, type CartItem } from "@/lib/cart";

const STORAGE_KEY = "harumarket-cart";
const EMPTY = "[]";

type CartContextValue = {
  items: CartItem[];
  count: number;
  add: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

// localStorage를 외부 저장소로 보고 구독한다. (서버 렌더링에서는 빈 장바구니)
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): string {
  return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY;
}

function getServerSnapshot(): string {
  return EMPTY;
}

function parseItems(raw: string): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    // 저장된 값이 깨졌으면 빈 장바구니로 취급한다.
    return [];
  }
}

function save(items: CartItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

/** 장바구니 상태를 localStorage와 동기화해서 제공한다. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => parseItems(raw), [raw]);

  const add = useCallback(
    (item: Omit<CartItem, "quantity">) => save(addItem(parseItems(getSnapshot()), item)),
    [],
  );
  const setQuantity = useCallback(
    (productId: number, quantity: number) => save(updateQuantity(parseItems(getSnapshot()), productId, quantity)),
    [],
  );
  const remove = useCallback((productId: number) => save(removeItem(parseItems(getSnapshot()), productId)), []);

  const value = useMemo(
    () => ({ items, count: countItems(items), add, setQuantity, remove }),
    [items, add, setQuantity, remove],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("CartProvider 안에서만 useCart를 쓸 수 있어요.");
  return ctx;
}

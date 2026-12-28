import { useSyncExternalStore } from "react";

/**
 * The visitor's cart: quantities by menu item id, kept in localStorage so it
 * survives a reload. Names and prices are looked up from the current menu, so
 * a saved cart never shows an old price.
 */
export type Cart = Record<string, number>;

const STORAGE_KEY = "wonder-bakery-cart";
export const MAX_QUANTITY = 99;
const EMPTY: Cart = {};

let cart: Cart | null = null;
const listeners = new Set<() => void>();

function parse(raw: string | null): Cart {
  try {
    const saved: unknown = JSON.parse(raw ?? "{}");
    if (typeof saved !== "object" || saved === null) return EMPTY;
    return Object.fromEntries(
      Object.entries(saved).filter(([, n]) => Number.isInteger(n) && n > 0 && n <= MAX_QUANTITY),
    );
  } catch {
    return EMPTY;
  }
}

function read(): Cart {
  if (cart === null) {
    try {
      cart = parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      cart = EMPTY; // storage blocked: the cart still works until the page is closed
    }
  }
  return cart;
}

function write(next: Cart) {
  cart = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage blocked or full: keep the in-memory cart
  }
  listeners.forEach((listener) => listener());
}

/** Picks up changes made in another tab. */
function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  cart = parse(event.newValue);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Empty during the static render, then the saved cart once the page is live. */
export function useCart(): Cart {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Changes an item's quantity by `delta`; it leaves the cart at 0. */
export function changeQuantity(id: string, delta: number) {
  const { [id]: current = 0, ...rest } = read();
  const quantity = Math.min(current + delta, MAX_QUANTITY);
  if (quantity <= 0) write(rest);
  else write({ ...read(), [id]: quantity });
}

export function removeFromCart(id: string) {
  changeQuantity(id, -MAX_QUANTITY);
}

export function clearCart() {
  write(EMPTY);
}

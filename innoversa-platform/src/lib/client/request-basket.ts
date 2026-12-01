"use client";
/**
 * "Project request" basket (not a shop cart): materials and calculator
 * results the visitor collects before sending one project request.
 * Lives in localStorage on the visitor's device until submitted.
 */
import { useSyncExternalStore } from "react";
import type { CalculationSnapshot } from "../leads/schema";

export type BasketMaterial = { slug: string | null; name: string; quantity: string };
export type Basket = { materials: BasketMaterial[]; calculations: CalculationSnapshot[]; context: { objectType?: string; city?: string; deliveryDate?: string; task?: string } };

const KEY = "inv_request_basket";
const EMPTY: Basket = { materials: [], calculations: [], context: {} };
const listeners = new Set<() => void>();
let cache: Basket | null = null;
let cacheRaw: string | null = null;

function read(): Basket {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === cacheRaw && cache) return cache;
    cacheRaw = raw;
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as Basket) } : EMPTY;
    return cache;
  } catch {
    return EMPTY;
  }
}
function write(b: Basket) {
  try {
    localStorage.setItem(KEY, JSON.stringify(b));
  } catch {
    /* storage unavailable — basket lives for this page only */
  }
  cache = b;
  cacheRaw = JSON.stringify(b);
  listeners.forEach((l) => l());
}

export const basket = {
  get: read,
  addMaterial(m: BasketMaterial) {
    const b = read();
    if (b.materials.some((x) => x.slug === m.slug && m.slug)) return;
    write({ ...b, materials: [...b.materials, m] });
  },
  removeMaterial(i: number) {
    const b = read();
    write({ ...b, materials: b.materials.filter((_, j) => j !== i) });
  },
  updateQuantity(i: number, quantity: string) {
    const b = read();
    write({ ...b, materials: b.materials.map((m, j) => (j === i ? { ...m, quantity } : m)) });
  },
  addCalculation(c: CalculationSnapshot) {
    const b = read();
    const materials = c.productSlug && !b.materials.some((m) => m.slug === c.productSlug)
      ? [...b.materials, { slug: c.productSlug, name: c.productName, quantity: `${c.withReserve} ${c.rateUnit === "kg" ? "кг" : "л"}` }]
      : b.materials;
    write({ ...b, materials, calculations: [...b.calculations, c].slice(-20) });
  },
  removeCalculation(i: number) {
    const b = read();
    write({ ...b, calculations: b.calculations.filter((_, j) => j !== i) });
  },
  setContext(ctx: Basket["context"]) {
    const b = read();
    write({ ...b, context: { ...b.context, ...ctx } });
  },
  clear() {
    write(EMPTY);
  },
  subscribe(l: () => void) {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => e.key === KEY && l();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  },
};

export function useBasket(): Basket {
  return useSyncExternalStore(basket.subscribe, read, () => EMPTY);
}

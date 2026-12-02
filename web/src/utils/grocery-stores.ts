import type { GroceryStore } from "../types/grocery";

export const DEFAULT_GROCERY_STORE: GroceryStore = "whole-foods";

export const GROCERY_STORES: readonly GroceryStore[] = [
  "whole-foods",
  "target",
  "safeway",
] as const;

export const GROCERY_STORE_LABELS: Record<GroceryStore, string> = {
  "whole-foods": "Whole Foods",
  target: "Target",
  safeway: "Safeway",
};

export function resolveGroceryStore(store?: GroceryStore | null): GroceryStore {
  return store ?? DEFAULT_GROCERY_STORE;
}

export function isGroceryStore(value: string): value is GroceryStore {
  return (GROCERY_STORES as readonly string[]).includes(value);
}

export type GroceryStore = "whole-foods" | "target" | "safeway";

export interface GroceryItem {
  id: string;
  name: string;
  sourceItemId?: string;
  quantity?: number;
  unit?: string;
  /** Optional for back-compat; treat missing as whole-foods in UI. */
  store?: GroceryStore;
  checked: boolean;
  addedAt: string;
}

export interface GroceryList {
  version: number;
  updatedAt: string;
  items: GroceryItem[];
  shoppingBag?: GroceryItem[];
  history?: GroceryItem[];
}

export type GroceryAction =
  | "add"
  | "toggle"
  | "delete"
  | "clearChecked"
  | "checkInBag"
  | "removeBagItem"
  | "restoreFromHistory"
  | "setStore";

export type GroceryMutationPayload =
  | GroceryItem
  | Pick<GroceryItem, "id">
  | Pick<GroceryItem, "id" | "store">
  | { id?: string; store?: GroceryStore };

export interface GroceryUpdateRequest {
  action: GroceryAction;
  payload: GroceryMutationPayload;
}

import type { GroceryAction, GroceryItem, GroceryList, GroceryMutationPayload, GroceryStore } from "../types/grocery";
import { DEFAULT_GROCERY_STORE, resolveGroceryStore } from "./grocery-stores";

function addToHistory(history: GroceryItem[], ...toAdd: GroceryItem[]): void {
  for (const item of toAdd) {
    // Replace existing history entry for same id, or prepend a new one
    const existing = history.findIndex((h) => h.id === item.id);
    if (existing !== -1) {
      history.splice(existing, 1);
    }
    history.unshift({ ...item, checked: false });
  }
}

function matchesStore(item: GroceryItem, store: GroceryStore): boolean {
  return resolveGroceryStore(item.store) === store;
}

export function applyGroceryMutation(
  data: GroceryList,
  action: GroceryAction,
  payload: GroceryMutationPayload,
): GroceryList {
  const items = Array.isArray(data.items) ? [...data.items] : [];
  const shoppingBag = Array.isArray(data.shoppingBag) ? [...data.shoppingBag] : [];
  const history = Array.isArray(data.history) ? [...data.history] : [];
  const now = new Date().toISOString();

  switch (action) {
    case "add": {
      const item = payload as GroceryItem;
      if (!item.id || !item.name) {
        throw new Error("Add requires id and name");
      }
      if (item.sourceItemId && items.some((i) => i.sourceItemId === item.sourceItemId)) {
        throw new Error("Item is already on the grocery list");
      }
      if (items.some((i) => i.id === item.id)) {
        throw new Error("Item already exists");
      }
      items.push({
        ...item,
        checked: item.checked ?? false,
        addedAt: item.addedAt ?? now,
        store: resolveGroceryStore(item.store),
      });
      break;
    }
    case "toggle": {
      const { id } = payload as Pick<GroceryItem, "id">;
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error("Item not found");
      items[idx] = { ...items[idx], checked: !items[idx].checked };
      break;
    }
    case "delete": {
      const { id } = payload as Pick<GroceryItem, "id">;
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error("Item not found");
      addToHistory(history, items[idx]);
      items.splice(idx, 1);
      break;
    }
    case "clearChecked": {
      const storeFilter = (payload as { store?: GroceryStore }).store;
      const shouldClear = (i: GroceryItem) =>
        i.checked && (storeFilter == null || matchesStore(i, storeFilter));
      const checked = items.filter(shouldClear);
      if (checked.length === 0) {
        throw new Error("No checked items to clear");
      }
      addToHistory(history, ...checked);
      items.length = 0;
      items.push(...data.items.filter((i) => !shouldClear(i)));
      break;
    }
    case "checkInBag": {
      const storeFilter = (payload as { store?: GroceryStore }).store;
      const shouldCheckIn = (i: GroceryItem) =>
        i.checked && (storeFilter == null || matchesStore(i, storeFilter));
      const checkedItems = items.filter(shouldCheckIn);
      if (checkedItems.length === 0) {
        throw new Error("No checked items to check in");
      }
      const remaining = items.filter((i) => !shouldCheckIn(i));
      items.length = 0;
      items.push(...remaining);
      shoppingBag.push(...checkedItems.map((item) => ({ ...item, checked: false })));
      break;
    }
    case "removeBagItem": {
      const { id } = payload as Pick<GroceryItem, "id">;
      const idx = shoppingBag.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error("Bag item not found");
      addToHistory(history, shoppingBag[idx]);
      shoppingBag.splice(idx, 1);
      break;
    }
    case "restoreFromHistory": {
      const { id } = payload as Pick<GroceryItem, "id">;
      const idx = history.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error("History item not found");
      const restored = history.splice(idx, 1)[0];
      items.push({
        ...restored,
        id: crypto.randomUUID(),
        checked: false,
        addedAt: now,
        store: resolveGroceryStore(restored.store),
      });
      break;
    }
    case "setStore": {
      const { id, store } = payload as Pick<GroceryItem, "id" | "store">;
      if (!id || !store) {
        throw new Error("setStore requires id and store");
      }
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error("Item not found");
      items[idx] = { ...items[idx], store };
      break;
    }
    default:
      throw new Error(`Unknown action: ${action}`);
  }

  return {
    ...data,
    version: data.version ?? 1,
    updatedAt: now,
    items,
    shoppingBag,
    history,
  };
}

export function groceryItemFromInventory(item: {
  id: string;
  name: string;
  quantity?: number;
  unit?: string;
  store?: GroceryStore;
}): GroceryItem {
  return createGroceryItem({
    name: item.name,
    sourceItemId: item.id,
    quantity: item.quantity,
    unit: item.unit,
    store: item.store,
  });
}

export function createGroceryItem(item: {
  name: string;
  sourceItemId?: string;
  quantity?: number;
  unit?: string;
  store?: GroceryStore;
}): GroceryItem {
  return {
    id: crypto.randomUUID(),
    name: item.name,
    sourceItemId: item.sourceItemId,
    quantity: item.quantity,
    unit: item.unit,
    store: resolveGroceryStore(item.store),
    checked: false,
    addedAt: new Date().toISOString(),
  };
}

export { DEFAULT_GROCERY_STORE };

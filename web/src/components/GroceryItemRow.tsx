import type { ChangeEvent } from "react";
import type { GroceryItem, GroceryStore } from "../types/grocery";
import {
  GROCERY_STORE_LABELS,
  GROCERY_STORES,
  resolveGroceryStore,
} from "../utils/grocery-stores";

interface GroceryItemRowProps {
  item: GroceryItem;
  onToggle: (item: GroceryItem) => void;
  onSetStore: (item: GroceryItem, store: GroceryStore) => void;
}

export function GroceryItemRow({ item, onToggle, onSetStore }: GroceryItemRowProps) {
  const qty =
    item.quantity != null
      ? `${item.quantity}${item.unit ? ` ${item.unit}` : ""}`
      : null;
  const store = resolveGroceryStore(item.store);

  function handleStoreChange(e: ChangeEvent<HTMLSelectElement>) {
    e.stopPropagation();
    const next = e.target.value as GroceryStore;
    if (next === store) return;
    onSetStore(item, next);
  }

  return (
    <label className={`grocery-row ${item.checked ? "grocery-row-checked" : ""}`}>
      <input
        type="checkbox"
        checked={item.checked}
        onChange={() => onToggle(item)}
        className="grocery-checkbox"
      />
      <span className="grocery-row-text">
        <span className="grocery-row-name">{item.name}</span>
        {qty && <span className="grocery-row-meta">{qty}</span>}
      </span>
      <select
        className="grocery-store-select"
        value={store}
        aria-label={`Store for ${item.name}`}
        onClick={(e) => e.stopPropagation()}
        onChange={handleStoreChange}
      >
        {GROCERY_STORES.map((s) => (
          <option key={s} value={s}>
            {GROCERY_STORE_LABELS[s]}
          </option>
        ))}
      </select>
    </label>
  );
}

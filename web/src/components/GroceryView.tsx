import { useEffect, useState } from "react";
import type { GroceryItem, GroceryList, GroceryStore } from "../types/grocery";
import {
  DEFAULT_GROCERY_STORE,
  GROCERY_STORE_LABELS,
  GROCERY_STORES,
  isGroceryStore,
  resolveGroceryStore,
} from "../utils/grocery-stores";
import { GroceryItemRow } from "./GroceryItemRow";

const STORE_FILTER_KEY = "grocery-store-filter";

function readStoredStore(): GroceryStore {
  try {
    const saved = localStorage.getItem(STORE_FILTER_KEY);
    if (saved && isGroceryStore(saved)) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_GROCERY_STORE;
}

interface GroceryViewProps {
  grocery: GroceryList | null;
  loading: boolean;
  onToggle: (item: GroceryItem) => void;
  onClearChecked: (store: GroceryStore) => void;
  onCheckInBag: (store: GroceryStore) => void;
  onRestoreFromHistory: (item: GroceryItem) => void;
  onSetStore: (item: GroceryItem, store: GroceryStore) => void;
}

export function GroceryView({
  grocery,
  loading,
  onToggle,
  onClearChecked,
  onCheckInBag,
  onRestoreFromHistory,
  onSetStore,
}: GroceryViewProps) {
  const [selectedStore, setSelectedStore] = useState<GroceryStore>(readStoredStore);
  const allItems = grocery?.items ?? [];
  const allHistory = grocery?.history ?? [];
  const items = allItems.filter((i) => resolveGroceryStore(i.store) === selectedStore);
  const history = allHistory.filter((i) => resolveGroceryStore(i.store) === selectedStore);
  const checkedCount = items.filter((i) => i.checked).length;
  const unchecked = items.filter((i) => !i.checked);
  const checkedOnly = items.filter((i) => i.checked);
  const storeLabel = GROCERY_STORE_LABELS[selectedStore];

  useEffect(() => {
    try {
      localStorage.setItem(STORE_FILTER_KEY, selectedStore);
    } catch {
      // ignore
    }
  }, [selectedStore]);

  if (loading) {
    return <p className="state-message">Loading grocery list…</p>;
  }

  const storePicker = (
    <div className="grocery-store-picker" role="tablist" aria-label="Store">
      {GROCERY_STORES.map((store) => (
        <button
          key={store}
          type="button"
          role="tab"
          aria-selected={store === selectedStore}
          className={`grocery-store-chip${store === selectedStore ? " grocery-store-chip-active" : ""}`}
          onClick={() => setSelectedStore(store)}
        >
          {GROCERY_STORE_LABELS[store]}
        </button>
      ))}
    </div>
  );

  if (allItems.length === 0 && allHistory.length === 0) {
    return (
      <div className="grocery-view">
        {storePicker}
        <p className="state-message state-empty">
          Nothing on the list yet — tap Add item below or Buy on a fridge item.
        </p>
      </div>
    );
  }

  return (
    <div className="grocery-view">
      {storePicker}
      {items.length === 0 && history.length === 0 && (
        <p className="state-message state-empty">
          Nothing for {storeLabel} — switch stores or add an item.
        </p>
      )}
      {unchecked.length > 0 && (
        <ul className="item-list grocery-list">
          {unchecked.map((item) => (
            <li key={item.id}>
              <GroceryItemRow item={item} onToggle={onToggle} onSetStore={onSetStore} />
            </li>
          ))}
        </ul>
      )}
      {checkedOnly.length > 0 && (
        <>
          <p className="grocery-section-label">Checked off</p>
          <ul className="item-list grocery-list">
            {checkedOnly.map((item) => (
              <li key={item.id}>
                <GroceryItemRow item={item} onToggle={onToggle} onSetStore={onSetStore} />
              </li>
            ))}
          </ul>
        </>
      )}
      {checkedCount > 0 && (
        <div className="grocery-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onCheckInBag(selectedStore)}
          >
            Check in bag ({checkedCount})
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-clear-checked"
            onClick={() => onClearChecked(selectedStore)}
          >
            Clear checked ({checkedCount})
          </button>
        </div>
      )}
      {history.length > 0 && (
        <>
          <p className="grocery-section-label">Past items</p>
          <ul className="item-list grocery-list">
            {history.map((item) => (
              <li key={item.id}>
                <div className="grocery-row grocery-row-history">
                  <span className="grocery-row-text">
                    <span className="grocery-row-name">{item.name}</span>
                    {item.quantity != null && (
                      <span className="grocery-row-meta">
                        {item.quantity}
                        {item.unit ? ` ${item.unit}` : ""}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="btn btn-restore"
                    onClick={() => onRestoreFromHistory(item)}
                    aria-label={`Add ${item.name} back to list`}
                  >
                    + Add back
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

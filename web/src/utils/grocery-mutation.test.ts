import { describe, expect, it } from "vitest";
import type { GroceryList } from "../types/grocery";
import { applyGroceryMutation, createGroceryItem } from "./grocery-mutation";
import { DEFAULT_GROCERY_STORE } from "./grocery-stores";

function emptyList(): GroceryList {
  return {
    version: 1,
    updatedAt: "2026-01-01T00:00:00.000Z",
    items: [],
    shoppingBag: [],
    history: [],
  };
}

describe("createGroceryItem", () => {
  it("defaults store to Whole Foods", () => {
    const item = createGroceryItem({ name: "Milk" });
    expect(item.store).toBe(DEFAULT_GROCERY_STORE);
    expect(item.store).toBe("whole-foods");
  });

  it("preserves an explicit store", () => {
    const item = createGroceryItem({ name: "Paper towels", store: "target" });
    expect(item.store).toBe("target");
  });
});

describe("applyGroceryMutation store handling", () => {
  it("defaults missing store on add", () => {
    const entry = {
      id: "a1",
      name: "Eggs",
      checked: false,
      addedAt: "2026-01-01T00:00:00.000Z",
    };
    const next = applyGroceryMutation(emptyList(), "add", entry);
    expect(next.items[0].store).toBe("whole-foods");
  });

  it("setStore updates an item store", () => {
    const withItem = applyGroceryMutation(
      emptyList(),
      "add",
      createGroceryItem({ name: "Butter", store: "whole-foods" }),
    );
    const id = withItem.items[0].id;
    const next = applyGroceryMutation(withItem, "setStore", { id, store: "safeway" });
    expect(next.items[0].store).toBe("safeway");
  });

  it("restoreFromHistory defaults missing store to Whole Foods", () => {
    const list: GroceryList = {
      ...emptyList(),
      history: [
        {
          id: "h1",
          name: "Yogurt",
          checked: false,
          addedAt: "2025-12-01T00:00:00.000Z",
        },
      ],
    };
    const next = applyGroceryMutation(list, "restoreFromHistory", { id: "h1" });
    expect(next.items).toHaveLength(1);
    expect(next.items[0].store).toBe("whole-foods");
    expect(next.history ?? []).toHaveLength(0);
  });

  it("clearChecked with store only clears that store", () => {
    const base = emptyList();
    const wf = createGroceryItem({ name: "Kale", store: "whole-foods" });
    const target = createGroceryItem({ name: "Soap", store: "target" });
    let list = applyGroceryMutation(base, "add", wf);
    list = applyGroceryMutation(list, "add", target);
    list = applyGroceryMutation(list, "toggle", { id: wf.id });
    list = applyGroceryMutation(list, "toggle", { id: target.id });

    const next = applyGroceryMutation(list, "clearChecked", { store: "whole-foods" });
    expect(next.items).toHaveLength(1);
    expect(next.items[0].id).toBe(target.id);
    expect(next.items[0].checked).toBe(true);
    expect(next.history?.some((h) => h.id === wf.id)).toBe(true);
  });
});

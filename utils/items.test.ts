import { describe, expect, it } from "vitest";
import { filterItems, toShopItems, type RawItem } from "./items";

const item = (dname: string, cost: number, extra: Partial<RawItem> = {}): RawItem => ({
  id: 1,
  img: "",
  dname,
  cost,
  qual: "component",
  ...extra,
});

const raw: Record<string, RawItem> = {
  branches: item("Iron Branch", 55),
  magic_stick: item("Magic Stick", 200),
  magic_wand: item("Magic Wand", 460, {
    components: ["magic_stick", "branches", "branches"],
    attrib: [{ key: "bonus_all_stats", display: "+ {value} All Attributes", value: "3" }],
  }),
  recipe_magic_wand: item("Magic Wand Recipe", 150),
  travel_boots: item("Boots of Travel", 2500),
  travel_boots_2: item("Boots of Travel 2", 4500, {
    components: ["travel_boots", "recipe_travel_boots"],
  }),
  recipe_travel_boots: item("Boots of Travel Recipe", 2000),
  dagon: item("Dagon", 3000),
  dagon_2: item("Dagon", 4100),
  recipe_dagon: item("Dagon Recipe", 1100),
  wizard_hat: item("Wizard Hat", 250, { qual: undefined }),
  hat_thing: item("Hat Thing", 500, { components: ["wizard_hat", ""] }),
  trident: item("Trident", 6001, { qual: undefined, components: ["branches"] }),
  recipe_trident: item("Trident Recipe", 1),
  neutral: item("Neutral", 0, { qual: undefined }),
  token: item("Token", 100, { qual: undefined }),
  cheese: item("Cheese", 1000),
  recipe_nameless: { id: 2, img: "", cost: 420 },
};

const items = toShopItems(raw);
const get = (key: string) => items.find((entry) => entry.key === key)!;

describe("toShopItems", () => {
  it("drops recipes, free, unsold and unpriced entries", () => {
    expect(items.map((entry) => entry.key).sort()).toEqual([
      "branches",
      "dagon",
      "dagon_2",
      "hat_thing",
      "magic_stick",
      "magic_wand",
      "travel_boots",
      "travel_boots_2",
      "wizard_hat",
    ]);
  });

  it("finds the recipe cost however the data expresses it", () => {
    expect(get("magic_wand").recipeCost).toBe(150);
    expect(get("magic_wand").components).toEqual(["magic_stick", "branches", "branches"]);
    expect(get("travel_boots_2")).toMatchObject({
      components: ["travel_boots"],
      recipeCost: 2000,
    });
    expect(get("dagon_2")).toMatchObject({ components: ["dagon"], recipeCost: 1100 });
    // the base item is built from nothing here, so its recipe is not shown
    expect(get("travel_boots").recipeCost).toBe(0);
    expect(get("hat_thing")).toMatchObject({ components: ["wizard_hat"], recipeCost: 0 });
  });

  it("lists each upgrade once", () => {
    expect(get("branches").buildsInto).toEqual(["magic_wand"]);
    expect(get("dagon").buildsInto).toEqual(["dagon_2"]);
  });
});

describe("filterItems", () => {
  it("filters by stat and search, and sorts", () => {
    expect(filterItems(items, { stat: "agi" }).map((entry) => entry.key)).toEqual(["magic_wand"]);
    expect(
      filterItems(items, { query: "magic-", sort: "cost-desc" }).map((entry) => entry.key)
    ).toEqual(["magic_wand", "magic_stick"]);
  });
});

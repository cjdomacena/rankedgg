import { describe, expect, it } from "vitest";
import { getItemTooltip } from "./data";

describe("getItemTooltip", () => {
  it("keeps recipe cost and item parts, and formats stats", () => {
    expect(getItemTooltip("a", { a: { id: 1, dname: "A", cost: 30, components: ["b"], attrib: [{ key: "x", display: "+ {value} Strength", value: "10" }] }, b: { id: 2, dname: "B", cost: 20 }, recipe_a: { id: 3, dname: "Recipe", cost: 10 } })).toMatchObject({ name: "A", attributes: ["+ 10 Strength"], parts: [{ key: "b", cost: 20 }, { key: "recipe_a", recipe: true, cost: 10 }] });
  });
});

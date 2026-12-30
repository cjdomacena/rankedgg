import { describe, expect, it } from "vitest";
import { searchHeroes } from "./heroSearch";

describe("searchHeroes", () => {
  it("matches localized names without punctuation or spacing and internal hero names", () => {
    expect(searchHeroes("anti mage")[0]).toMatchObject({ id: 1, localized_name: "Anti-Mage" });
    expect(searchHeroes("antimage")[0]).toMatchObject({ id: 1 });
    expect(searchHeroes("nevermore")[0]).toMatchObject({ id: 11, localized_name: "Shadow Fiend" });
  });

  it("prioritizes prefix matches and limits results", () => {
    const heroes = [
      { id: 1, name: "npc_dota_hero_a", localized_name: "Other Spirit", icon: "" },
      { id: 2, name: "npc_dota_hero_b", localized_name: "Spirit Breaker", icon: "" },
      ...Array.from({ length: 6 }, (_, index) => ({ id: index + 3, name: `npc_dota_hero_${index}`, localized_name: `Spirit ${index}`, icon: "" })),
    ];
    const result = searchHeroes("spirit", heroes);
    expect(result[0].localized_name).toMatch(/^Spirit/);
    expect(result.map((hero) => hero.id)).toContain(2);
    expect(result.map((hero) => hero.id).indexOf(2)).toBeLessThan(result.map((hero) => hero.id).indexOf(1));
    expect(result).toHaveLength(8);
    expect(searchHeroes("spirit", [...heroes, { id: 20, name: "npc_dota_hero_more", localized_name: "Spirit More", icon: "" }])).toHaveLength(8);
    expect(searchHeroes("s", heroes)).toEqual([]);
  });
});

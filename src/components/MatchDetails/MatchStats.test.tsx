import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MatchStats, { getMatchBars } from "./MatchStats";

describe("match stat bars", () => {
  it("uses hero names and team colors, keeping zero and missing values distinct", () => {
    const players = [
      { player_slot: 0, hero_id: 1, hero_damage: 100 },
      { player_slot: 128, hero_id: 2, hero_damage: 0 },
      { player_slot: 129, hero_damage: null },
    ];
    const heroes = { 1: { name: "npc_dota_hero_antimage", localized_name: "Anti-Mage" }, 2: { name: "npc_dota_hero_axe" } };
    expect(getMatchBars(players, "hero_damage", heroes)).toEqual([
      { id: "0", label: "Anti-Mage", value: 100, color: "#34d399", heroId: 1, player: undefined, stat: "Hero damage" },
      { id: "128", label: "axe", value: 0, color: "#f87171", heroId: 2, player: undefined, stat: "Hero damage" },
      { id: "129", label: "Player 3", value: null, color: "#f87171", heroId: null, player: undefined, stat: "Hero damage" },
    ]);
    expect(getMatchBars(players, "kills", heroes)).toEqual([]);
  });

  it("renders metric controls and an unavailable message without inventing stats", () => {
    const html = renderToStaticMarkup(<MatchStats players={[]} />);
    expect(html).toContain("Hero damage");
    expect(html).toContain("Net worth");
    expect(html).toContain("GPM");
    expect(html).toContain("Kills");
    expect(html).toContain("No hero damage data is available");
  });
});

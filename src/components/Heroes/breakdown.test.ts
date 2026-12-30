import { describe, expect, it } from "vitest";
import { getBreakdownHighlights } from "./breakdown";

describe("hero breakdown highlights", () => {
  it("uses win rate with a minimum sample and exact median benchmarks", () => {
    const matchups = [
      { hero_id: 1, games_played: 20, wins: 10 },
      { hero_id: 2, games_played: 30, wins: 21 },
      { hero_id: 3, games_played: 10, wins: 3 },
      { hero_id: 4, games_played: 1, wins: 1 },
    ];
    const result = getBreakdownHighlights(matchups, { gold_per_min: [{ percentile: 0.4, value: 500 }, { percentile: 0.5, value: 600 }], xp_per_min: [{ percentile: 0.4, value: 800 }] });
    expect(result.best?.hero_id).toBe(2);
    expect(result.worst?.hero_id).toBe(3);
    expect(result.gpm).toBe(600);
    expect(result.xpm).toBeUndefined();
  });

  it("does not duplicate a lone matchup or invent missing data", () => {
    expect(getBreakdownHighlights([{ hero_id: 1, games_played: 10, wins: 5 }])).toMatchObject({ best: { hero_id: 1 }, worst: undefined });
    expect(getBreakdownHighlights([])).toMatchObject({ best: undefined, worst: undefined, gpm: undefined });
  });
});

import { describe, expect, it } from "vitest";
import { toModeSplit, toTeammates, toTopHeroes } from "./data";

describe("player page data", () => {
  it("drops unplayed heroes and opponents-only peers", () => {
    expect(
      toTopHeroes([
        { hero_id: 1, games: 0, win: 0 },
        { hero_id: 2, games: 3, win: 1 },
      ])
    ).toEqual([{ heroId: 2, games: 3, wins: 1 }]);

    const peer = { avatarfull: null, with_win: 1, account_id: 1 };
    expect(
      toTeammates([
        { ...peer, personaname: "opponent", with_games: 0 },
        { ...peer, personaname: null, with_games: 9 },
        { ...peer, personaname: "persona", name: "Pro", with_games: 2 },
      ]).map((p) => p.name)
    ).toEqual(["Pro"]);
  });

  it("folds the rarest game modes into one slice", () => {
    const counts = Object.fromEntries(
      [6, 5, 4, 3, 2, 1].map((games) => [games, { games, win: 1 }])
    );
    const split = toModeSplit(counts, (id) => `mode ${id}`);
    expect(split.map((s) => s.games)).toEqual([6, 5, 4, 3, 3]);
    expect(split.at(-1)).toMatchObject({ label: "other", wins: 2 });
  });
});

import { describe, expect, it } from "vitest";
import {
  getHeadToHead,
  parseDraft,
  rankSuggestions,
  serializeDraft,
} from "./draft";

const ids = new Set([1, 2, 3, 4, 5, 6, 7, 8]);
const parse = (query: string) => parseDraft(new URLSearchParams(query), ids);

describe("parseDraft", () => {
  it("drops unknown, malformed and duplicate ids and caps teams at five", () => {
    const draft = parse("allies=1.1.99.abc.2.3.4.5.6&enemies=2.6.7.1e0.");

    expect(draft.allies).toEqual([1, 2, 3, 4, 5]);
    expect(draft.enemies).toEqual([6, 7]);
  });

  it("keeps lanes only for picked heroes, one lane each", () => {
    const draft = parse("allies=1&enemies=2&top=1.3&mid=1.2&side=nope");

    expect(draft.lanes).toEqual({ 1: "top", 2: "mid" });
    expect(draft.side).toBe("radiant");
  });

  it("round trips through serializeDraft", () => {
    const query = "allies=1.2&enemies=3&mid=3&roam=2&side=dire";

    expect(serializeDraft(parse(query)).toString()).toBe(query);
  });
});

describe("scoring", () => {
  // wins belong to the enemy: hero 1 won 75 of 100, hero 2 won 1 of 1
  const enemies = [
    {
      id: 8,
      matchups: [
        { hero_id: 1, games_played: 100, wins: 25 },
        { hero_id: 2, games_played: 1, wins: 0 },
      ],
    },
  ];
  const heroes = [1, 2, 3, 8].map((id) => ({ id, winRate: 50 }));

  it("inverts the enemy's wins and shrinks small samples", () => {
    const ranked = rankSuggestions(heroes, new Set([8]), enemies);

    expect(ranked.map((entry) => entry.hero.id)).toEqual([1, 2, 3]);
    expect(ranked[0].matchupRate).toBeCloseTo(85 / 120);
    expect(ranked[0].score).toBeCloseTo(0.7 * (85 / 120) + 0.3 * 0.5);
    expect(ranked[1].matchupRate).toBeCloseTo(11 / 21);
    expect(ranked[2].matchupRate).toBe(0.5);
  });

  it("falls back to public win rate without enemies", () => {
    const ranked = rankSuggestions(
      [
        { id: 1, winRate: 48 },
        { id: 2, winRate: 53 },
        { id: 3, winRate: null },
      ],
      new Set(),
      []
    );

    expect(ranked.map((entry) => entry.hero.id)).toEqual([2, 1]);
  });

  it("totals the head to head from your side", () => {
    const record = getHeadToHead([1, 2, 3], enemies);

    expect(record).toMatchObject({ wins: 76, games: 101 });
  });
});

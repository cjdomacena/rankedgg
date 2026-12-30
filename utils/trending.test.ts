import { describe, expect, it } from "vitest";
import { getRankStats, type TTrendingHero } from "./trending";

const hero = (id: number, picks: number[], wins: number[]): TTrendingHero => ({
  id,
  name: `hero ${id}`,
  img: "",
  picks,
  wins,
  proPick: 0,
  proWin: 0,
  proBan: 0,
});

describe("getRankStats", () => {
  const heroes = [
    hero(1, [10, 30, 0, 0, 0, 0, 0, 0], [8, 6, 0, 0, 0, 0, 0, 0]),
    hero(2, [90, 70, 0, 0, 0, 0, 0, 0], [45, 35, 0, 0, 0, 0, 0, 0]),
  ];

  it("combines selected brackets by games played, not by averaging", () => {
    expect(getRankStats(heroes, [1, 2])[0]).toMatchObject({
      matches: 40,
      winRate: 35,
      pickRate: 200,
    });
    expect(getRankStats(heroes, [1])[0].winRate).toBe(80);
  });

  it("uses every bracket when none is selected and tolerates empty ones", () => {
    expect(getRankStats(heroes, [])[0].matches).toBe(40);
    expect(getRankStats(heroes, [8])[0]).toMatchObject({
      winRate: 0,
      pickRate: 0,
    });
  });
});

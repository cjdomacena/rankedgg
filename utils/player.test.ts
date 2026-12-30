import { describe, expect, it } from "vitest";
import {
  getAverages,
  getRankMedal,
  isWin,
  parseSearch,
  type TRecentPlayerMatch,
} from "./player";

describe("parseSearch", () => {
  it("treats a plain number as both a match and an account id", () => {
    expect(parseSearch(" 105248644 ")).toEqual({
      type: "id",
      matchId: "105248644",
      accountId: "105248644",
    });
  });

  it("offers only a match for numbers too large to be an account", () => {
    expect(parseSearch("9178889034")).toMatchObject({ accountId: null });
  });

  it("converts a SteamID64 without losing precision", () => {
    expect(parseSearch("76561198065514372")).toEqual({
      type: "steam",
      accountId: "105248644",
    });
  });

  it("treats other text as a name and ignores blank or zero input", () => {
    expect(parseSearch("Miracle-")?.type).toBe("name");
    expect(parseSearch("  ")).toBeNull();
    expect(parseSearch("0")).toBeNull();
  });
});

describe("player stats", () => {
  it("reads medal and stars, with no stars for Immortal", () => {
    expect(getRankMedal(54)?.label).toBe("Legend 4");
    expect(getRankMedal(80)?.label).toBe("Immortal");
    expect(getRankMedal(null)).toBeNull();
  });

  it("counts dire wins and averages KDA without dividing by zero", () => {
    const match = {
      player_slot: 130,
      radiant_win: false,
      kills: 4,
      deaths: 0,
      assists: 6,
    } as TRecentPlayerMatch;
    expect(isWin(match)).toBe(true);
    expect(getAverages([match])).toMatchObject({ wins: 1, kda: 10 });
    expect(getAverages([])).toMatchObject({ matches: 0, kda: 0, gpm: 0 });
  });
});

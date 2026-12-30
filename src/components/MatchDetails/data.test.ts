import { describe, expect, it } from "vitest";
import { getHighlight, getPlayerAdvantage, getPlayerItems, getTeamAdvantage, getTeams, hasMatchEnded, hasPlayerStats, isMatchParsed } from "./data";

describe("match details data", () => {
  it("derives teams from explicit side or slot, including Dire slots 128–132", () => {
    expect(getTeams([{ player_slot: 0 }, { player_slot: 4 }, { player_slot: 128 }, { player_slot: 132 }, { isRadiant: false, player_slot: 0 }, { isRadiant: true, player_slot: 128 }, {}])).toEqual({
      radiant: [{ player_slot: 0 }, { player_slot: 4 }, { isRadiant: true, player_slot: 128 }],
      dire: [{ player_slot: 128 }, { player_slot: 132 }, { isRadiant: false, player_slot: 0 }],
    });
  });

  it("treats zero scores and chart points as real data and chart series independently", () => {
    expect(getTeamAdvantage({ radiant_gold_adv: [0] }, "gold")).toEqual([0]);
    expect(getTeamAdvantage({ radiant_gold_adv: [0] }, "xp")).toBeNull();
    expect(getTeamAdvantage({ radiant_xp_adv: [0, -5] }, "xp")).toEqual([0, -5]);
    expect(getTeamAdvantage({ radiant_gold_adv: [] }, "gold")).toBeNull();
    expect(isMatchParsed({ radiant_score: 0, dire_score: 0, radiant_gold_adv: [0] })).toBe(true);
  });

  it("normalizes player charts independently without inventing missing points", () => {
    expect(getPlayerAdvantage([{ gold_t: [] }, { gold_t: [0, 5] }, {}], "gold")).toEqual({
      players: [{ gold_t: [null, null] }, { gold_t: [0, 5] }, { gold_t: [null, null] }],
    });
    expect(getPlayerAdvantage([{ gold_t: [0] }], "xp")).toBeNull();
  });

  it("does not turn an unparsed match with zero stats into parsed data", () => {
    const player = { hero_id: 0, kills: 0, deaths: 0, assists: 0, hero_damage: 0, gold_per_min: 0 };
    expect(hasPlayerStats([player])).toBe(false);
    expect(isMatchParsed({ od_data: { has_parsed: false }, players: [player] })).toBe(false);
    expect(isMatchParsed({ od_data: { has_parsed: true } })).toBe(true);
    expect(hasMatchEnded({ duration: 0, radiant_score: 0, dire_score: 0, radiant_win: false })).toBe(false);
    expect(hasMatchEnded({ duration: 3600, radiant_score: 0, dire_score: 10, radiant_win: false })).toBe(true);
    expect(getTeamAdvantage({ radiant_gold_adv: [0, null, 500] }, "gold")).toEqual([0, null, 500]);
  });

  it("recognizes unparsed data and keeps real zero highlights and item slots", () => {
    expect(isMatchParsed({ players: [{ player_slot: 0 }] })).toBe(false);
    expect(isMatchParsed({ version: 0, radiant_score: 1 })).toBe(false);
    expect(getHighlight([{ kills: 0 }], "kills")).toEqual({ kills: 0 });
    expect(getPlayerItems({ item_0: 0, backpack_2: 42, item_neutral: 12 })).toEqual({ inventory: [0, undefined, undefined, undefined, undefined, undefined], backpack: [undefined, undefined, 42], neutral: 12 });
  });
});

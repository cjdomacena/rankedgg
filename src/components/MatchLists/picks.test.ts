import { describe, expect, it } from "vitest";
import { getMatchPicks } from "./picks";

describe("getMatchPicks", () => {
  it("reads player sides and de-duplicates picks from the draft", () => {
    expect(getMatchPicks({ players: [{ hero_id: 18, player_slot: 0 }, { hero_id: 114, isRadiant: false }], picks_bans: [{ hero_id: 18, is_pick: true, team: 0 }, { hero_id: 88, is_pick: true, team: 1 }, { hero_id: 1, is_pick: false, team: 1 }] })).toEqual({ radiant: [18], dire: [114, 88] });
  });
  it("ignores unknown and unpicked heroes", () => {
    expect(getMatchPicks({ players: [{ hero_id: 0, player_slot: 128 }], picks_bans: [{ hero_id: 1, is_pick: false, team: 0 }] })).toEqual({ radiant: [], dire: [] });
  });
});

import { describe, expect, it } from "vitest";
import { buildHeroGuide, fallbackHeroGuide, getSteamGuideUrl } from "./data";

const items = {
  tango: { id: 44, dname: "Tango", cost: 90 },
  boots: { id: 29, dname: "Boots of Speed", cost: 500 },
  bfury: { id: 145, dname: "Battle Fury", cost: 3900 },
  butterfly: { id: 139, dname: "Butterfly", cost: 5000 },
};
const ids = { 1: "first", 2: "second", 3: "special_bonus_test" };
const abilities = { first: { dname: "First" }, second: { dname: "Second" }, special_bonus_test: { dname: "Talent" } };
const hero = { abilities: ["first", "second"], talents: [{ name: "special_bonus_test", level: 1 }] };

describe("hero guides", () => {
  it("aggregates recent pro purchases, abilities and talents by lane", () => {
    const matches = [
      { match_id: 1, lane_role: 1, ability_upgrades_arr: [1, 2, 3], purchase_log: [{ key: "tango", time: -80 }, { key: "boots", time: 100 }, { key: "bfury", time: 700 }, { key: "butterfly", time: 1600 }] },
      { match_id: 2, lane_role: 1, ability_upgrades_arr: [1, 1], purchase_log: [{ key: "tango", time: -80 }, { key: "tango", time: -79 }, { key: "boots", time: 200 }] },
      { match_id: 3, lane_role: 2, ability_upgrades_arr: [2], purchase_log: [{ key: "boots", time: 100 }] },
    ];
    const guide = buildHeroGuide(matches, "1", items, ids, abilities, hero);
    expect(guide.matches).toBe(2);
    expect(guide.items.start[0]).toMatchObject({ key: "tango", count: 2, percent: 100 });
    expect(guide.items.early[0]).toMatchObject({ key: "boots", count: 2, percent: 100 });
    expect(guide.items.mid[0]).toMatchObject({ key: "bfury", percent: 50 });
    expect(guide.items.late[0]).toMatchObject({ key: "butterfly", percent: 50 });
    expect(guide.skills).toMatchObject([{ id: 1, key: "first", percent: 100 }, { id: 1, key: "first", percent: 50 }]);
    expect(guide.talents[0].choices[0]).toMatchObject({ id: 3, percent: 50 });
    expect(buildHeroGuide(matches, "2", items, ids, abilities, hero).matches).toBe(1);
    expect(buildHeroGuide(matches, "3", items, ids, abilities, hero).skills).toEqual([]);
  });

  it("falls back to global item popularity and links to Steam guides", () => {
    const guide = fallbackHeroGuide({ start_game_items: { 44: 10 } }, items);
    expect(guide.items.start[0]).toMatchObject({ key: "tango", count: 10 });
    expect(getSteamGuideUrl("Anti-Mage")).toContain("searchText=Anti-Mage");
    expect(getSteamGuideUrl()).toContain("requiredtags%5B%5D=english");
  });
});

import { describe, expect, it } from "vitest";
import { toAbilities, toTalentTiers } from "./data";

describe("toAbilities", () => {
  const all = {
    hook: { dname: "Hook", desc: "d", mc: "0", cd: ["10", "8"] },
    cancel: { dname: "Cancel", desc: "d", behavior: ["Hidden"] },
    innate: { dname: "Innate", desc: "d", behavior: "Hidden", is_innate: true },
    granted: { dname: "Granted", desc: "d", behavior: "Hidden" },
    generic_hidden: { behavior: "Hidden" },
  };

  it("drops hidden and nameless entries but keeps innates and Aghanim skills", () => {
    const result = toAbilities("npc_dota_hero_pudge", Object.keys(all), all, {
      has_shard: true,
      shard_skill_name: "Granted",
      shard_desc: "text",
      shard_new_skill: true,
    } as never);

    expect(result.map((a) => a.key)).toEqual(["hook", "innate", "granted"]);
    expect(result[0].manaCost).toBeUndefined();
    expect(result[0].cooldown).toBe("10 / 8");
    expect(result[2].shard).toEqual({ text: "text", granted: true });
  });
});

describe("toTalentTiers", () => {
  it("maps tiers to hero levels and ignores extra entries", () => {
    const talents = [
      { name: "a", level: 1 },
      { name: "b", level: 1 },
      { name: "a", level: 5 },
    ];

    expect(
      toTalentTiers(talents, { a: { dname: "A" }, b: { dname: "B" } })
    ).toEqual([{ level: 10, choices: ["A", "B"] }]);
  });
});

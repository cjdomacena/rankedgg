import { describe, expect, it } from "vitest";
import { getFightImpact, getObjectives, objectiveCounts } from "./objectives";

describe("match objectives", () => {
  it("reads sides from OpenDota team numbers and buildings", () => {
    const entries = getObjectives({ players: [{ player_slot: 128, name: "Dire player" }], objectives: [
      { time: 10, type: "building_kill", key: "npc_dota_goodguys_tower1_top", player_slot: 128 },
      { time: 20, type: "CHAT_MESSAGE_ROSHAN_KILL", team: 2 },
      { time: 0, type: "CHAT_MESSAGE_FIRSTBLOOD", player_slot: 128, victim_player_slot: 3 },
    ] });
    expect(entries[0]).toMatchObject({ kind: "first_blood", time: 0, side: "Dire" });
    expect(entries[1]).toMatchObject({ kind: "tower", side: "Dire", title: "Radiant T1 top tower destroyed" });
    expect(objectiveCounts(entries)).toMatchObject({ dire: { towers: 1 }, radiant: { roshan: 1 } });
  });
  it("marks own tower denials separately from opponent tower kills", () => {
    const entries = getObjectives({ players: [{ player_slot: 128, name: "Dire" }], objectives: [{ time: 10, type: "building_kill", key: "npc_dota_badguys_tower1_bot", player_slot: 128 }] });
    expect(entries[0].denied).toBe(true);
    expect(objectiveCounts(entries).dire.towers).toBe(0);
  });
  it("uses first blood time even without an objective entry", () => {
    expect(getObjectives({ first_blood_time: 0 })).toMatchObject([{ kind: "first_blood", time: 0 }]);
  });
  it("adds fight damage and healing without inventing missing values", () => {
    expect(getFightImpact([{ player_slot: 0 }], [{ players: [{ damage: 12, healing: 2, killed: { a: 2 } }] }, { players: [{ damage: 3, deaths: 1 }] }])[0]).toMatchObject({ damage: 15, healing: 2, kills: 2, deaths: 1, fights: 2 });
  });
});

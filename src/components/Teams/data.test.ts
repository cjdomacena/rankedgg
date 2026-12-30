import { describe, expect, it } from "vitest";
import type { TTeam } from "../../types";
import { isActiveTeam, rankTeams, selectTeams, teamWinRate } from "./data";

const team = (id: number, name: string, rating: number, wins = 3, losses = 1, last_match_time = 100): TTeam => ({ team_id: id, name, tag: `T${id}`, rating, wins, losses, last_match_time, logo_url: "" });

describe("team rankings", () => {
  it("ranks top 100 and preserves ranking when filtering and sorting", () => {
    const teams = rankTeams([team(2, "Beta", 100), team(1, "Alpha", 200), team(3, "Gamma", 50, 1, 3)]);
    expect(teams.map(({ rank }) => rank)).toEqual([1, 2, 3]);
    expect(selectTeams(teams, "beta", "rating", false).map(({ rank }) => rank)).toEqual([2]);
    expect(selectTeams(teams, "", "winrate", false).map(({ rank }) => rank)).toEqual([1, 2, 3]);
    expect(selectTeams(teams, "", "name", false).map(({ team }) => team.name)).toEqual(["Alpha", "Beta", "Gamma"]);
    expect(rankTeams(Array.from({ length: 105 }, (_, index) => team(index, `Team ${index}`, 105 - index)))).toHaveLength(100);
  });

  it("handles active filters, ID and tag search, and missing win rates", () => {
    const now = 10_000_000;
    const teams = rankTeams([team(1, "Alpha", 200, 0, 0, now), team(2, "Beta", 100, 3, 1, now - 61 * 86400)]);
    expect(selectTeams(teams, "t2", "rating", false)).toHaveLength(1);
    expect(selectTeams(teams, "2", "rating", false)).toHaveLength(1);
    expect(selectTeams(teams, "", "rating", true, now).map(({ rank }) => rank)).toEqual([1]);
    expect(isActiveTeam(teams[0].team, now)).toBe(true);
    expect(teamWinRate(teams[0].team)).toBeNull();
    expect(teamWinRate(teams[1].team)).toBe(75);
  });

  it("keeps search results outside the top 100 and handles missing stats", () => {
    const result = selectTeams([{ team: { ...team(999, "Outside", 0), rating: null, wins: null, losses: null, last_match_time: null } }], "", "rating", false);
    expect(result).toHaveLength(1);
    expect(result[0].rank).toBeUndefined();
    expect(teamWinRate(result[0].team)).toBeNull();
    expect(isActiveTeam(result[0].team)).toBe(false);
  });
});

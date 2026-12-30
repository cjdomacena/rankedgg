import { describe, expect, it } from "vitest";
import { filterPro, filterPublic, getLeagues, getPublicModes, getRank, sortMatches } from "./data";
import type { TProMatch, TPublicMatches } from "../../types";

const publicMatch = (overrides: Partial<TPublicMatches> = {}): TPublicMatches => ({
  match_id: 123, match_seq_num: 1, radiant_win: true, start_time: 10, duration: 0,
  lobby_type: 0, game_mode: 19, avg_rank_tier: 85, num_rank_tier: 1, cluster: 1,
  radiant_team: [], dire_team: [0], ...overrides,
});

const proMatch = (overrides: Partial<TProMatch> = {}): TProMatch => ({
  match_id: 123, radiant_team_id: 1, dire_team_id: 2, radiant_name: "Team Spirit",
  dire_name: "Liquid", leagueid: 3, league_name: "The International", series_id: 1,
  series_type: 1, radiant_score: 25, dire_score: 10, radiant_win: true, start_time: 10,
  duration: 0, ...overrides,
});

describe("match list data", () => {
  it("reads medal tens digits and handles uncalibrated and unknown ranks", () => {
    expect(getRank(85)).toEqual({ medal: 8, name: "Immortal" });
    expect(getRank(19)).toEqual({ medal: 1, name: "Herald" });
    expect(getRank(null).name).toBe("Uncalibrated / N/A");
    expect(getRank(99).name).toBe("Uncalibrated / N/A");
    expect(filterPublic([publicMatch(), publicMatch({ match_id: 2, avg_rank_tier: null })], "", "unknown", "")).toHaveLength(1);
    expect(filterPublic([publicMatch()], "", "8", "19")).toHaveLength(1);
  });

  it("filters public matches by ID and available game modes", () => {
    const matches = [publicMatch(), publicMatch({ match_id: 456, game_mode: 13 }), publicMatch({ match_id: 789, game_mode: 1 })];
    expect(filterPublic(matches, " 45 ", "", "").map((match) => match.match_id)).toEqual([456]);
    expect(getPublicModes(matches)).toEqual([1, 19, 13]);
    expect(getPublicModes([])).toEqual([1, 19, 13]);
    expect(filterPublic(matches, "", "", "13")).toHaveLength(1);
  });

  it("searches pro IDs, either team and league without case sensitivity", () => {
    const matches = [proMatch(), proMatch({ match_id: 456, league_name: "", radiant_name: "Another", dire_name: "Other" })];
    expect(filterPro(matches, " SPIRIT ", "").map((match) => match.match_id)).toEqual([123]);
    expect(filterPro(matches, "liquid", "").map((match) => match.match_id)).toEqual([123]);
    expect(filterPro(matches, "international", "").map((match) => match.match_id)).toEqual([123]);
    expect(filterPro(matches, "456", "").map((match) => match.match_id)).toEqual([456]);
    expect(filterPro(matches, "", "unknown").map((match) => match.match_id)).toEqual([456]);
    expect(getLeagues(matches)).toEqual(["The International"]);
  });

  it("sorts latest by default and supports duration without mutating input", () => {
    const matches = [publicMatch({ match_id: 1, start_time: 10, duration: 120 }), publicMatch({ match_id: 2, start_time: 20, duration: 0 }), publicMatch({ match_id: 3, start_time: 10, duration: 60 })];
    expect(sortMatches(matches, "latest").map((match) => match.match_id)).toEqual([2, 3, 1]);
    expect(sortMatches(matches, "duration-desc").map((match) => match.match_id)).toEqual([1, 3, 2]);
    expect(sortMatches(matches, "duration-asc").map((match) => match.match_id)).toEqual([2, 3, 1]);
    expect(matches[0].match_id).toBe(1);
  });
});

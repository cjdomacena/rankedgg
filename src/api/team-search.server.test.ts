import { describe, expect, it, vi } from "vitest";
import { buildTeamSearchSql, getTeamSearchQuery, searchTeams } from "./team-search.server";
import { getOpenDota } from "./opendota.server";

vi.mock("./opendota.server", () => ({ getOpenDota: vi.fn() }));

describe("server-side team search", () => {
  it("searches names and tags across all teams and escapes SQL quotes", () => {
    const sql = buildTeamSearchSql("O'Brien");
    expect(sql).toContain("FROM teams t LEFT JOIN team_rating");
    expect(sql).toContain("strpos(lower(coalesce(t.name, '')), 'o''brien')");
    expect(sql).toContain("strpos(lower(coalesce(t.tag, '')), 'o''brien')");
    expect(sql).toContain("LIMIT 50");
    expect(sql).not.toContain("top 100");
  });

  it("supports exact team IDs and normalized names without wildcard injection", () => {
    expect(buildTeamSearchSql("2163")).toContain("t.team_id = 2163");
    expect(buildTeamSearchSql("Team-Liquid")).toContain("'teamliquid'");
    expect(buildTeamSearchSql("%")).not.toContain("LIKE");
    expect(getTeamSearchQuery("  Liquid  ")).toBe("Liquid");
  });

  it("returns explorer rows and surfaces upstream errors", async () => {
    vi.mocked(getOpenDota).mockResolvedValueOnce({ rows: [{ team_id: 2163, name: "Team Liquid" }] });
    expect(await searchTeams("Liquid")).toEqual([{ team_id: 2163, name: "Team Liquid" }]);
    vi.mocked(getOpenDota).mockResolvedValueOnce({ err: "unavailable" });
    await expect(searchTeams("Liquid")).rejects.toThrow("unavailable");
  });
});

import type { TTeam } from "../../types";
import type { TeamSearchResult } from "../../api/team-search.server";

export type TeamSort = "rating" | "winrate" | "recent" | "name";
export type TeamData = TTeam | TeamSearchResult;
export type RankedTeam = { team: TeamData; rank?: number };

export const teamName = (team: TeamData) => team.name?.trim() || team.tag?.trim() || `Team ${team.team_id}`;

export const teamWinRate = (team: TeamData) => {
  if (team.wins == null || team.losses == null) return null;
  const games = team.wins + team.losses;
  return games > 0 ? team.wins / games * 100 : null;
};

export const isActiveTeam = (team: TeamData, now = Date.now() / 1000) =>
  team.last_match_time != null && team.last_match_time > 0 && team.last_match_time >= now - 60 * 24 * 60 * 60;

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export const rankTeams = (teams: TTeam[]): RankedTeam[] => [...teams]
  .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.team_id - b.team_id)
  .slice(0, 100)
  .map((team, index) => ({ team, rank: index + 1 }));

export const selectTeams = (teams: RankedTeam[], search: string, sort: TeamSort, active: boolean, now?: number) => {
  const query = normalize(search);
  const result = teams.filter(({ team }) =>
    (!active || isActiveTeam(team, now)) &&
    (!query || [team.name, team.tag, String(team.team_id)].some((value) => normalize(value ?? "").includes(query)))
  );
  return result.sort((a, b) => {
    if (sort === "winrate") {
      const aRate = teamWinRate(a.team);
      const bRate = teamWinRate(b.team);
      if (aRate === null || bRate === null) return aRate === bRate ? 0 : aRate === null ? 1 : -1;
      return bRate - aRate || (a.rank ?? 101) - (b.rank ?? 101);
    }
    if (sort === "recent") return (b.team.last_match_time ?? 0) - (a.team.last_match_time ?? 0) || (a.rank ?? 101) - (b.rank ?? 101);
    if (sort === "name") return teamName(a.team).localeCompare(teamName(b.team)) || (a.rank ?? 101) - (b.rank ?? 101);
    return (b.team.rating ?? 0) - (a.team.rating ?? 0) || (a.rank ?? 101) - (b.rank ?? 101);
  });
};

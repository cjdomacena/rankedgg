import { getGameModeName } from "../../../utils";
import type { TProMatch, TPublicMatches } from "../../types";

export const RANKS = [
  "Herald", "Guardian", "Crusader", "Archon", "Legend", "Ancient", "Divine", "Immortal",
];

export const getRank = (tier: number | null | undefined) => {
  const medal = Math.floor((tier ?? 0) / 10);
  return { medal, name: RANKS[medal - 1] ?? "Uncalibrated / N/A" };
};

export type Sort = "latest" | "duration-desc" | "duration-asc";

export const sortMatches = <T extends { start_time: number; duration: number; match_id: number }>(
  matches: T[], sort: Sort,
) => [...matches].sort((a, b) => {
  if (sort === "duration-desc") return (b.duration ?? 0) - (a.duration ?? 0) || b.start_time - a.start_time;
  if (sort === "duration-asc") return (a.duration ?? 0) - (b.duration ?? 0) || b.start_time - a.start_time;
  return b.start_time - a.start_time || b.match_id - a.match_id;
});

export const normalizeSearch = (value: string) => value.trim().toLowerCase();

export const getPublicModes = (matches: TPublicMatches[]) =>
  [...new Set([1, 13, 19, ...matches.map((match) => match.game_mode)])].sort((a, b) =>
    getGameModeName(a).localeCompare(getGameModeName(b))
  );

export const filterPublic = (matches: TPublicMatches[], search: string, rank: string, mode: string) => {
  const query = normalizeSearch(search);
  return matches.filter((match) =>
    (!query || String(match.match_id).includes(query)) &&
    (!rank || (rank === "unknown" ? !RANKS[getRank(match.avg_rank_tier).medal - 1] : getRank(match.avg_rank_tier).medal === Number(rank))) &&
    (!mode || String(match.game_mode) === mode)
  );
};

export const getLeagues = (matches: TProMatch[]) =>
  [...new Set(matches.map((match) => match.league_name).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export const filterPro = (matches: TProMatch[], search: string, league: string) => {
  const query = normalizeSearch(search);
  return matches.filter((match) =>
    (!query || [match.match_id, match.radiant_name, match.dire_name, match.league_name]
      .some((value) => value != null && normalizeSearch(String(value)).includes(query))) &&
    (!league || (league === "unknown" ? !match.league_name : match.league_name === league))
  );
};

import { setHeroIcons } from "./../../utils/index";
import type { THero, TTeam } from "./../types/index";
import { useQuery } from "@tanstack/react-query";
import { ApiError, BASE_URL, fetchJson } from "./fetch";
import heroIndex from "../../data/hero-index.json";
import type { TeamSearchResult } from "./team-search.server";

export { ApiError };

const queryConfig = {
  refetchOnWindowFocus: false,
  staleTime: 15 * 60 * 1000, // 15 minutes
  gcTime: 15 * 60 * 1000,
  // retrying a 4xx (404, 429) only delays the error state or worsens rate limiting
  retry: (failureCount: number, error: Error) =>
    !(error instanceof ApiError && error.status < 500) && failureCount < 3,
};

type HeroConstants = Record<string, THero & { localized_name: string }>;

const initialHeroes: HeroConstants = Object.fromEntries(
  Object.values(heroIndex.heroes).map((hero) => [
    hero.id,
    { ...hero, primary_attr: hero.primary_attr as THero["primary_attr"] },
  ])
);

const heroesQuery = {
  ...queryConfig,
  queryKey: ["initialHeroes", heroIndex.patch],
  queryFn: async () => {
    setHeroIcons(initialHeroes);
    return initialHeroes;
  },
};

export const useInitialHeroes = (enabled = true) => {
  return useQuery({ ...heroesQuery, enabled });
};

export const useGetSingleMatch = (teamA: string, teamB: string) => {
  const teamAList = "teamA=" + teamA.split(",").join("&teamA=");
  const teamBList = "&teamB=" + teamB.split(",").join("&teamB=");
  const url = `${BASE_URL}/findMatches?${teamAList}${teamBList}`;
  const placeholderData = [
    {
      match_id: 6670102409,
      teama: [59, 6, 26, 81, 91],
      teamb: [57, 112, 18, 80, 61],
      teamawin: false,
      start_time: 1658322712,
    },
  ];

  return useQuery({
    ...queryConfig,
    queryKey: [teamAList, teamBList],
    queryFn: () => fetchJson(url),
    placeholderData,
  });
};

export const useGetPublicMatches = () => {
  return useQuery({
    ...queryConfig,
    queryKey: ["public_matches"],
    queryFn: () => fetchJson(`${BASE_URL}/publicMatches?mmr_descending=1`),
  });
};

export const useGetProMatches = () => {
  return useQuery({
    ...queryConfig,
    queryKey: ["proMatches"],
    queryFn: () => fetchJson(`${BASE_URL}/proMatches`),
  });
};

export const useGetMatch = (matchId: string | number, enabled = true) => {
  return useQuery({
    ...queryConfig,
    queryKey: [String(matchId)],
    queryFn: () => fetchJson(`${BASE_URL}/matches/${matchId}`),
    staleTime: 60 * 60 * 1000,
    enabled: enabled && Boolean(matchId),
  });
};

export const useGetTeamLogos = () =>
  useQuery({
    ...queryConfig,
    queryKey: ["teams"],
    queryFn: () => fetchJson<TTeam[]>(`${BASE_URL}/teams`),
    select: (teams) => Object.fromEntries(teams.filter((team) => team.logo_url).map((team) => [team.team_id, team.logo_url])),
  });

export const useGetTeams = () => {
  return useQuery({
    ...queryConfig,
    queryKey: ["teams"],
    queryFn: () => fetchJson<TTeam[]>(`${BASE_URL}/teams`),
  });
};

export const useTeamSearch = (query: string) => {
  const text = query.trim();
  return useQuery({
    queryKey: ["team-search", text],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/team-search?${new URLSearchParams({ q: text })}`, { signal });
      if (!response.ok) throw new ApiError(response.status);
      return (await response.json()) as TeamSearchResult[];
    },
    enabled: text.length >= 2 || /^\d$/.test(text),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
  });
};

export const useGetTeam = (id: number | string) => {
  return useQuery({
    ...queryConfig,
    queryKey: ["team", id],
    queryFn: () => fetchJson(`${BASE_URL}/teams/${id}`),
  });
};

export const useGetTeamHeroes = (id: number | string) => {
  return useQuery({
    ...queryConfig,
    queryKey: ["teamHeroes", id],
    queryFn: () => fetchJson(`${BASE_URL}/teams/${id}/heroes`),
  });
};

export const useGetPlayers = (id: number | string) => {
  return useQuery({
    ...queryConfig,
    queryKey: ["players", id],
    queryFn: () => fetchJson(`${BASE_URL}/teams/${id}/players`),
  });
};

export const useGetTeamMatches = (id: number | string) => {
  return useQuery({
    ...queryConfig,
    queryKey: ["team-matches", id],
    queryFn: () => fetchJson(`${BASE_URL}/teams/${id}/matches`),
    // the team page passes 0 until the team has loaded
    enabled: Number(id) > 0,
  });
};

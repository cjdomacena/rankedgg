import type { TTeam } from "../types";
import { getOpenDota } from "./opendota.server";

export type TeamSearchResult = Omit<TTeam, "rating" | "wins" | "losses" | "last_match_time"> & {
  rating: number | null;
  wins: number | null;
  losses: number | null;
  last_match_time: number | null;
};

const literal = (value: string) => `'${value.replace(/'/g, "''")}'`;
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export const getTeamSearchQuery = (query: string) => query.trim().slice(0, 80);

export const buildTeamSearchSql = (query: string) => {
  const text = getTeamSearchQuery(query);
  const id = /^\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null;
  const value = literal(text.toLowerCase());
  const normalized = literal(normalize(text));
  const condition = id !== null ? `t.team_id = ${id}` : `strpos(lower(coalesce(t.name, '')), ${value}) > 0 OR strpos(lower(coalesce(t.tag, '')), ${value}) > 0${normalize(text) ? ` OR strpos(regexp_replace(lower(coalesce(t.name, '')), '[^a-z0-9]', '', 'g'), ${normalized}) > 0 OR strpos(regexp_replace(lower(coalesce(t.tag, '')), '[^a-z0-9]', '', 'g'), ${normalized}) > 0` : ""}`;
  return `SELECT t.team_id, t.name, t.tag, t.logo_url, tr.rating, tr.wins, tr.losses, tr.last_match_time FROM teams t LEFT JOIN team_rating tr ON tr.team_id = t.team_id WHERE ${condition} ORDER BY CASE WHEN lower(t.name) = ${value} OR lower(t.tag) = ${value} THEN 0 ELSE 1 END, COALESCE(tr.rating, 0) DESC, t.name, t.team_id LIMIT 50`;
};

export const searchTeams = async (query: string): Promise<TeamSearchResult[]> => {
  const text = getTeamSearchQuery(query);
  if (!text) return [];
  const result = await getOpenDota<{ rows?: TeamSearchResult[]; err?: string | null }>(`/explorer?${new URLSearchParams({ sql: buildTeamSearchSql(text) })}`);
  if (result.err) throw new Error(result.err);
  if (!Array.isArray(result.rows)) throw new Error("OpenDota returned an invalid team search response");
  return result.rows;
};

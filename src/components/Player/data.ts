import type { TRecentPlayerMatch } from "../../../utils/player";

export type TWinLoss = { win: number; lose: number };

export type TPlayerHero = { hero_id: number; games: number; win: number };

export type TPeer = {
  account_id: number;
  personaname: string | null;
  name?: string | null;
  avatarfull: string | null;
  with_games: number;
  with_win: number;
};

type TCounts = Record<string, { games: number; win: number }>;
export type TPlayerCounts = { game_mode?: TCounts; lane_role?: TCounts };

export type TSplit = { id: string; label: string; games: number; wins: number };

export type THeroInfo = { name: string; icon: string };

const LIST_SIZE = 8;
const MODE_SLICES = 4;

const LANES: Record<string, string> = {
  "1": "Safe lane",
  "2": "Mid lane",
  "3": "Off lane",
  "4": "Jungle",
};

export const winRate = (wins: number, games: number) =>
  games ? Math.round((wins / games) * 1000) / 10 : 0;

export const formatNumber = (value: number) =>
  Math.round(value).toLocaleString("en-US");

export const toRecentMatches = (
  matches: TRecentPlayerMatch[]
): TRecentPlayerMatch[] =>
  matches.map((m) => ({
    match_id: m.match_id,
    player_slot: m.player_slot,
    radiant_win: m.radiant_win,
    hero_id: m.hero_id,
    start_time: m.start_time,
    duration: m.duration,
    game_mode: m.game_mode,
    kills: m.kills,
    deaths: m.deaths,
    assists: m.assists,
    gold_per_min: m.gold_per_min,
    xp_per_min: m.xp_per_min,
    last_hits: m.last_hits,
    hero_damage: m.hero_damage,
    lane_role: m.lane_role,
  }));

/** OpenDota lists every hero, including ones never played. */
export const toTopHeroes = (heroes: TPlayerHero[]) =>
  heroes
    .filter((h) => h.games > 0)
    .sort((a, b) => b.games - a.games)
    .slice(0, LIST_SIZE)
    .map((h) => ({ heroId: Number(h.hero_id), games: h.games, wins: h.win }));

/** Peers include opponents, so only those who have been teammates count. */
export const toTeammates = (peers: TPeer[]) =>
  peers
    .filter((p) => p.with_games > 0 && (p.name || p.personaname))
    .sort((a, b) => b.with_games - a.with_games)
    .slice(0, LIST_SIZE)
    .map((p) => ({
      accountId: p.account_id,
      name: (p.name || p.personaname) as string,
      avatar: p.avatarfull,
      games: p.with_games,
      wins: p.with_win,
    }));

/** Lane 0 is an unparsed match, so it is left out. */
export const toLaneSplit = (counts: TCounts = {}): TSplit[] =>
  Object.entries(LANES).flatMap(([id, label]) => {
    const lane = counts[id];
    return lane?.games
      ? [{ id, label, games: lane.games, wins: lane.win }]
      : [];
  });

export const toModeSplit = (
  counts: TCounts = {},
  getName: (id: string) => string
): TSplit[] => {
  const modes = Object.entries(counts)
    .filter(([, mode]) => mode.games > 0)
    .sort(([, a], [, b]) => b.games - a.games)
    .map(([id, mode]) => ({
      id,
      label: getName(id),
      games: mode.games,
      wins: mode.win,
    }));
  const rest = modes.slice(MODE_SLICES);
  // a lone leftover keeps its own name
  if (rest.length < 2) return modes;

  return [
    ...modes.slice(0, MODE_SLICES),
    rest.reduce(
      (other, mode) => ({
        ...other,
        games: other.games + mode.games,
        wins: other.wins + mode.wins,
      }),
      { id: "other", label: "other", games: 0, wins: 0 }
    ),
  ];
};

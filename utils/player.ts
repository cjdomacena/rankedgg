/** SteamID64 of account id 0; larger numbers typed into search are SteamID64s. */
const STEAM_ID_BASE = 76561197960265728n;
/** Account ids are unsigned 32-bit; current match ids are already larger. */
const MAX_ACCOUNT_ID = 0xffffffffn;

export type TSearchResult = {
  account_id: number;
  personaname: string;
  avatarfull: string | null;
  last_match_time?: string;
};

export type TSearchTarget =
  | { type: "name"; query: string }
  | { type: "id"; matchId: string; accountId: string | null }
  | { type: "steam"; accountId: string };

/** Decides what the text typed into search could refer to. */
export const parseSearch = (input: string): TSearchTarget | null => {
  const query = input.trim();
  if (!query) return null;
  if (/^\d+$/.test(query)) {
    const value = BigInt(query);
    if (value === 0n) return null;
    if (value > STEAM_ID_BASE) {
      const accountId = value - STEAM_ID_BASE;
      return accountId > MAX_ACCOUNT_ID
        ? null
        : { type: "steam", accountId: String(accountId) };
    }
    // match and account ids overlap, so the user picks
    return {
      type: "id",
      matchId: query,
      accountId: value > MAX_ACCOUNT_ID ? null : query,
    };
  }
  return { type: "name", query };
};

const MEDALS = [
  "Herald",
  "Guardian",
  "Crusader",
  "Archon",
  "Legend",
  "Ancient",
  "Divine",
  "Immortal",
];

/** rank_tier is two digits: medal (1-8) then stars (0-7). */
export const getRankMedal = (rankTier: number | null | undefined) => {
  if (!rankTier) return null;
  const medal = Math.floor(rankTier / 10);
  const name = MEDALS[medal - 1];
  if (!name) return null;
  const stars = medal === 8 ? 0 : rankTier % 10;
  return { medal, stars, label: stars ? `${name} ${stars}` : name };
};

export const isWin = (match: { player_slot: number; radiant_win: boolean }) =>
  match.player_slot < 128 === match.radiant_win;

export type TRecentPlayerMatch = {
  match_id: number;
  player_slot: number;
  radiant_win: boolean;
  hero_id: number;
  start_time: number;
  duration: number;
  game_mode: number;
  kills: number;
  deaths: number;
  assists: number;
  gold_per_min: number;
  xp_per_min: number;
  last_hits: number;
  hero_damage: number;
  lane_role: number | null;
};

export const getAverages = (matches: TRecentPlayerMatch[]) => {
  const count = matches.length;
  const mean = (pick: (match: TRecentPlayerMatch) => number) =>
    count ? matches.reduce((sum, m) => sum + (pick(m) || 0), 0) / count : 0;
  const kills = mean((m) => m.kills);
  const deaths = mean((m) => m.deaths);
  const assists = mean((m) => m.assists);

  return {
    matches: count,
    wins: matches.filter(isWin).length,
    kills,
    deaths,
    assists,
    kda: (kills + assists) / Math.max(deaths, 1),
    gpm: mean((m) => m.gold_per_min),
    xpm: mean((m) => m.xp_per_min),
    lastHits: mean((m) => m.last_hits),
    heroDamage: mean((m) => m.hero_damage),
  };
};

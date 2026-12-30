export type MatchPlayer = {
  account_id?: number | null;
  hero_id?: number | null;
  player_slot?: number | null;
  isRadiant?: boolean;
  name?: string | null;
  personaname?: string | null;
  kills?: number | null;
  deaths?: number | null;
  assists?: number | null;
  hero_damage?: number | null;
  net_worth?: number | null;
  gold_per_min?: number | null;
  xp_per_min?: number | null;
  tower_damage?: number | null;
  gold_spent?: number | null;
  obs_placed?: number | null;
  sen_placed?: number | null;
  observer_kills?: number | null;
  sentry_kills?: number | null;
  observer_uses?: number | null;
  sentry_uses?: number | null;
  obs_log?: WardLog[] | null;
  sen_log?: WardLog[] | null;
  teamfight_participation?: number | null;
  stuns?: number | null;
  hero_healing?: number | null;
  gold_t?: (number | null)[] | null;
  xp_t?: (number | null)[] | null;
  item_0?: number | null;
  item_1?: number | null;
  item_2?: number | null;
  item_3?: number | null;
  item_4?: number | null;
  item_5?: number | null;
  backpack_0?: number | null;
  backpack_1?: number | null;
  backpack_2?: number | null;
  item_neutral?: number | null;
};

export type WardLog = { time?: number; x?: number; y?: number };
export type MatchObjective = { time?: number; type?: string; team?: number; key?: string; slot?: number; player_slot?: number; victim_player_slot?: number; unit?: string };
export type FightPlayer = { deaths?: number; damage?: number; healing?: number; gold_delta?: number; xp_delta?: number; killed?: Record<string, number> };
export type MatchTeamfight = { start?: number; end?: number; deaths?: number; players?: FightPlayer[] };

type Team = { name?: string; tag?: string; logo_url?: string; team_id?: number };

export type MatchData = {
  match_id?: number;
  radiant_score?: number | null;
  dire_score?: number | null;
  radiant_win?: boolean | null;
  radiant_team?: Team | null;
  dire_team?: Team | null;
  radiant_team_id?: number | null;
  dire_team_id?: number | null;
  radiant_gold_adv?: (number | null)[] | null;
  radiant_xp_adv?: (number | null)[] | null;
  players?: MatchPlayer[] | null;
  replay_url?: string | null;
  league?: { name?: string; tier?: string } | null;
  game_mode?: number | null;
  start_time?: number | null;
  duration?: number | null;
  version?: number | null;
  first_blood_time?: number | null;
  objectives?: MatchObjective[] | null;
  teamfights?: MatchTeamfight[] | null;
  od_data?: { has_parsed?: boolean } | null;
};

export type MatchItem = {
  id: number; dname?: string; img?: string; cost?: number | null;
  attrib?: { key: string; display?: string; value?: string | number }[];
  abilities?: { type: string; title: string; description: string }[];
  components?: string[] | null; mc?: number | false; hc?: number | false; cd?: number | false;
  lore?: string; notes?: string;
};
export type MatchItems = Record<string, MatchItem>;
export type ChartType = "gold" | "xp";

export const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export const isRadiant = (player: MatchPlayer) =>
  typeof player.isRadiant === "boolean"
    ? player.isRadiant
    : isNumber(player.player_slot) && player.player_slot < 128;

const isDire = (player: MatchPlayer) =>
  typeof player.isRadiant === "boolean"
    ? !player.isRadiant
    : isNumber(player.player_slot) && player.player_slot >= 128;

export const getTeams = (players: MatchPlayer[] = []) => ({
  radiant: players.filter(isRadiant),
  dire: players.filter(isDire),
});

export const getPlayerName = (player: MatchPlayer) =>
  player.name || player.personaname || "Anonymous";

export const getTeamAdvantage = (match: MatchData, type: ChartType) => {
  const values = type === "gold" ? match.radiant_gold_adv : match.radiant_xp_adv;
  return Array.isArray(values) && values.some(isNumber) ? values : null;
};

export const getPlayerAdvantage = (players: MatchPlayer[], type: ChartType) => {
  const field = type === "gold" ? "gold_t" : "xp_t";
  const length = Math.max(0, ...players.map((player) => player[field]?.length ?? 0));
  if (!length || !players.some((player) => player[field]?.some(isNumber))) return null;
  return {
    players: players.map((player) => ({
      ...player,
      [field]: Array.from({ length }, (_, index) => player[field]?.[index] ?? null),
    })),
  };
};

export const hasPlayerStats = (players: MatchPlayer[]) =>
  players.some((player) =>
    [player.kills, player.deaths, player.assists, player.hero_damage, player.net_worth,
      player.gold_per_min, player.xp_per_min, player.tower_damage, player.gold_spent,
      player.obs_placed].some((value) => isNumber(value) && value > 0),
  );

export const getPlayerItems = (player: MatchPlayer) => ({
  inventory: [player.item_0, player.item_1, player.item_2, player.item_3, player.item_4, player.item_5],
  backpack: [player.backpack_0, player.backpack_1, player.backpack_2],
  neutral: player.item_neutral,
});

export const hasPlayerItems = (player: MatchPlayer) => {
  const { inventory, backpack, neutral } = getPlayerItems(player);
  return [...inventory, ...backpack, neutral].some((value) => isNumber(value) && value > 0);
};

export const hasMatchEnded = (match: { duration?: number | null; radiant_score?: number | null; dire_score?: number | null; radiant_win?: boolean | null }) =>
  typeof match.radiant_win === "boolean" && (Boolean(match.duration) || Boolean(match.radiant_score) || Boolean(match.dire_score));

export const isMatchParsed = (match: MatchData) => {
  if (typeof match.od_data?.has_parsed === "boolean") return match.od_data.has_parsed;
  if (isNumber(match.version)) return match.version > 0;
  const players = match.players ?? [];
  return players.some(hasPlayerItems) ||
    Boolean(getTeamAdvantage(match, "gold") || getTeamAdvantage(match, "xp") ||
      getPlayerAdvantage(players, "gold") || getPlayerAdvantage(players, "xp"));
};

export const getItemName = (key: string, item?: MatchItem) =>
  item?.dname || key.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");

export const formatNumber = (value?: number | null) =>
  isNumber(value) ? new Intl.NumberFormat("en-US").format(value) : "—";

export const getHighlight = (players: MatchPlayer[], field: "kills" | "deaths" | "assists" | "hero_damage" | "net_worth" | "gold_per_min" | "xp_per_min" | "tower_damage") => {
  let best: MatchPlayer | undefined;
  for (const player of players) {
    const value = player[field];
    if (isNumber(value) && (!best || value > (best[field] ?? -Infinity))) best = player;
  }
  return best;
};

export const getItemTooltip = (key: string, items: MatchItems) => {
  const item = items[key];
  if (!item) return null;
  const parts = item.components?.filter(Boolean) ?? [];
  const recipe = items[`recipe_${key}`];
  if (recipe?.cost && !parts.includes(`recipe_${key}`)) parts.push(`recipe_${key}`);
  const attributes = (item.attrib ?? []).flatMap(({ display, value }) =>
    display && value !== undefined ? [display.replace("{value}", String(value))] : []
  );
  return {
    name: getItemName(key, item), item, attributes,
    parts: parts.flatMap((part) => {
      const entry = items[part];
      return entry ? [{ key: part, name: getItemName(part, entry), img: entry.img, cost: entry.cost ?? 0, recipe: part.startsWith("recipe_") }] : [];
    }),
  };
};

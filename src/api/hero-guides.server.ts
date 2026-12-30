import { getOpenDota } from "./opendota.server";
import { buildHeroGuide, fallbackHeroGuide, GUIDE_LANES, type GuideAbilityConstant, type GuideHeroAbilities, type GuideItemConstant, type GuideMatch } from "../components/Guides/data";
import type { MatchItems } from "../components/MatchDetails/data";

type ExplorerResult = { err?: string | null; rows?: GuideMatch[] };

const optional = <T>(path: string, fallback: T) => getOpenDota<T>(path).catch((error: unknown) => {
  console.warn(`Hero guide data unavailable (${path}):`, error);
  return fallback;
});

const getTooltipItems = (keys: string[], items: Record<string, GuideItemConstant>) => {
  const details: MatchItems = {};
  const add = (key: string) => {
    const item = items[key];
    if (item) details[key] = item;
  };
  for (const key of keys) {
    add(key);
    for (const part of items[key]?.components ?? []) add(part);
    add(`recipe_${key}`);
  }
  return details;
};

export const getHeroGuideData = async (heroId: number, heroName: string) => {
  const since = Math.floor(Date.now() / 1000) - 120 * 24 * 60 * 60;
  const sql = `SELECT pm.match_id, pm.lane_role, pm.ability_upgrades_arr, pm.purchase_log FROM player_matches pm JOIN matches m USING (match_id) WHERE pm.hero_id=${heroId} AND m.leagueid>0 AND m.start_time>=${since} AND (pm.ability_upgrades_arr IS NOT NULL OR pm.purchase_log IS NOT NULL) ORDER BY m.start_time DESC LIMIT 150`;
  const [items, abilityIds, abilities, heroAbilities, samples] = await Promise.all([
    optional<Record<string, GuideItemConstant>>("/constants/items", {}),
    optional<Record<string, string>>("/constants/ability_ids", {}),
    optional<Record<string, GuideAbilityConstant>>("/constants/abilities", {}),
    optional<Record<string, GuideHeroAbilities>>("/constants/hero_abilities", {}),
    getOpenDota<ExplorerResult>(`/explorer?${new URLSearchParams({ sql })}`).catch((error: unknown) => {
      console.warn(`Hero guide samples unavailable for ${heroId}:`, error);
      return null;
    }),
  ]);
  if (samples?.err) console.warn(`Hero guide samples unavailable for ${heroId}:`, samples.err);
  const matches = samples?.rows ?? [];
  if (matches.length) {
    const builds = GUIDE_LANES.map(({ id }) => buildHeroGuide(matches, id, items, abilityIds, abilities, heroAbilities[heroName]));
    const keys = builds.flatMap((build) => Object.values(build.items).flatMap((phase) => phase.map((item) => item.key)));
    return { source: "matches" as const, builds, itemDetails: getTooltipItems(keys, items) };
  }
  const popularity = await getOpenDota<Record<string, Record<string, number>>>(`/heroes/${heroId}/itemPopularity`).catch((error: unknown) => {
    console.warn(`Hero guide popularity unavailable for ${heroId}:`, error);
    return {};
  });
  const build = fallbackHeroGuide(popularity, items);
  if (!Object.values(build.items).some((phase) => phase.length)) return null;
  const keys = Object.values(build.items).flatMap((phase) => phase.map((item) => item.key));
  return { source: "popularity" as const, builds: [build], itemDetails: getTooltipItems(keys, items) };
};

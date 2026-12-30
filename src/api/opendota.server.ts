import { data, type HeadersArgs } from "react-router";
import type { THero } from "../types";
import type { TAbility, TTalentTier } from "../components/HeroDetails/data";
import heroData from "../../data/heroes.json";
import { BASE_URL, fetchJson } from "./fetch";

export const HOUR = 60 * 60;
export const DAY = 24 * HOUR;

// spares OpenDota's rate limit while a server instance stays warm
const MEMORY_TTL_MS = 10 * 60 * 1000;
// player pages add keys without limit, so old entries have to go
const MEMORY_MAX_ENTRIES = 200;
const memory = new Map<string, { expires: number; value: Promise<unknown> }>();

export const getOpenDota = <T>(path: string): Promise<T> => {
  const cached = memory.get(path);
  if (cached && cached.expires > Date.now()) {
    return cached.value as Promise<T>;
  }

  const url = new URL(`${BASE_URL}${path}`);
  const apiKey = process.env.OPENDOTA_API_KEY;
  if (apiKey) url.searchParams.set("api_key", apiKey);

  const value = fetchJson<T>(url.toString()).catch((error) => {
    memory.delete(path);
    console.error(`OpenDota ${path}:`, error.message);
    // no-store so a failed render is never cached
    throw data("OpenDota is unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  });
  // re-inserting keeps the map ordered oldest first
  memory.delete(path);
  memory.set(path, { expires: Date.now() + MEMORY_TTL_MS, value });
  if (memory.size > MEMORY_MAX_ENTRIES) {
    memory.delete(memory.keys().next().value!);
  }
  return value;
};

export type THeroConstant = THero & { localized_name: string };

const heroes = Object.fromEntries(
  Object.values(heroData.heroes).map(({ hero }) => [
    hero.id,
    { ...hero, primary_attr: hero.primary_attr as THero["primary_attr"] },
  ])
) satisfies Record<string, THeroConstant>;
const detailsById: Record<string, { abilities: TAbility[]; talentTiers: TTalentTier[] }> = Object.fromEntries(
  Object.entries(heroData.heroes).map(([id, entry]) => [id, entry.details])
);

export const getHeroPatch = () => ({
  patch: heroData.patch,
  updatedAt: heroData.updatedAt,
});

export const getHeroes = async (): Promise<Record<string, THeroConstant>> => heroes;

export const getHeroDetails = (id: number): { abilities: TAbility[]; talentTiers: TTalentTier[] } =>
  detailsById[id];

export const getHero = async (id: string) => {
  const heroes = await getHeroes();
  if (!Object.hasOwn(heroes, id)) {
    throw data("Hero not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return { hero: heroes[id], heroes };
};

/** Netlify's CDN keeps the page for `ttl`, then serves it stale while refreshing it. */
export const cacheHeaders = (ttl: number) => ({
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Netlify-CDN-Cache-Control": `public, durable, s-maxage=${ttl}, stale-while-revalidate=${7 * DAY}`,
});

export const loaderCacheHeaders = ({
  loaderHeaders,
  errorHeaders,
}: HeadersArgs) => errorHeaders ?? loaderHeaders;

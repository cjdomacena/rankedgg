import type { THeroStats } from "../src/types";

export const RANKS = [
  { id: 1, name: "Herald" },
  { id: 2, name: "Guardian" },
  { id: 3, name: "Crusader" },
  { id: 4, name: "Archon" },
  { id: 5, name: "Legend" },
  { id: 6, name: "Ancient" },
  { id: 7, name: "Divine" },
  { id: 8, name: "Immortal" },
] as const;

export type TRankId = (typeof RANKS)[number]["id"];

/** The part of /heroStats the UI needs; `picks` and `wins` are indexed by rank id - 1 */
export type TTrendingHero = {
  id: number;
  name: string;
  img: string;
  picks: number[];
  wins: number[];
  proPick: number;
  proWin: number;
  proBan: number;
};

export const toTrendingHero = (stat: THeroStats): TTrendingHero => ({
  id: stat.id,
  name: stat.localized_name ?? "",
  img: stat.img,
  picks: RANKS.map(({ id }) => stat[`${id}_pick`] ?? 0),
  wins: RANKS.map(({ id }) => stat[`${id}_win`] ?? 0),
  proPick: stat.pro_pick ?? 0,
  proWin: stat.pro_win ?? 0,
  proBan: stat.pro_ban ?? 0,
});

const percent = (part: number, whole: number) =>
  whole > 0 ? (part / whole) * 100 : 0;

/** Combines the chosen rank brackets; no selection means every bracket. */
export const getRankStats = (
  heroes: TTrendingHero[],
  ranks: readonly number[]
) => {
  const selected = ranks.length ? ranks : RANKS.map(({ id }) => id);
  const totals = heroes.map((hero) => ({
    ...hero,
    matches: selected.reduce((sum, rank) => sum + hero.picks[rank - 1], 0),
    won: selected.reduce((sum, rank) => sum + hero.wins[rank - 1], 0),
  }));
  // every match has ten picks
  const matchCount = totals.reduce((sum, hero) => sum + hero.matches, 0) / 10;

  return totals.map((hero) => ({
    ...hero,
    winRate: percent(hero.won, hero.matches),
    pickRate: percent(hero.matches, matchCount),
    proWinRate: percent(hero.proWin, hero.proPick),
  }));
};

type Matchup = { hero_id: number; games_played: number; wins: number; info?: { localized_name?: string; icon?: string } };
type Benchmark = Record<string, { percentile: number; value: number }[]>;

export const getBreakdownHighlights = (matchups: Matchup[], benchmark?: Benchmark) => {
  const eligible = matchups.filter((matchup) => matchup.games_played >= 10);
  const byRate = (a: Matchup, b: Matchup) => a.wins / a.games_played - b.wins / b.games_played || b.games_played - a.games_played || a.hero_id - b.hero_id;
  const sorted = [...eligible].sort(byRate);
  const median = (key: string) => benchmark?.[key]?.find((point) => point.percentile === 0.5)?.value;
  return { best: sorted.at(-1), worst: sorted.length > 1 ? sorted[0] : undefined, gpm: median("gold_per_min"), xpm: median("xp_per_min") };
};

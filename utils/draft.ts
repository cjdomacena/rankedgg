import type { TMatchup } from "../src/types";

export const TEAM_SIZE = 5;
export const PRIOR_GAMES = 20;
/** share of a suggestion's score that comes from the matchups; the rest is public win rate */
export const MATCHUP_WEIGHT = 0.7;

export const LANES = ["top", "mid", "bot", "roam"] as const;
export type TLane = (typeof LANES)[number];
export type TTeamKey = "allies" | "enemies";
export type TSide = "radiant" | "dire";

export type TDraft = {
  allies: number[];
  enemies: number[];
  lanes: Record<number, TLane>;
  /** the side your team plays */
  side: TSide;
};

export const parseDraft = (
  params: URLSearchParams,
  validIds: ReadonlySet<number>
): TDraft => {
  // a hero can only be picked once, so this spans both teams
  const seen = new Set<number>();
  const readIds = (key: string) =>
    (params.get(key) ?? "")
      .split(".")
      .filter((part) => /^\d+$/.test(part))
      .map(Number)
      .filter((id) => validIds.has(id));
  const readTeam = (key: TTeamKey) => {
    const team: number[] = [];
    for (const id of readIds(key)) {
      if (team.length === TEAM_SIZE || seen.has(id)) continue;
      seen.add(id);
      team.push(id);
    }
    return team;
  };

  const allies = readTeam("allies");
  const enemies = readTeam("enemies");
  const lanes: TDraft["lanes"] = {};
  for (const lane of LANES) {
    for (const id of readIds(lane)) {
      if (seen.has(id)) lanes[id] ??= lane;
    }
  }

  return {
    allies,
    enemies,
    lanes,
    side: params.get("side") === "dire" ? "dire" : "radiant",
  };
};

export const serializeDraft = ({ allies, enemies, lanes, side }: TDraft) => {
  const params = new URLSearchParams();
  const write = (key: string, ids: number[]) => {
    if (ids.length) params.set(key, ids.join("."));
  };
  write("allies", allies);
  write("enemies", enemies);
  for (const lane of LANES) {
    write(
      lane,
      [...allies, ...enemies].filter((id) => lanes[id] === lane)
    );
  }
  if (side === "dire") params.set("side", side);
  return params;
};

export const addHero = (draft: TDraft, team: TTeamKey, id: number): TDraft => {
  const taken = draft.allies.includes(id) || draft.enemies.includes(id);
  if (taken || draft[team].length >= TEAM_SIZE) return draft;
  return { ...draft, [team]: [...draft[team], id] };
};

export const setLane = (
  draft: TDraft,
  id: number,
  lane: TLane | null
): TDraft => {
  const lanes = { ...draft.lanes };
  if (lane) lanes[id] = lane;
  else delete lanes[id];
  return { ...draft, lanes };
};

export const removeHero = (draft: TDraft, id: number): TDraft => ({
  ...setLane(draft, id, null),
  allies: draft.allies.filter((hero) => hero !== id),
  enemies: draft.enemies.filter((hero) => hero !== id),
});

export type TEnemyMatchups = { id: number; matchups: TMatchup[] };

/**
 * /heroes/{enemyId}/matchups counts `wins` for the enemy, so the other hero's
 * wins are whatever is left of `games_played`.
 */
const getRecord = (matchups: TMatchup[], heroId: number) => {
  const row = matchups.find((matchup) => matchup.hero_id === heroId);
  const games = row?.games_played ?? 0;
  return { games, wins: games - (row?.wins ?? 0) };
};

/** pulls small samples toward 50% */
export const shrinkWinRate = (wins: number, games: number) =>
  (wins + PRIOR_GAMES / 2) / (games + PRIOR_GAMES);

/**
 * Ranks unpicked heroes against the enemy picks. Rates are fractions. Every
 * enemy weighs the same, however many games it has. Without enemy matchups the
 * ranking is the public win rate alone.
 */
export const rankSuggestions = <
  T extends { id: number; winRate: number | null },
>(
  heroes: T[],
  picked: ReadonlySet<number>,
  enemies: TEnemyMatchups[]
) =>
  heroes
    .filter(
      (hero) =>
        !picked.has(hero.id) && (enemies.length > 0 || hero.winRate !== null)
    )
    .map((hero) => {
      const records = enemies.map(({ matchups }) =>
        getRecord(matchups, hero.id)
      );
      const games = records.reduce((sum, record) => sum + record.games, 0);
      const matchupRate = enemies.length
        ? records.reduce(
            (sum, record) => sum + shrinkWinRate(record.wins, record.games),
            0
          ) / enemies.length
        : null;
      const publicRate = hero.winRate === null ? null : hero.winRate / 100;
      const score =
        matchupRate === null
          ? (publicRate ?? 0.5)
          : MATCHUP_WEIGHT * matchupRate +
            (1 - MATCHUP_WEIGHT) * (publicRate ?? 0.5);

      return { hero, score, matchupRate, publicRate, games };
    })
    .sort((a, b) => b.score - a.score || b.games - a.games);

/** Raw record of your heroes against theirs, one entry per pairing. */
export const getHeadToHead = (
  allies: number[],
  enemies: TEnemyMatchups[]
) => {
  const pairs = enemies.flatMap((enemy) =>
    allies.map((allyId) => ({
      allyId,
      enemyId: enemy.id,
      ...getRecord(enemy.matchups, allyId),
    }))
  );
  return {
    pairs,
    games: pairs.reduce((sum, pair) => sum + pair.games, 0),
    wins: pairs.reduce((sum, pair) => sum + pair.wins, 0),
  };
};

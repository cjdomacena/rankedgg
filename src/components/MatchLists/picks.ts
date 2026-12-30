export type MatchPicks = { radiant: number[]; dire: number[] };

type PickData = {
  players?: { hero_id?: number; isRadiant?: boolean; player_slot?: number }[];
  picks_bans?: { hero_id?: number; is_pick?: boolean; team?: number }[];
};

/** OpenDota drafts use 0=Radiant and 1=Dire; player slots use 0-4 and 128-132. */
export const getMatchPicks = (match: PickData): MatchPicks => {
  const radiant = new Set<number>();
  const dire = new Set<number>();
  if (Array.isArray(match.players)) {
    for (const player of match.players) {
      if (!player.hero_id) continue;
      const isRadiant = typeof player.isRadiant === "boolean" ? player.isRadiant : typeof player.player_slot === "number" && player.player_slot < 128;
      if (isRadiant) radiant.add(player.hero_id);
      else if (player.isRadiant === false || typeof player.player_slot === "number") dire.add(player.hero_id);
    }
  }
  if (Array.isArray(match.picks_bans)) {
    for (const pick of match.picks_bans) {
      if (!pick.is_pick || !pick.hero_id) continue;
      if (pick.team === 0) radiant.add(pick.hero_id);
      if (pick.team === 1) dire.add(pick.hero_id);
    }
  }
  return { radiant: [...radiant], dire: [...dire] };
};

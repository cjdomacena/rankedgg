import type { TLane, TSide, TTeamKey } from "../../../utils/draft";

export type TDraftHero = {
  id: number;
  localized_name: string;
  img: string;
  icon: string;
  roles: string[];
  primary_attr: string;
  /** public win rate across every rank, 0-100 */
  winRate: number | null;
};

export const TEAM_NAMES: Record<TTeamKey, string> = {
  allies: "Your team",
  enemies: "Enemy team",
};

export const SIDE_NAMES: Record<TSide, string> = {
  radiant: "Radiant",
  dire: "Dire",
};

export const LANE_NAMES: Record<TLane, string> = {
  top: "Top",
  mid: "Mid",
  bot: "Bottom",
  roam: "Roaming / jungle",
};

export const getSide = (team: TTeamKey, yourSide: TSide): TSide => {
  if (team === "allies") return yourSide;
  return yourSide === "radiant" ? "dire" : "radiant";
};

export const formatRate = (rate: number) => `${(rate * 100).toFixed(1)}%`;

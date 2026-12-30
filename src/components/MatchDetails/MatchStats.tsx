import { useState } from "react";
import { Button } from "@/components/ui/button";
import Bar3D from "../Charts/Bar3D";
import { getPlayerName, isNumber, isRadiant, type MatchPlayer } from "./data";

const METRICS = [
  { key: "hero_damage", label: "Hero damage" },
  { key: "net_worth", label: "Net worth" },
  { key: "gold_per_min", label: "GPM" },
  { key: "kills", label: "Kills" },
] as const;

type Metric = typeof METRICS[number]["key"];
type Heroes = Record<string, { localized_name?: string; name: string }>;

export const getMatchBars = (players: MatchPlayer[], metric: Metric, heroes: Heroes = {}) => {
  if (!players.some((player) => isNumber(player[metric]))) return [];
  return players.map((player, index) => {
    const hero = player.hero_id ? heroes[player.hero_id] : undefined;
    const name = hero?.localized_name ?? (hero?.name ? hero.name.replace("npc_dota_hero_", "").replaceAll("_", " ") : null);
    const knownTeam = typeof player.isRadiant === "boolean" || isNumber(player.player_slot);
    return {
      id: String(player.player_slot ?? player.account_id ?? index),
      label: name || (getPlayerName(player) !== "Anonymous" ? getPlayerName(player) : `Player ${index + 1}`),
      value: isNumber(player[metric]) ? player[metric] : null,
      color: knownTeam ? isRadiant(player) ? "#34d399" : "#f87171" : "var(--muted-foreground)",
      heroId: player.hero_id ?? null,
      player: getPlayerName(player) !== "Anonymous" ? getPlayerName(player) : undefined,
      stat: METRICS.find((option) => option.key === metric)?.label,
    };
  });
};

const MatchStats = ({ players, heroes }: { players: MatchPlayer[]; heroes?: Heroes }) => {
  const [metric, setMetric] = useState<Metric>("hero_damage");
  const bars = getMatchBars(players, metric, heroes);
  const selected = METRICS.find((option) => option.key === metric)!;

  return (
    <section aria-labelledby="match-stat-visual" className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 id="match-stat-visual" className="text-lg font-semibold">Player stats in 3D</h3><p className="text-xs text-muted-foreground">Compare each player; bar height shows the selected stat.</p></div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Player stat">
          {METRICS.map((option) => <Button key={option.key} type="button" variant={option.key === metric ? "secondary" : "ghost"} size="sm" aria-pressed={option.key === metric} onClick={() => setMetric(option.key)}>{option.label}</Button>)}
        </div>
      </div>
      {bars.length ? <><div className="mt-3 overflow-x-auto"><Bar3D title={`${selected.label} by player`} items={bars} minWidth={bars.length > 5 ? 620 : undefined} /></div><div className="flex flex-wrap gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-400" />Radiant</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-red-400" />Dire</span><span>Scroll horizontally on smaller screens if needed.</span></div></> : <p className="mt-4 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No {selected.label.toLowerCase()} data is available for this match.</p>}
    </section>
  );
};

export default MatchStats;

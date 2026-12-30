import { formatDuration } from "../../../utils";
import { formatNumber, isNumber, isRadiant, type MatchPlayer, type MatchTeamfight } from "./data";
import { Hero, PlayerName } from "./Overview";
import { getFightImpact } from "./objectives";

const FightImpact = ({ players, fights, heroes }: { players: MatchPlayer[]; fights?: MatchTeamfight[] | null; heroes?: Record<string, { localized_name?: string; name: string }> }) => {
  const data = fights ?? [];
  if (!data.length) return <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Teamfight data is unavailable for this match.</p>;
  const impact = getFightImpact(players, data);
  const stat = (value?: number | null) => isNumber(value) ? formatNumber(value) : "—";
  return <section aria-labelledby="match-fights" className="space-y-5"><div><h3 id="match-fights" className="text-lg font-semibold">Fight impact</h3><p className="text-xs text-muted-foreground">Player impact in recorded teamfights. Stuns and hero healing are match totals.</p></div>
    <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full text-left text-xs"><thead className="border-b text-muted-foreground"><tr>{["Player", "Fight %", "Damage", "Healing", "K/D", "Stuns (s)", "Hero healing"].map((title) => <th key={title} className="p-3">{title}</th>)}</tr></thead><tbody>{impact.map(({ player, damage, healing, kills, deaths }, index) => <tr key={player.player_slot ?? index} className="border-b border-border/50 last:border-0"><td className="p-3"><div className="flex items-center gap-2"><Hero player={player} heroes={heroes} /><PlayerName player={player} /></div></td><td className="p-3 tabular-nums">{isNumber(player.teamfight_participation) ? `${(player.teamfight_participation * 100).toFixed(0)}%` : "—"}</td><td className="p-3 tabular-nums">{stat(damage)}</td><td className="p-3 tabular-nums">{stat(healing)}</td><td className="p-3 tabular-nums">{kills}/{deaths}</td><td className="p-3 tabular-nums">{isNumber(player.stuns) ? player.stuns.toFixed(1) : "—"}</td><td className="p-3 tabular-nums">{stat(player.hero_healing)}</td></tr>)}</tbody></table></div>
    <div><h4 className="mb-2 text-base font-semibold">Teamfights ({data.length})</h4><div className="space-y-2">{data.map((fight, i) => <details key={i} className="rounded-lg border border-border bg-card p-3"><summary className="cursor-pointer text-sm font-medium">{isNumber(fight.start) ? formatDuration(fight.start) : "—"} – {isNumber(fight.end) ? formatDuration(fight.end) : "—"}<span className="ml-2 text-muted-foreground">{fight.deaths ?? 0} deaths</span></summary><div className="mt-2 space-y-1 text-xs">{players.map((player, index) => { const row = fight.players?.[index]; if (!row || (!row.damage && !row.healing && !row.deaths && !Object.keys(row.killed ?? {}).length)) return null; const kills = Object.values(row.killed ?? {}).reduce((a, b) => a + b, 0); return <div key={index} className="flex flex-wrap items-center gap-2"><span className={isRadiant(player) ? "text-emerald-400" : "text-red-400"}><PlayerName player={player} /></span><span className="text-muted-foreground">{kills}/{row.deaths ?? 0} K/D · {stat(row.damage)} damage · {stat(row.healing)} healing · {stat(row.gold_delta)} gold · {stat(row.xp_delta)} XP</span></div>; })}</div></details>)}</div></div>
  </section>;
};

export default FightImpact;

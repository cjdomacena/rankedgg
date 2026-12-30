import { useState } from "react";
import { formatDuration } from "../../../utils";
import { isNumber, type MatchPlayer } from "./data";
import { Hero, PlayerName } from "./Overview";
import { getVision, getWardPoints } from "./objectives";

const Vision = ({ players, heroes }: { players: MatchPlayer[]; heroes?: Record<string, { localized_name?: string; name: string }> }) => {
  const [type, setType] = useState("all");
  const [side, setSide] = useState("all");
  const points = getWardPoints(players);
  const shown = points.filter((p) => (type === "all" || p.kind === type) && (side === "all" || p.side === side));
  const vision = getVision(players);
  const available = vision.some(({ observers, sentries, observerKills, sentryKills }) => [observers, sentries, observerKills, sentryKills].some(isNumber));
  if (!available) return <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Vision data is unavailable for this match.</p>;
  return <section aria-labelledby="match-vision" className="space-y-5"><div><h3 id="match-vision" className="text-lg font-semibold">Vision</h3><p className="text-xs text-muted-foreground">Wards placed and destroyed; map shows recorded placements, not current vision.</p></div>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full text-left text-xs"><thead className="border-b text-muted-foreground"><tr><th className="p-3">Player</th><th className="p-3">Observers</th><th className="p-3">Sentries</th><th className="p-3">Wards killed</th></tr></thead><tbody>{vision.map(({ player, observers, sentries, observerKills, sentryKills }, index) => <tr key={player.player_slot ?? index} className="border-b border-border/50 last:border-0"><td className="p-3"><div className="flex items-center gap-2"><Hero player={player} heroes={heroes} /><span className="min-w-0"><PlayerName player={player} /></span></div></td><td className="p-3 tabular-nums">{observers ?? "—"}</td><td className="p-3 tabular-nums">{sentries ?? "—"}</td><td className="p-3 tabular-nums">{isNumber(observerKills) || isNumber(sentryKills) ? `${(observerKills ?? 0) + (sentryKills ?? 0)}` : "—"}</td></tr>)}</tbody></table></div>
    <div className="rounded-xl border border-border bg-card p-3"><div className="mb-3 flex flex-wrap gap-2"><select aria-label="Ward type" value={type} onChange={(e) => setType(e.target.value)} className="rounded border border-border bg-background px-2 py-1 text-xs"><option value="all">All wards</option><option value="Observer">Observer</option><option value="Sentry">Sentry</option></select><select aria-label="Ward side" value={side} onChange={(e) => setSide(e.target.value)} className="rounded border border-border bg-background px-2 py-1 text-xs"><option value="all">Both teams</option><option value="Radiant">Radiant</option><option value="Dire">Dire</option></select></div>{points.length ? <div className="relative mx-auto max-w-lg overflow-hidden rounded-lg"><img src="/images/dota_map.webp" alt="Dota 2 minimap" className="block w-full" />{shown.map((point, i) => <span key={i} title={`${point.name} · ${point.kind} · ${isNumber(point.time) ? formatDuration(Math.max(0, point.time)) : "unknown time"}`} aria-label={`${point.name} ${point.kind}`} className={`absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white shadow ${point.kind === "Observer" ? "bg-amber-400" : "bg-sky-400"} ${point.side === "Radiant" ? "ring-2 ring-emerald-500" : "ring-2 ring-red-500"}`} style={{ left: `${point.x / 255 * 100}%`, top: `${(255 - point.y) / 255 * 100}%` }} />)}</div> : <p className="text-sm text-muted-foreground">Ward locations are unavailable for this match.</p>}<p className="mt-2 text-xs text-muted-foreground">Yellow: observer · Blue: sentry · Green/red ring: Radiant/Dire</p></div></div>
  </section>;
};

export default Vision;

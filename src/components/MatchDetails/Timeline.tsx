import { useState } from "react";
import { formatDuration } from "../../../utils";
import type { MatchData } from "./data";
import { getObjectives, objectiveCounts, type Objective } from "./objectives";

const FILTERS = [{ key: "all", label: "All events" }, { key: "tower", label: "Towers" }, { key: "barracks", label: "Barracks" }, { key: "roshan", label: "Roshan" }, { key: "first_blood", label: "First blood" }] as const;
const sideClass = (side?: string) => side === "Radiant" ? "text-emerald-400" : side === "Dire" ? "text-red-400" : "text-muted-foreground";

export const ObjectiveSummary = ({ match }: { match: MatchData }) => {
  const entries = getObjectives(match);
  if (!entries.length) return null;
  const { radiant, dire } = objectiveCounts(entries);
  const first = entries.find((entry) => entry.kind === "first_blood");
  return <dl className="grid grid-cols-3 gap-2 border-t border-border px-4 py-3 text-center text-xs sm:px-6">
    <div><dt className="text-muted-foreground">First blood</dt><dd className="mt-1 font-semibold">{first ? formatDuration(first.time) : "—"}</dd></div>
    <div><dt className="text-muted-foreground">Towers</dt><dd aria-label={`Radiant ${radiant.towers}, Dire ${dire.towers}`} className="mt-1 font-semibold"><span className="text-emerald-400">{radiant.towers}</span> / <span className="text-red-400">{dire.towers}</span></dd></div>
    <div><dt className="text-muted-foreground">Roshan</dt><dd aria-label={`Radiant ${radiant.roshan}, Dire ${dire.roshan}`} className="mt-1 font-semibold"><span className="text-emerald-400">{radiant.roshan}</span> / <span className="text-red-400">{dire.roshan}</span></dd></div>
  </dl>;
};

const Timeline = ({ match }: { match: MatchData }) => {
  const [filter, setFilter] = useState<string>("all");
  const entries = getObjectives(match);
  const shown = filter === "all" ? entries : entries.filter((entry) => entry.kind === filter || (filter === "roshan" && entry.kind === "aegis"));
  return <section className="space-y-4" aria-labelledby="match-timeline"><div><h3 id="match-timeline" className="text-lg font-semibold">Objectives timeline</h3><p className="text-xs text-muted-foreground">First blood, buildings and Roshan. Times are from match start.</p></div>
    {entries.length ? <><div className="flex flex-wrap gap-2">{FILTERS.map((option) => <button key={option.key} type="button" aria-pressed={filter === option.key} onClick={() => setFilter(option.key)} className={`rounded-md border px-3 py-1.5 text-xs ${filter === option.key ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>{option.label}</button>)}</div><ol className="space-y-2">{shown.map((entry: Objective, index) => <li key={`${entry.kind}-${entry.time}-${index}`} className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-3"><time className="w-12 shrink-0 font-semibold tabular-nums">{formatDuration(entry.time)}</time><div className="min-w-0"><p className="text-sm font-medium">{entry.title}</p><p className="text-xs text-muted-foreground">{entry.side && <span className={sideClass(entry.side)}>{entry.side} </span>}{entry.player && <span>· {entry.player}</span>}{entry.victim && <span> · victim: {entry.victim}</span>}{entry.denied && <span> · denied</span>}</p></div></li>)}</ol>{!shown.length && <p className="text-sm text-muted-foreground">No matching objectives.</p>}</> : <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Objectives are unavailable for this match.</p>}
  </section>;
};

export default Timeline;

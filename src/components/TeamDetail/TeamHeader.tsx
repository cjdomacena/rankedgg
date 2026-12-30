import { useState } from "react";
import type { TTeam } from "../../types";
import RelativeTime from "../Home/RelativeTime";
import { teamName } from "./data";

const number = (value: number) => Number.isFinite(value) ? value.toLocaleString("en-US") : "—";
const rating = (value: number) => Number.isFinite(value) ? Math.round(value).toLocaleString("en-US") : "—";

const TeamHeader = ({ team }: { team: TTeam }) => {
  const [failed, setFailed] = useState<string>();
  const name = teamName(team);
  const wins = Number.isFinite(team.wins) ? team.wins : 0;
  const losses = Number.isFinite(team.losses) ? team.losses : 0;
  const total = wins + losses;
  const rate = total > 0 ? `${(wins / total * 100).toFixed(1)}%` : "—";
  const stats = [
    { label: "Rating", value: rating(team.rating) },
    { label: "Wins", value: number(team.wins), className: "text-emerald-400" },
    { label: "Losses", value: number(team.losses), className: "text-red-400" },
    { label: "Win rate", value: rate },
  ];

  return <header className="border-b border-border pb-6 sm:pb-8">
    <div className="flex min-w-0 items-center gap-4 sm:gap-6">
      <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-xl font-bold sm:size-20">{team.logo_url && failed !== team.logo_url ? <img src={team.logo_url} alt={`${name} logo`} className="size-full object-contain" onError={() => setFailed(team.logo_url)} /> : <span aria-hidden="true">{Array.from(name)[0]?.toUpperCase() || "?"}</span>}</span>
      <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-widest text-accent-foreground">Professional team</p><h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-4xl">{name}</h1><p className="mt-1 text-sm text-muted-foreground">{team.tag || "—"}</p></div>
    </div>
    <dl className="mt-6 grid grid-cols-2 gap-y-4 sm:grid-cols-4">{stats.map(({ label, value, className }) => <div key={label} className="border-l border-border pl-4 first:border-l-0 first:pl-0 sm:pl-6"><dt className="text-xs text-muted-foreground">{label}</dt><dd className={`mt-1 text-xl font-bold tabular-nums sm:text-2xl ${className ?? ""}`}>{value}</dd></div>)}</dl>
    <p className="mt-4 text-xs text-muted-foreground">Last match: <span className="font-medium text-foreground">{team.last_match_time > 0 ? <RelativeTime time={team.last_match_time} /> : "No recent match recorded"}</span></p>
  </header>;
};

export default TeamHeader;

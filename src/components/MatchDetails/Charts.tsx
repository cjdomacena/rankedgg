import { lazy, Suspense, useState } from "react";
import { PLAYER_COLORS } from "../../../utils/constants";
import { getPlayerAdvantage, getTeamAdvantage, type ChartType, type MatchData, type MatchPlayer } from "./data";
import { PlayerName } from "./Overview";

const GoldAdvantage = lazy(() => import("../Charts/GoldAdvantage"));
const PlayerGPMChart = lazy(() => import("../Charts/PlayerGPMChart"));

const Chart = ({ match, players, type }: { match: MatchData; players: MatchPlayer[]; type: ChartType }) => {
  const [view, setView] = useState<"team" | "player">("team");
  const team = getTeamAdvantage(match, type);
  const player = getPlayerAdvantage(players, type);
  const selected = view === "team" && !team && player ? "player" : view === "player" && !player && team ? "team" : view;
  const title = type === "gold" ? "Gold" : "Experience";
  const chartMatch = team ? { radiant_gold_adv: type === "gold" ? team : [], radiant_xp_adv: type === "xp" ? team : [] } : null;

  return (
    <section className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5" aria-label={`${title} chart`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{title} advantage</h3>
          <p className="text-xs text-muted-foreground">{type === "gold" ? "Gold earned over time" : "Experience earned over time"}</p>
        </div>
        <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label={`${title} comparison`}>
          {(["team", "player"] as const).map((option) => (
            <button key={option} type="button" aria-pressed={selected === option}
              disabled={option === "team" ? !team : !player}
              onClick={() => setView(option)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 ${selected === option ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
              {option}
            </button>
          ))}
        </div>
      </div>
      {!team && !player ? (
        <div className="grid h-56 place-items-center rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
          <div><p className="font-medium text-foreground">{title} data unavailable</p><p>There is no {title.toLowerCase()} timeline for this match.</p></div>
        </div>
      ) : (
        <div className="h-64 min-w-0 sm:h-72" aria-label={selected === "team" ? `${title} team advantage chart` : `${title} by player chart`}>
          <Suspense fallback={<div className="grid h-full place-items-center text-sm text-muted-foreground">Loading chart…</div>}>
            {selected === "team" && chartMatch ? <GoldAdvantage match={chartMatch} type={type} /> : player ? <PlayerGPMChart match={player} type={type} /> : null}
          </Suspense>
        </div>
      )}
      {team && selected === "team" && <div className="mt-3 flex gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-400" />Radiant advantage</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-red-400" />Dire advantage</span></div>}
      {player && selected === "player" && <ul aria-label={`${title} player legend`} className="mt-3 grid min-w-0 grid-cols-2 gap-x-3 gap-y-1 text-xs">{players.filter((entry) => entry.hero_id && (type === "gold" ? entry.gold_t : entry.xp_t)?.some((value) => typeof value === "number")).map((entry, index) => <li key={entry.player_slot ?? entry.account_id ?? index} className="flex min-w-0 items-center gap-1.5"><i className="size-2 shrink-0 rounded-full" style={{ backgroundColor: PLAYER_COLORS[String(entry.player_slot) as keyof typeof PLAYER_COLORS] ?? "var(--muted-foreground)" }} /><div className="min-w-0"><PlayerName player={entry} /></div></li>)}</ul>}
    </section>
  );
};

export default function MatchCharts({ match, players }: { match: MatchData; players: MatchPlayer[] }) {
  return <div className="grid min-w-0 gap-4 xl:grid-cols-2"><Chart match={match} players={players} type="gold" /><Chart match={match} players={players} type="xp" /></div>;
}

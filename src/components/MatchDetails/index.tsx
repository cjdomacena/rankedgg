import { useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, Download, Trophy } from "lucide-react";
import { formatDuration, getGameModeName } from "../../../utils";
import { useInitialHeroes } from "../../api";
import { getTeams, hasMatchEnded, isMatchParsed, isNumber, type MatchData } from "./data";
import Overview from "./Overview";
import Items from "./Items";
import Charts from "./Charts";
import Timeline, { ObjectiveSummary } from "./Timeline";
import Vision from "./Vision";
import FightImpact from "./FightImpact";

const tabs = ["Overview", "Gold / XP", "Items", "Timeline", "Vision", "Fight impact"] as const;
type Tab = typeof tabs[number];

function Team({ match, radiant }: { match: MatchData; radiant: boolean }) {
  const team = radiant ? match.radiant_team : match.dire_team;
  const id = team?.team_id ?? (radiant ? match.radiant_team_id : match.dire_team_id);
  const score = radiant ? match.radiant_score : match.dire_score;
  const winner = hasMatchEnded(match) && match.radiant_win === radiant;
  const name = team?.name || (radiant ? "Radiant" : "Dire");
  return <div className={`flex min-w-0 flex-1 flex-col items-center gap-2 text-center sm:gap-3 ${radiant ? "text-emerald-400" : "text-red-400"}`}>
    {team?.logo_url ? <img src={team.logo_url} alt="" className="size-10 object-contain sm:size-14" /> : <span aria-hidden="true" className={`grid size-10 place-items-center rounded-full border text-lg font-bold sm:size-14 ${radiant ? "border-emerald-400/30 bg-emerald-400/10" : "border-red-400/30 bg-red-400/10"}`}>{radiant ? "R" : "D"}</span>}
    <div className="min-w-0 max-w-full"><h2 className="break-words text-base font-semibold text-foreground sm:text-xl">{id ? <Link to={`/teams/${id}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-ring">{name}</Link> : name}</h2>{team?.name && <p className="mt-0.5 text-xs">{radiant ? "Radiant" : "Dire"}</p>}</div>
    <p className="text-4xl font-bold leading-none tabular-nums sm:text-6xl" aria-label={`${radiant ? "Radiant" : "Dire"} score ${isNumber(score) ? score : "unavailable"}`}>{isNumber(score) ? score : "—"}</p>
    {winner && <span className="inline-flex items-center gap-1 rounded-full bg-current/10 px-2 py-1 text-xs font-semibold"><Trophy className="size-3" aria-hidden="true" />Winner</span>}
  </div>;
}

export default function MatchDetails({ match, id, backTo }: { match: MatchData; id: string; backTo: string }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { data: heroes } = useInitialHeroes();
  const players = Array.isArray(match.players) ? match.players : [];
  const { radiant, dire } = getTeams(players);
  const parsed = isMatchParsed(match);
  const winner = hasMatchEnded(match) ? (match.radiant_win ? "Radiant" : "Dire") : null;

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setTab(tabs[next]);
    tabRefs.current[next]?.focus();
  };

  return <main className="mx-auto w-full max-w-7xl min-w-0 space-y-5 px-4 py-6 sm:space-y-7 sm:px-6 sm:py-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-4" aria-hidden="true" />{backTo === "/matches/professional" ? "Back to professional matches" : "Back to public matches"}</Link>
      {match.replay_url && <a href={match.replay_url} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"><Download className="size-4" aria-hidden="true" />Download replay</a>}
    </div>
    <header className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
        <div className="min-w-0"><p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Match details</p><h1 className="break-words text-2xl font-bold sm:text-3xl">#{match.match_id ?? id}</h1><p className="mt-1 text-sm text-muted-foreground">{isNumber(match.game_mode) ? <span className="capitalize">{getGameModeName(match.game_mode)}</span> : "Game mode unavailable"}{isNumber(match.duration) && <span> · {formatDuration(match.duration)}</span>}</p></div>
        <div className="min-w-0 text-left text-sm sm:text-right">{match.league?.name && <p className="break-words font-medium">{match.league.name}</p>}{match.league?.tier && <p className="capitalize text-muted-foreground">{match.league.tier}</p>}{isNumber(match.start_time) && match.start_time > 0 && <p className="text-xs text-muted-foreground"><time dateTime={new Date(match.start_time * 1000).toISOString()}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(match.start_time * 1000))}</time></p>}</div>
      </div>
      <div className="flex min-w-0 items-center justify-center gap-2 bg-gradient-to-r from-emerald-500/10 via-transparent to-red-500/10 px-3 py-6 sm:gap-8 sm:px-8 sm:py-8"><Team match={match} radiant /><div className="shrink-0 text-center"><span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">vs</span>{winner ? <p className="mt-2 hidden text-xs text-muted-foreground sm:block">{winner} victory</p> : <p className="mt-2 hidden text-xs text-muted-foreground sm:block">Result unavailable</p>}</div><Team match={match} radiant={false} /></div>
      {winner && <p className="border-t border-border px-4 py-2 text-center text-xs text-muted-foreground sm:hidden">{winner} victory</p>}
      <ObjectiveSummary match={match} />
    </header>
    {!parsed && <section role="status" className="rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 p-4"><h2 className="font-semibold text-amber-400">Not Yet Parsed</h2><p className="mt-1 text-sm text-muted-foreground">OpenDota has not parsed this match yet. Player statistics, charts and items may become available later.</p></section>}
    <div>
      <div role="tablist" aria-label="Match comparison" className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1 sm:w-fit">
        {tabs.map((item, index) => <button ref={(element) => { tabRefs.current[index] = element; }} key={item} id={`match-tab-${index}`} type="button" role="tab" aria-selected={tab === item} aria-controls="match-panel" tabIndex={tab === item ? 0 : -1} onKeyDown={(event) => onTabKey(event, index)} onClick={() => setTab(item)} className={`shrink-0 flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:flex-none sm:px-5 ${tab === item ? "bg-muted text-foreground shadow-sm" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>{item}</button>)}
      </div>
      <div id="match-panel" role="tabpanel" aria-labelledby={`match-tab-${tabs.indexOf(tab)}`} tabIndex={0} className="min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
        {tab === "Overview" ? <Overview radiant={radiant} dire={dire} players={players} heroes={heroes} /> : tab === "Gold / XP" ? <Charts match={match} players={players} /> : tab === "Items" ? <Items radiant={radiant} dire={dire} heroes={heroes} /> : tab === "Timeline" ? <Timeline match={match} /> : tab === "Vision" ? <Vision players={players} heroes={heroes} /> : <FightImpact players={players} fights={match.teamfights} heroes={heroes} />}
      </div>
    </div>
  </main>;
}

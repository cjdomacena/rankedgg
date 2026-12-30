import { useEffect, useRef, useState } from "react";
import { useGetMatch } from "../../api";
import { getMatchPicks, type MatchPicks } from "./picks";
import { Link } from "react-router";
import { FiArrowUpRight, FiCheck, FiClock, FiHelpCircle, FiShield } from "react-icons/fi";
import { formatDuration, formatStartTime, getCdnUrl, getGameModeName } from "../../../utils";
import type { THero, TProMatch, TPublicMatches } from "../../types";
import { hasMatchEnded } from "../MatchDetails/data";
import TeamLogo from "../Teams/TeamLogo";
import RankImage from "../Players/RankImage";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import { getRank } from "./data";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const Winner = ({ won }: { won: boolean }) => won ? (
  <Badge className="h-5 gap-1 border-emerald-500/30 bg-emerald-500/15 px-1.5 text-[0.65rem] text-emerald-400"><FiCheck aria-hidden="true" /> Winner</Badge>
) : null;

const Side = ({ side, won }: { side: "radiant" | "dire"; won: boolean }) => (
  <div className="flex min-w-0 items-center gap-2">
    <span className={`grid size-6 shrink-0 place-items-center rounded-md ${side === "radiant" ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"}`}><FiShield aria-hidden="true" className="size-3.5" /></span>
    <span className="text-sm font-semibold capitalize">{side}</span>
    <Winner won={won} />
  </div>
);

const HeroPortrait = ({ id, heroes }: { id: number; heroes?: Record<string, THero> }) => {
  const hero = id && heroes ? heroes[id] : undefined;
  const [failedSource, setFailedSource] = useState<string>();
  const src = hero?.img || hero?.icon;
  const name = hero?.localized_name || (id ? `Unknown hero ${id}` : "Unknown hero");
  const portrait = <span aria-label={name} className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-md border border-border/70 bg-muted text-muted-foreground sm:size-9">
      {src && failedSource !== src ? <img src={getCdnUrl(src)} alt="" width="36" height="36" loading="lazy" onError={() => setFailedSource(src)} className="h-full w-full object-cover" /> : <FiHelpCircle aria-hidden="true" className="size-4" />}
    </span>;
  return id && hero ? <Tooltip><TooltipTrigger render={<span tabIndex={0} />}>{portrait}</TooltipTrigger><TooltipContent>{name}</TooltipContent></Tooltip> : portrait;
};

const HeroTeam = ({ ids, heroes, side, won }: { ids: number[] | string; heroes?: Record<string, THero>; side: "radiant" | "dire"; won: boolean }) => {
  const team = (Array.isArray(ids) ? ids : typeof ids === "string" && ids ? ids.split(",").map(Number) : []).filter((id) => id > 0);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Side side={side} won={won} />
      {team.length ? (
        <div className="flex max-w-full flex-wrap items-center gap-1 sm:gap-1.5" aria-label={`${side} heroes`}>
          {team.map((id, index) => <HeroPortrait key={`${side}-${id}-${index}`} id={id} heroes={heroes} />)}
          
        </div>
      ) : <span className="text-xs text-muted-foreground">Heroes unavailable</span>}
    </div>
  );
};

const MatchFooter = ({ match, to }: { match: Pick<TPublicMatches, "match_id" | "start_time" | "duration">; to: string }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border/60 pt-3 text-xs">
    <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
      <span className="flex items-center gap-1"><FiClock aria-hidden="true" /> {match.duration > 0 ? formatDuration(match.duration) : "Duration unavailable"}</span>
      <span aria-hidden="true">·</span>
      {match.start_time > 0 ? <time dateTime={new Date(match.start_time * 1000).toISOString()}>{formatStartTime(match.start_time, 0)}</time> : <span>Time unavailable</span>}
    </div>
    <Link to={to} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline" aria-label={`View details for match ${match.match_id}`}>Match details <FiArrowUpRight aria-hidden="true" /></Link>
  </div>
);

export const PublicMatchCard = ({ match, heroes }: { match: TPublicMatches; heroes?: Record<string, THero> }) => {
  const rank = getRank(match.avg_rank_tier);
  return (
    <Card className="min-w-0 transition-colors hover:ring-primary/35">
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RankImage avg_rank_tier={match.avg_rank_tier ?? 0} />
            <div><p className="text-xs text-muted-foreground">Average rank</p><p className="text-sm font-semibold">{rank.name}</p></div>
          </div>
          <div className="flex items-center gap-2"><Badge variant="outline" className="capitalize">{getGameModeName(match.game_mode)}</Badge><span className="text-xs font-medium text-muted-foreground tabular-nums">#{match.match_id}</span></div>
        </div>
        <div className="space-y-2 rounded-lg bg-background/40 p-2 sm:p-3">
          <HeroTeam ids={match.radiant_team} heroes={heroes} side="radiant" won={hasMatchEnded(match) && match.radiant_win} />
          <div className="h-px bg-border/40" />
          <HeroTeam ids={match.dire_team} heroes={heroes} side="dire" won={hasMatchEnded(match) && !match.radiant_win} />
        </div>
        <MatchFooter match={match} to={`/matches/public/${match.match_id}`} />
      </CardContent>
    </Card>
  );
};

const ProTeam = ({ name, id, score, side, won, logo, picks, heroes, loading }: { name: string; id: number; score: number; side: "radiant" | "dire"; won: boolean; logo?: string; picks?: number[]; heroes?: Record<string, THero>; loading: boolean }) => (
  <div className="space-y-2">
  <div className="flex min-w-0 items-center gap-3">
    <TeamLogo name={name || (side === "radiant" ? "Radiant" : "Dire")} src={logo} className="size-10 shrink-0 rounded-lg" />
    <div className="min-w-0 flex-1">
      {id && name ? <Link to={`/teams/${id}`} className="block truncate text-sm font-semibold hover:underline" title={name}>{name}</Link> : <span className="block truncate text-sm font-semibold" title={name || undefined}>{name || (side === "radiant" ? "Radiant" : "Dire")}</span>}
      <div className="mt-0.5 flex items-center gap-2"><span className="text-xs text-muted-foreground capitalize">{side}</span><Winner won={won} /></div>
    </div>
    <span className={`text-2xl font-bold tabular-nums ${won ? "text-foreground" : "text-muted-foreground"}`}>{score ?? "—"}</span>
  </div>
    {loading ? <p className="text-xs text-muted-foreground">Loading picks…</p> : picks?.length ? <div className="flex flex-wrap gap-1" aria-label={`${side} heroes`}>{picks.map((id) => <HeroPortrait key={id} id={id} heroes={heroes} />)}</div> : <p className="text-xs text-muted-foreground">Picks unavailable</p>}
  </div>
);

export const ProMatchCard = ({ match, logos, heroes }: { match: TProMatch; logos?: Record<string, string>; heroes?: Record<string, THero> }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } }, { rootMargin: "200px" });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);
  const { data, status } = useGetMatch(match.match_id, visible);
  const picks: MatchPicks | undefined = data ? getMatchPicks(data) : undefined;
  return <div ref={ref}><Card className="min-w-0 transition-colors hover:ring-primary/35">
    <CardContent className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-semibold text-primary" title={match.league_name || undefined}>{match.league_name || "Unknown league"}</span>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">#{match.match_id}</span>
      </div>
      <div className="space-y-3 rounded-lg bg-background/40 p-2 sm:p-3">
        <ProTeam name={match.radiant_name} id={match.radiant_team_id} score={match.radiant_score} side="radiant" logo={logos?.[match.radiant_team_id]} won={hasMatchEnded(match) && match.radiant_win} picks={picks?.radiant} heroes={heroes} loading={!visible || status === "pending"} />
        <div className="h-px bg-border/40" />
        <ProTeam name={match.dire_name} id={match.dire_team_id} score={match.dire_score} side="dire" logo={logos?.[match.dire_team_id]} won={hasMatchEnded(match) && !match.radiant_win} picks={picks?.dire} heroes={heroes} loading={!visible || status === "pending"} />
      </div>
      <MatchFooter match={match} to={`/matches/professional/${match.match_id}`} />
    </CardContent>
  </Card></div>;
};

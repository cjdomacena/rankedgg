import { useState } from "react";
import { BiCheckCircle, BiXCircle } from "react-icons/bi";
import { FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { Link } from "react-router";
import { filterTeamMatches, formatStartTime } from "../../utils";
import { useGetTeamMatches } from "../api";
import type { TTeamMatches } from "../types";
import { isNotFound, teamRecords } from "../components/TeamDetail/data";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Props = { id: number; interval: number };

const OpponentLogo = ({ name, src }: { name: string; src?: string }) => {
  const [failed, setFailed] = useState<string>();
  return <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center overflow-hidden rounded bg-muted text-xs font-bold">{src && failed !== src ? <img src={src} alt="" loading="lazy" className="size-full object-contain" onError={() => setFailed(src)} /> : Array.from(name)[0]?.toUpperCase() || "?"}</span>;
};

export const TeamMatchList = ({ data, interval, loading, error, refetch }: { data?: unknown; interval: number; loading: boolean; error?: Error | null; refetch?: () => unknown }) => {
  const matches = filterTeamMatches(teamRecords<TTeamMatches>(data), interval);
  if (loading) return <div role="status" aria-label="Loading matches" className="divide-y divide-border">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-20 w-full" />)}</div>;
  if (error && !isNotFound(error)) return <div className="flex flex-col items-center gap-3 border-y border-border/60 py-5 text-center"><p className="text-sm text-muted-foreground">Couldn’t load matches. Please try again.</p>{refetch && <Button variant="outline" size="sm" onClick={() => refetch()}><FiRefreshCw aria-hidden="true" />Try again</Button>}</div>;
  if (!matches.length) return <p className="border-y border-border/60 py-5 text-center text-sm text-muted-foreground">No matches found in the last {interval} {interval === 1 ? "month" : "months"}.</p>;

  return <ul className="divide-y divide-border">{matches.map((match) => {
    const victory = match.radiant === match.radiant_win;
    const name = match.opposing_team_name?.trim() || (match.opposing_team_id ? `Team ${match.opposing_team_id}` : "Unknown opponent");
    return <li key={match.match_id} className="py-3 sm:py-4">
      <div className="mb-3 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground"><span className="truncate">{match.league_name || "Professional match"}</span><span className="shrink-0">{formatStartTime(match.start_time, match.duration)}</span></div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3"><span className={cn("flex shrink-0 items-center gap-1 text-xs font-semibold", victory ? "text-emerald-400" : "text-red-400")}>{victory ? <BiCheckCircle aria-hidden="true" className="size-4" /> : <BiXCircle aria-hidden="true" className="size-4" />}{victory ? "Victory" : "Defeat"}</span><span className="text-xs text-muted-foreground">vs</span><span className="flex min-w-0 items-center gap-2"><OpponentLogo name={name} src={match.opposing_team_logo} />{match.opposing_team_id ? <Link to={`/teams/${match.opposing_team_id}`} className="min-w-0 truncate text-sm font-semibold hover:underline" title={name}>{name}</Link> : <span className="min-w-0 truncate text-sm font-semibold" title={name}>{name}</span>}</span></div>
        <Link to={`/matches/professional/${match.match_id}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>Match details<FiArrowRight aria-hidden="true" /></Link>
      </div>
    </li>;
  })}</ul>;
};

const TeamMatches = ({ id, interval }: Props) => {
  const { data, error, status, refetch } = useGetTeamMatches(id);
  return <TeamMatchList data={data} interval={interval} loading={status === "pending"} error={error} refetch={refetch} />;
};

export default TeamMatches;

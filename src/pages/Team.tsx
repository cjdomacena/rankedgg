import { useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { FiArrowLeft, FiRefreshCw, FiUsers } from "react-icons/fi";
import { useGetPlayers, useGetTeam, useGetTeamHeroes } from "../api";
import type { TMatchup, TPlayers, TTeam } from "../types";
import HeroMatchupCard from "../components/Heroes/Matchups/HeroMatchupCard";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import PlayerCard from "../components/Players/PlayerCard";
import PlayerCardLoading from "../components/Players/PlayerCardLoading";
import TeamHeader from "../components/TeamDetail/TeamHeader";
import { isNotFound, teamName, teamRecords } from "../components/TeamDetail/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import TeamMatches from "./TeamMatches";

type QueryResult = { data?: unknown; error?: Error | null; isPending?: boolean; status?: string; refetch?: () => unknown };

type DetailProps = {
  id: number;
  team: QueryResult;
  players: QueryResult;
  heroes: QueryResult;
};

const Empty = ({ children }: { children: string }) => <p className="border-y border-border/60 py-5 text-center text-sm text-muted-foreground">{children}</p>;

const Unavailable = ({ name, retry }: { name: string; retry?: () => unknown }) => <div className="flex flex-col items-center gap-3 border-y border-border/60 py-5 text-center"><p className="text-sm text-muted-foreground">Couldn’t load {name}. Please try again.</p>{retry && <Button variant="outline" size="sm" onClick={() => retry()}><FiRefreshCw aria-hidden="true" />Try again</Button>}</div>;

const isLoading = (query: QueryResult) => query.status ? query.status === "pending" : query.isPending === true || (query.data === undefined && !query.error);
const isEmpty = (value: unknown) => value === null || (typeof value === "object" && value !== null && "error" in value) || (Array.isArray(value) && value.length === 0);
const getTeam = (value: unknown): TTeam | undefined => {
  if (isEmpty(value) || typeof value !== "object" || value === null || Array.isArray(value)) return;
  const team = value as TTeam;
  return Number(team.team_id) > 0 ? team : undefined;
};

const HeroStats = ({ heroes }: { heroes: TMatchup[] }) => {
  const [wins, setWins] = useState("");
  const [games, setGames] = useState("");
  const maxWins = Math.max(0, ...heroes.map((hero) => hero.wins ?? 0));
  const maxGames = Math.max(0, ...heroes.map((hero) => hero.games_played ?? 0));
  const minWins = Number(wins) || 0;
  const minGames = Number(games) || 0;
  const filtered = heroes.filter((hero) => (hero.wins ?? 0) >= minWins && (hero.games_played ?? 0) >= minGames);

  return <>
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">Minimum wins<Input type="number" min={0} max={maxWins} value={wins} placeholder="No minimum" onChange={(event) => setWins(event.target.value)} /></label>
      <label className="flex flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">Minimum games<Input type="number" min={0} max={maxGames} value={games} placeholder="No minimum" onChange={(event) => setGames(event.target.value)} /></label>
      {(wins || games) && <Button variant="ghost" size="sm" onClick={() => { setWins(""); setGames(""); }}>Clear filters</Button>}
    </div>
    {filtered.length ? <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((hero) => <div key={hero.hero_id} className="border-b border-border/60"><HeroMatchupCard hero={hero} variant="row" /></div>)}</div> : <Empty>No heroes match these filters.</Empty>}
  </>;
};

export const TeamDetail = ({ id, team, players, heroes }: DetailProps) => {
  const [interval, setInterval] = useState(1);
  const teamData = getTeam(team.data);
  const roster = teamRecords<TPlayers>(players.data);
  const heroData = teamRecords<TMatchup>(heroes.data);
  const current = roster.filter((player) => player.is_current_team_member);
  const former = roster.filter((player) => !player.is_current_team_member);
  const maxWins = Math.max(0, ...roster.map((player) => player.wins ?? 0));
  const playerSection = (list: TPlayers[], empty: string) => {
    if (!list.length) return <Empty>{empty}</Empty>;
    return <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{list.map((player, index) => <li key={player.account_id ?? index} className="border-b border-border/60"><PlayerCard player={player} max={maxWins || 1} variant="row" /></li>)}</ul>;
  };

  if (team.error && isNotFound(team.error) || !isLoading(team) && !teamData && !team.error) return <Navigate to="/error/team-not-found" replace />;

  return <PrimaryLayout><div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><Link to="/" className="hover:text-foreground">Home</Link><span aria-hidden="true">/</span><Link to="/teams" className="hover:text-foreground">Teams</Link><span aria-hidden="true">/</span><span className="font-semibold text-foreground">{teamData ? teamName(teamData) : "Team"}</span></nav>
    {isLoading(team) ? <div role="status" aria-label="Loading team" className="border-b border-border py-6"><Skeleton className="mb-5 size-20 rounded-xl" /><Skeleton className="mb-3 h-8 w-48" /><Skeleton className="h-20 w-full" /></div> : team.error ? <Unavailable name="this team" retry={team.refetch} /> : teamData ? <>
      <TeamHeader team={teamData} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <section aria-labelledby="team-matches" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="team-matches" className="text-xl font-bold tracking-tight">Recent matches</h2><p className="text-xs text-muted-foreground">Professional matches and opponents.</p></div><label className="flex items-center gap-2 text-xs text-muted-foreground">Match interval<NativeSelect value={interval} onChange={(event) => setInterval(Number(event.target.value))}>{[1, 2, 3, 4, 5, 6].map((month) => <NativeSelectOption key={month} value={month}>{month} {month === 1 ? "month" : "months"}</NativeSelectOption>)}</NativeSelect></label></div>
          <div className="grid gap-3"><TeamMatches id={id} interval={interval} /></div>
        </section>
        <section aria-labelledby="team-roster" className="min-w-0 space-y-5">
          <div><h2 id="team-roster" className="flex items-center gap-2 text-xl font-bold tracking-tight"><FiUsers aria-hidden="true" className="size-5 text-accent-foreground" />Roster</h2><p className="text-xs text-muted-foreground">Current and former team members.</p></div>
          {isLoading(players) ? <div role="status" aria-label="Loading roster" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">{Array.from({ length: 3 }, (_, index) => <PlayerCardLoading key={index} />)}</div> : players.error && !isNotFound(players.error) ? <Unavailable name="the roster" retry={players.refetch} /> : <>
            <div className="space-y-3"><h3 className="text-sm font-semibold">Active players <span className="text-muted-foreground">({current.length})</span></h3>{playerSection(current, "No active players are listed for this team.")}</div>
            <div className="space-y-3"><h3 className="text-sm font-semibold">Former players <span className="text-muted-foreground">({former.length})</span></h3>{playerSection(former, "No former players are listed for this team.")}</div>
          </>}
        </section>
      </div>
      <section aria-labelledby="team-heroes" className="space-y-4">
        <div><h2 id="team-heroes" className="text-xl font-bold tracking-tight">Hero stats</h2><p className="text-xs text-muted-foreground">Wins and games played by hero.</p></div>
        {isLoading(heroes) ? <div role="status" aria-label="Loading hero stats" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-20 rounded-lg" />)}</div> : heroes.error && !isNotFound(heroes.error) ? <Unavailable name="hero stats" retry={heroes.refetch} /> : heroData.length ? <HeroStats heroes={heroData} /> : <Empty>No hero stats are available for this team.</Empty>}
      </section>
    </> : null}
    <Link to="/teams" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><FiArrowLeft aria-hidden="true" />Back to teams</Link>
  </div></PrimaryLayout>;
};

const Team = () => {
  const { id } = useParams();
  const teamId = Number(id);
  if (!Number.isInteger(teamId) || teamId <= 0) return <Navigate to="/error/team-not-found" replace />;
  return <TeamQueries key={teamId} id={teamId} />;
};

const TeamQueries = ({ id: teamId }: { id: number }) => {
  const team = useGetTeam(teamId);
  const players = useGetPlayers(teamId);
  const heroes = useGetTeamHeroes(teamId);
  return <TeamDetail id={teamId} team={team} players={players} heroes={heroes} />;
};

export default Team;

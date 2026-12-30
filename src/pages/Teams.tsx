import { useMemo, useState } from "react";
import { FiArrowRight, FiRefreshCw, FiSearch, FiUsers } from "react-icons/fi";
import { useGetTeams, useTeamSearch } from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import TeamCard from "../components/Teams/TeamCard";
import { isActiveTeam, rankTeams, selectTeams, type TeamSort } from "../components/Teams/data";
import { useDebounced } from "../components/Search/usePlayerSearch";

const PAGE_SIZE = 15;

export const meta = () => [{ title: "Teams | RankedGG" }];

const Teams = () => {
  const { data, status, refetch } = useGetTeams();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TeamSort>("rating");
  const [active, setActive] = useState(false);
  const [show, setShow] = useState(PAGE_SIZE);
  const debounced = useDebounced(query);
  const searchQuery = query.trim();
  const searching = searchQuery.length >= 2 || /^\d$/.test(searchQuery);
  const search = useTeamSearch(searching ? debounced.trim() : "");
  const ranked = useMemo(() => rankTeams(data ?? []), [data]);
  const ranks = useMemo(() => new Map(ranked.map(({ team, rank }) => [team.team_id, rank])), [ranked]);
  const filtered = useMemo(() => searching ? selectTeams((search.data ?? []).map((team) => ({ team, rank: ranks.get(team.team_id) })), "", sort, active) : selectTeams(ranked, "", sort, active), [ranked, searching, search.data, sort, active, ranks]);
  const activeCount = ranked.filter(({ team }) => isActiveTeam(team)).length;
  const filteredOn = Boolean(searchQuery || active || sort !== "rating");
  const waiting = searching && (searchQuery !== debounced.trim() || search.isFetching);
  const failed = searching ? search.isError : status === "error";
  const loading = searching ? waiting : status === "pending";
  const clear = () => { setQuery(""); setSort("rating"); setActive(false); setShow(PAGE_SIZE); };

  return <PrimaryLayout><div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
    <header className="space-y-2"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary"><FiUsers aria-hidden="true" className="size-4" />Pro scene</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Teams</h1><p className="text-sm text-muted-foreground">Explore the top 100 Dota 2 teams by rating, win rate, and recent activity.</p></header>

    <div className="mt-6 grid gap-4 border-y border-border py-4 sm:grid-cols-3 sm:gap-6">
      <div><p className="text-xs text-muted-foreground">Teams ranked</p><p className="mt-1 text-2xl font-bold tabular-nums">{status === "success" ? ranked.length : "—"}</p></div>
      <div className="sm:border-l sm:border-border sm:pl-6"><p className="text-xs text-muted-foreground">Active in the last 60 days</p><p className="mt-1 text-2xl font-bold tabular-nums">{status === "success" ? activeCount : "—"}</p></div>
      <div className="sm:border-l sm:border-border sm:pl-6"><p className="text-xs text-muted-foreground">Highest rating</p><p className="mt-1 text-2xl font-bold tabular-nums">{ranked[0]?.team.rating != null ? Math.round(ranked[0].team.rating).toLocaleString("en-US") : "—"}</p></div>
    </div>

    <div className="mt-6 flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-end">
      <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">Search teams<span className="relative"><FiSearch aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" /><Input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setShow(PAGE_SIZE); }} placeholder="Team name, tag, or ID…" className="h-9 pl-9" /></span></label>
      <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:w-44">Sort by<NativeSelect value={sort} onChange={(event) => { setSort(event.target.value as TeamSort); setShow(PAGE_SIZE); }} className="w-full"><NativeSelectOption value="rating">Rating</NativeSelectOption><NativeSelectOption value="winrate">Win rate</NativeSelectOption><NativeSelectOption value="recent">Most recent match</NativeSelectOption><NativeSelectOption value="name">Name A–Z</NativeSelectOption></NativeSelect></label>
      <Button variant={active ? "secondary" : "outline"} aria-pressed={active} onClick={() => { setActive(!active); setShow(PAGE_SIZE); }} className="h-9">Active in 60 days</Button>
      {filteredOn && <Button variant="ghost" onClick={clear} className="h-9">Clear filters</Button>}
    </div>

    <section aria-labelledby="team-rankings" className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="team-rankings" className="text-xl font-bold tracking-tight">{searching ? "Search results" : "Team rankings"}</h2><p role="status" className="text-xs text-muted-foreground">{loading ? searching ? "Searching all teams…" : "Loading teams…" : failed ? "Teams unavailable" : `Showing ${Math.min(show, filtered.length)} of ${filtered.length} teams${searching ? " · up to 50 search results" : ""}`}</p></div>
      {searchQuery && !searching && <p className="text-xs text-muted-foreground">Type at least 2 characters to search all teams.</p>}
      {loading ? <div role="status" aria-label={searching ? "Searching teams" : "Loading teams"} className="space-y-2">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-20 w-full rounded-xl" />)}</div> : failed ? <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center"><FiRefreshCw aria-hidden="true" className="size-6 text-muted-foreground" /><h3 className="font-semibold">{searching ? "Couldn’t search teams" : "Couldn’t load teams"}</h3><p className="text-sm text-muted-foreground">OpenDota is unavailable right now. Please try again.</p><Button variant="outline" onClick={() => searching ? search.refetch() : refetch()}>Try again</Button></div> : filtered.length ? <>
        <div aria-hidden="true" className="hidden grid-cols-[3rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_1.5rem] gap-3 px-4 text-xs font-medium text-muted-foreground lg:grid"><span>Rank</span><span>Team</span><span>Rating</span><span>Win rate</span><span>W / L</span><span>Last match</span></div>
        <ul className="divide-y divide-border">{filtered.slice(0, show).map(({ team, rank }) => <li key={team.team_id}><TeamCard team={team} index={rank} variant="row" /></li>)}</ul>
        {show < filtered.length && <div className="flex justify-center pt-2"><Button variant="outline" onClick={() => setShow(show + PAGE_SIZE)}>Show more teams <FiArrowRight aria-hidden="true" /></Button></div>}
      </> : <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center"><FiSearch aria-hidden="true" className="size-6 text-muted-foreground" /><h3 className="font-semibold">No teams found</h3><p className="text-sm text-muted-foreground">{searching ? "Try a different name, tag, or team ID." : "Try a different name or clear your filters."}</p><Button variant="outline" onClick={clear}>Clear filters</Button></div>}
    </section>
  </div></PrimaryLayout>;
};

export default Teams;

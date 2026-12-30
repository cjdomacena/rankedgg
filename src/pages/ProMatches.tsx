import { useState } from "react";
import { useGetProMatches, useGetTeamLogos, useInitialHeroes } from "../api";
import { FilterSelect, MatchFilters, MatchHub, MatchLoading, MatchResults, MatchState } from "../components/MatchLists/MatchHub";
import { ProMatchCard } from "../components/MatchLists/MatchCards";
import { filterPro, getLeagues, sortMatches, type Sort } from "../components/MatchLists/data";
import type { TProMatch } from "../types";

const ProMatches = () => {
  const { data, status, refetch } = useGetProMatches();
  const { data: logos } = useGetTeamLogos();
  const { data: heroes } = useInitialHeroes();
  const matches: TProMatch[] = Array.isArray(data) ? data : [];
  const [search, setSearch] = useState("");
  const [league, setLeague] = useState("");
  const [sort, setSort] = useState<Sort>("latest");
  const filtered = Boolean(search.trim() || league);
  const clear = () => { setSearch(""); setLeague(""); };
  const visible = sortMatches(filterPro(matches, search, league), sort);
  const leagues = getLeagues(matches).map((name) => ({ value: name, label: name }));
  if (matches.some((match) => !match.league_name)) leagues.push({ value: "unknown", label: "Unknown league" });

  return (
    <MatchHub kind="pro">
      <MatchFilters kind="pro" search={search} onSearch={setSearch} sort={sort} onSort={setSort}>
        <FilterSelect label="League" value={league} onChange={setLeague} options={leagues} />
      </MatchFilters>
      <MatchResults title="Pro matches" count={status === "success" ? visible.length : undefined} total={matches.length} filtered={filtered} loading={status === "pending"} onClear={clear}>
        {status === "pending" ? <MatchLoading /> : status === "error" ? <MatchState kind="error" onAction={() => { void refetch(); }} /> : visible.length ? (
          <div className="grid gap-4 md:grid-cols-2">{visible.map((match) => <ProMatchCard key={match.match_id} match={match} logos={logos} heroes={heroes} />)}</div>
        ) : <MatchState kind={filtered ? "filtered" : "empty"} onAction={clear} />}
      </MatchResults>
    </MatchHub>
  );
};

export default ProMatches;

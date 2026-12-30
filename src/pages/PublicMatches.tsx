import { useState } from "react";
import { getGameModeName } from "../../utils";
import { useGetPublicMatches, useInitialHeroes } from "../api";
import { FilterSelect, MatchFilters, MatchHub, MatchLoading, MatchResults, MatchState } from "../components/MatchLists/MatchHub";
import { PublicMatchCard } from "../components/MatchLists/MatchCards";
import { filterPublic, getPublicModes, RANKS, sortMatches, type Sort } from "../components/MatchLists/data";
import type { TPublicMatches } from "../types";

const PublicMatches = () => {
  const { data, status, refetch } = useGetPublicMatches();
  const { data: heroes } = useInitialHeroes();
  const matches: TPublicMatches[] = Array.isArray(data) ? data : [];
  const [search, setSearch] = useState("");
  const [rank, setRank] = useState("");
  const [mode, setMode] = useState("");
  const [sort, setSort] = useState<Sort>("latest");
  const filtered = Boolean(search.trim() || rank || mode);
  const clear = () => { setSearch(""); setRank(""); setMode(""); };
  const visible = sortMatches(filterPublic(matches, search, rank, mode), sort);

  return (
    <MatchHub kind="public">
      <MatchFilters kind="public" search={search} onSearch={setSearch} sort={sort} onSort={setSort}>
        <FilterSelect label="Rank medal" value={rank} onChange={setRank} options={[
          ...RANKS.map((name, index) => ({ value: String(index + 1), label: name })),
          { value: "unknown", label: "Uncalibrated / N/A" },
        ]} />
        <FilterSelect label="Game mode" value={mode} onChange={setMode} options={getPublicModes(matches).map((value) => ({ value: String(value), label: getGameModeName(value) }))} />
      </MatchFilters>
      <MatchResults title="Public matches" count={status === "success" ? visible.length : undefined} total={matches.length} filtered={filtered} loading={status === "pending"} onClear={clear}>
        {status === "pending" ? <MatchLoading /> : status === "error" ? <MatchState kind="error" onAction={() => { void refetch(); }} /> : visible.length ? (
          <div className="grid gap-4 md:grid-cols-2">{visible.map((match) => <PublicMatchCard key={match.match_id} match={match} heroes={heroes} />)}</div>
        ) : <MatchState kind={filtered ? "filtered" : "empty"} onAction={clear} />}
      </MatchResults>
    </MatchHub>
  );
};

export default PublicMatches;

import { LoaderCircle } from "lucide-react";
import { useState, type ReactNode, type SubmitEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseSearch } from "../../utils/player";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import PlayerSummary from "../components/Search/PlayerSummary";
import {
  getSearchErrorMessage,
  MIN_NAME_LENGTH,
  useHydrated,
  usePlayerSearch,
} from "../components/Search/usePlayerSearch";

const PAGE_SIZE = 25;

export const meta = () => [{ title: "Player search | RankedGG" }];

const Message = ({ children }: { children: ReactNode }) => (
  <div
    role="status"
    className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center text-muted-foreground"
  >
    {children}
  </div>
);

const SearchForm = ({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (value: string) => void;
}) => {
  const [value, setValue] = useState(query);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="search"
        name="q"
        aria-label="Player name or ID"
        placeholder="Player name or ID…"
        className="h-10 min-w-0 flex-1"
        value={value}
        onChange={(e) => setValue(e.currentTarget.value)}
      />
      <Button type="submit" variant="secondary" className="h-10 px-4">
        Search
      </Button>
    </form>
  );
};

const Results = ({ query }: { query: string }) => {
  const target = parseSearch(query);
  const name = target?.type === "name" ? target.query : "";
  const { data, error, isFetching, refetch } = usePlayerSearch(name);
  const [show, setShow] = useState(PAGE_SIZE);

  if (!target) {
    return (
      <Message>Search by player name, match ID, account ID or SteamID64.</Message>
    );
  }
  if (target.type !== "name") {
    return (
      <Message>
        <p>“{query}” is an ID.</p>
        <div className="flex flex-wrap justify-center gap-2">
          {target.accountId ? (
            <Link
              to={`/players/${target.accountId}`}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Open player {target.accountId}
            </Link>
          ) : null}
          {target.type === "id" ? (
            <Link
              to={`/matches/${target.matchId}`}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Open match {target.matchId}
            </Link>
          ) : null}
        </div>
      </Message>
    );
  }
  if (name.length < MIN_NAME_LENGTH) {
    return <Message>Type at least {MIN_NAME_LENGTH} characters.</Message>;
  }
  if (isFetching) {
    return (
      <Message>
        <LoaderCircle className="size-5 animate-spin" />
        Searching players…
      </Message>
    );
  }
  if (error) {
    return (
      <Message>
        <p>{getSearchErrorMessage(error)}</p>
        <Button variant="outline" size="lg" onClick={() => refetch()}>
          Retry search
        </Button>
      </Message>
    );
  }
  // not fetched yet, e.g. while offline
  if (!data) return <Message>Waiting for a connection…</Message>;
  if (!data.length) return <Message>No players found for “{name}”.</Message>;

  return (
    <>
      <ul className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        {data.slice(0, show).map((player) => (
          <li key={player.account_id}>
            <Link
              to={`/players/${player.account_id}`}
              className="flex items-center gap-3 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted"
            >
              <PlayerSummary player={player} />
            </Link>
          </li>
        ))}
      </ul>
      {show < data.length ? (
        <Button
          variant="outline"
          size="lg"
          className="mt-4 w-full"
          onClick={() => setShow(show + PAGE_SIZE)}
        >
          Show more
        </Button>
      ) : null}
    </>
  );
};

const PlayerSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const hydrated = useHydrated();
  // the server-rendered shell is the same for every query
  const query = hydrated ? (searchParams.get("q")?.trim() ?? "") : "";

  return (
    <PrimaryLayout>
      <div className="container mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
        <h1 className="text-2xl font-black">Player search</h1>
        <SearchForm
          key={`form-${query}`}
          query={query}
          onSearch={(value) => setSearchParams(value ? { q: value } : {})}
        />
        <Results key={`results-${query}`} query={query} />
      </div>
    </PrimaryLayout>
  );
};

export default PlayerSearch;

import { LoaderCircle, Search, Swords, UserRound } from "lucide-react";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { useNavigate } from "react-router";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { parseSearch } from "../../../utils/player";
import PlayerSummary from "./PlayerSummary";
import {
  getSearchErrorMessage,
  MIN_NAME_LENGTH,
  useDebounced,
  usePlayerSearch,
} from "./usePlayerSearch";

const MAX_RESULTS = 8;

const Status = ({ children }: { children: ReactNode }) => (
  <div
    role="status"
    className="flex items-center justify-center gap-2 px-4 py-6 text-center text-sm text-muted-foreground"
  >
    {children}
  </div>
);

type ContentProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  onSelect: (to: string) => void;
};

// mounted only while the dialog is open, which resets the search on close
const PaletteContent = ({ inputRef, onSelect }: ContentProps) => {
  const [input, setInput] = useState("");
  const target = parseSearch(input);
  const name = target?.type === "name" ? target.query : "";
  const debounced = useDebounced(name);
  const { data, error, isFetching, refetch } = usePlayerSearch(debounced);
  const isWaiting = name !== debounced || isFetching;

  const playerItem = (accountId: string) => (
    <CommandItem
      value={`player-${accountId}`}
      onSelect={() => onSelect(`/players/${accountId}`)}
    >
      <UserRound />
      <span className="truncate">Open player {accountId}</span>
    </CommandItem>
  );

  const renderResults = () => {
    if (!target) {
      return (
        <Status>
          Search by player name, match ID, account ID or SteamID64.
        </Status>
      );
    }
    if (target.type === "id") {
      return (
        <CommandGroup heading="Open by ID">
          <CommandItem
            value={`match-${target.matchId}`}
            onSelect={() => onSelect(`/matches/${target.matchId}`)}
          >
            <Swords />
            <span className="truncate">Open match {target.matchId}</span>
          </CommandItem>
          {target.accountId && playerItem(target.accountId)}
        </CommandGroup>
      );
    }
    if (target.type === "steam") {
      return (
        <CommandGroup heading="Steam ID">
          {playerItem(target.accountId)}
        </CommandGroup>
      );
    }
    if (name.length < MIN_NAME_LENGTH) {
      return <Status>Type at least {MIN_NAME_LENGTH} characters.</Status>;
    }
    if (isWaiting) {
      return (
        <Status>
          <LoaderCircle className="size-4 animate-spin" />
          Searching players…
        </Status>
      );
    }
    if (error) {
      return (
        <>
          <Status>{getSearchErrorMessage(error)}</Status>
          <CommandGroup>
            <CommandItem value="retry" onSelect={() => refetch()}>
              Retry search
            </CommandItem>
          </CommandGroup>
        </>
      );
    }
    // not fetched yet, e.g. while offline
    if (!data) return <Status>Waiting for a connection…</Status>;
    if (!data.length) {
      return <Status>No players found for “{name}”.</Status>;
    }
    return (
      <CommandGroup heading="Players">
        {data.slice(0, MAX_RESULTS).map((player) => (
          <CommandItem
            key={player.account_id}
            value={`player-${player.account_id}`}
            onSelect={() => onSelect(`/players/${player.account_id}`)}
          >
            <PlayerSummary player={player} />
          </CommandItem>
        ))}
        <CommandItem
          value="see-all"
          onSelect={() => onSelect(`/search?q=${encodeURIComponent(name)}`)}
        >
          <Search />
          <span className="truncate">See all results for “{name}”</span>
        </CommandItem>
      </CommandGroup>
    );
  };

  return (
    // results are already filtered by the server
    <Command shouldFilter={false} label="Search players and matches">
      <CommandInput
        ref={inputRef}
        value={input}
        onValueChange={setInput}
        placeholder="Player name or ID…"
        className="text-base sm:text-sm"
      />
      <CommandList className="max-h-[min(24rem,60dvh)]">
        {renderResults()}
        <CommandGroup heading="More">
          <CommandItem value="search-page" onSelect={() => onSelect(input.trim() ? `/search?q=${encodeURIComponent(input.trim())}` : "/search")}>
            <Search />
            <span className="truncate">{input.trim() ? `Open full search for “${input.trim()}”` : "Open search page"}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const SearchPalette = ({ open, onOpenChange }: Props) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        // focuses the input on touch devices too
        initialFocus={inputRef}
        showCloseButton={false}
        className="top-16 translate-y-0 grid-cols-[minmax(0,1fr)] p-0 sm:top-[15vh] sm:max-w-lg"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">
          Search for a player or open a match by ID.
        </DialogDescription>
        <PaletteContent inputRef={inputRef} onSelect={handleSelect} />
      </DialogContent>
    </Dialog>
  );
};

export default SearchPalette;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCdnUrl } from "../../../utils";
import HeroTooltip from "../Heroes/HeroTooltip";
import {
  MATCHUP_WEIGHT,
  PRIOR_GAMES,
  rankSuggestions,
} from "../../../utils/draft";
import RoleSelect from "./RoleSelect";
import { formatRate, type TDraftHero } from "./types";
import type { TEnemyMatchupState } from "./useEnemyMatchups";

const SHOWN = 10;

type Props = {
  heroes: TDraftHero[];
  picked: ReadonlySet<number>;
  enemyCount: number;
  matchups: TEnemyMatchupState;
  isTeamFull: boolean;
  onAdd: (id: number) => void;
};

const Suggestions = ({
  heroes,
  picked,
  enemyCount,
  matchups,
  isTeamFull,
  onAdd,
}: Props) => {
  const [role, setRole] = useState("");
  const { loaded, pending, failed, isRateLimited, retry } = matchups;
  // waiting for every enemy stops the list reshuffling under the pointer
  const isLoading = pending.size > 0;
  const suggestions = rankSuggestions(
    heroes.filter((hero) => !role || hero.roles.includes(role)),
    picked,
    loaded
  ).slice(0, SHOWN);

  return (
    <section
      aria-labelledby="draft-suggestions"
      className="min-w-0 space-y-3 rounded-xl border bg-card p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="draft-suggestions" className="font-bold">
          Suggestions for your team
        </h2>
        <RoleSelect heroes={heroes} value={role} onChange={setRole} />
      </div>

      <p className="text-xs text-muted-foreground">
        {isLoading
          ? "Loading pro matchups…"
          : loaded.length
          ? `Counters only, pro matches past year; ally synergy not included. Score: ${MATCHUP_WEIGHT * 100}% win rate vs their picks (small samples pulled toward 50% with a ${PRIOR_GAMES}-game prior) + ${Math.round((1 - MATCHUP_WEIGHT) * 100)}% public win rate.`
          : enemyCount
            ? "Without matchup data, heroes are ranked by public win rate."
            : "Top public win rates, all ranks. Add enemy picks to see counters (pro matches past year; ally synergy not included)."}
      </p>

      {failed.size > 0 ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-destructive/15 p-2 text-sm"
        >
          <span>
            {isRateLimited
              ? "OpenDota rate limit reached. Wait a minute, then retry."
              : "Couldn't load matchups (OpenDota may be down or rate limiting)."}{" "}
            Missing {failed.size} of {enemyCount} enemies.
          </span>
          <Button size="sm" variant="outline" onClick={retry}>
            Retry
          </Button>
        </div>
      ) : null}

      {isTeamFull ? (
        <p className="text-sm">Your team is full. Remove a hero to add one.</p>
      ) : null}

      {isLoading ? (
        <div role="status" aria-label="Loading matchups" className="space-y-1">
          {Array.from({ length: SHOWN }, (_, row) => (
            <Skeleton key={row} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <ol className="space-y-1">
          {suggestions.map(
            ({ hero, score, matchupRate, publicRate, games }) => (
              <li key={hero.id}>
                <button
                  type="button"
                  disabled={isTeamFull}
                  onClick={() => onAdd(hero.id)}
                  className="flex w-full items-center gap-2 rounded-lg p-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60"
                >
                  <HeroTooltip heroId={hero.id} hero={hero} focusable={false}>
                    <img src={getCdnUrl(hero.img)} alt="" loading="lazy" className="h-9 w-16 shrink-0 rounded bg-muted object-cover" />
                  </HeroTooltip>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {hero.localized_name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {matchupRate === null
                        ? null
                        : `vs picks ${formatRate(matchupRate)} (${games} pro games) · `}
                      public{" "}
                      {publicRate === null ? "n/a" : formatRate(publicRate)}
                    </span>
                  </span>
                  {matchupRate === null ? null : (
                    <span className="text-right text-sm font-bold tabular-nums">
                      {(score * 100).toFixed(1)}
                      <span className="block text-[0.65rem] font-normal text-muted-foreground">
                        score
                      </span>
                    </span>
                  )}
                </button>
              </li>
            )
          )}
        </ol>
      )}
      {!isLoading && suggestions.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          No heroes to suggest for this role.
        </p>
      ) : null}
    </section>
  );
};

export default Suggestions;

import { useEffect, useState } from "react";
import {
  data,
  useSearchParams,
  type ShouldRevalidateFunctionArgs,
} from "react-router";
import { CheckIcon, LinkIcon, RotateCcwIcon, SwordsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  addHero,
  parseDraft,
  removeHero,
  serializeDraft,
  setLane,
  type TDraft,
  type TTeamKey,
} from "../../utils/draft";
import { getRankStats, toTrendingHero } from "../../utils/trending";
import {
  cacheHeaders,
  getHeroes,
  getOpenDota,
  HOUR,
  loaderCacheHeaders,
} from "../api/opendota.server";
import HeroPicker from "../components/Draft/HeroPicker";
import LaneMap from "../components/Draft/LaneMap";
import Suggestions from "../components/Draft/Suggestions";
import TeamPanel from "../components/Draft/TeamPanel";
import { getSide, SIDE_NAMES } from "../components/Draft/types";
import { useEnemyMatchups } from "../components/Draft/useEnemyMatchups";
import PageHeader from "../components/Header/PageHeader";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import type { THeroStats } from "../types";
import type { Route } from "./+types/Draft";

export const loader = async () => {
  const [constants, stats] = await Promise.all([
    getHeroes(),
    getOpenDota<THeroStats[]>("/heroStats"),
  ]);
  const winRates = new Map(
    getRankStats(stats.map(toTrendingHero), []).map((hero) => [
      hero.id,
      hero.matches > 0 ? hero.winRate : null,
    ])
  );
  const heroes = Object.values(constants)
    .map(({ id, localized_name, img, icon, roles, primary_attr }) => ({
      id,
      localized_name,
      img,
      icon,
      roles,
      primary_attr,
      winRate: winRates.get(id) ?? null,
    }))
    .sort((a, b) => a.localized_name.localeCompare(b.localized_name, "en"));
  return data({ heroes }, { headers: cacheHeaders(HOUR) });
};

export const headers = loaderCacheHeaders;

export const meta = () => [{ title: "Draft Helper | RankedGG" }];

// the draft lives in the search params, which the loader never reads
export const shouldRevalidate = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) =>
  currentUrl.pathname === nextUrl.pathname &&
  currentUrl.search !== nextUrl.search
    ? false
    : defaultShouldRevalidate;

const Draft = ({ loaderData }: Route.ComponentProps) => {
  const { heroes } = loaderData;
  const heroesById = new Map(heroes.map((hero) => [hero.id, hero]));
  const [searchParams, setSearchParams] = useSearchParams();
  const draft = parseDraft(searchParams, new Set(heroesById.keys()));
  const picked = new Set([...draft.allies, ...draft.enemies]);
  const matchups = useEnemyMatchups(draft.enemies);
  const [pickingFor, setPickingFor] = useState<TTeamKey | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle"
  );

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = setTimeout(() => setCopyState("idle"), 3000);
    return () => clearTimeout(timeout);
  }, [copyState]);

  const update = (next: TDraft) =>
    setSearchParams(serializeDraft(next), {
      replace: true,
      preventScrollReset: true,
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <PrimaryLayout className="min-w-0 min-h-screen text-foreground">
      <div className="container mx-auto space-y-4 px-4 pt-8 pb-10 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PageHeader
            icon={<SwordsIcon className="mr-2 size-6" />}
            title="Draft Helper"
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Your side</span>
            <ToggleGroup
              aria-label="Your side"
              variant="outline"
              spacing={1}
              value={[draft.side]}
              onValueChange={([side]) => {
                if (side === "radiant" || side === "dire") {
                  update({ ...draft, side });
                }
              }}
            >
              {(["radiant", "dire"] as const).map((side) => (
                <ToggleGroupItem key={side} value={side}>
                  {SIDE_NAMES[side]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Button variant="outline" onClick={copyLink}>
              {copyState === "copied" ? <CheckIcon /> : <LinkIcon />}
              <span aria-live="polite">
                {copyState === "copied"
                  ? "Copied"
                  : copyState === "failed"
                    ? "Copy failed, use the address bar"
                    : "Copy link"}
              </span>
            </Button>
            <Button
              variant="ghost"
              disabled={picked.size === 0}
              onClick={() =>
                update({ ...draft, allies: [], enemies: [], lanes: {} })
              }
            >
              <RotateCcwIcon />
              Reset
            </Button>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {(["allies", "enemies"] as const).map((team) => (
            <TeamPanel
              key={team}
              team={team}
              side={getSide(team, draft.side)}
              heroes={draft[team].map((id) => heroesById.get(id)!)}
              onAdd={() => setPickingFor(team)}
              onRemove={(id) => update(removeHero(draft, id))}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <LaneMap
            draft={draft}
            heroes={heroesById}
            matchups={matchups}
            onAssign={(id, lane) => update(setLane(draft, id, lane))}
          />
          <Suggestions
            heroes={heroes}
            picked={picked}
            enemyCount={draft.enemies.length}
            matchups={matchups}
            isTeamFull={draft.allies.length >= 5}
            onAdd={(id) => update(addHero(draft, "allies", id))}
          />
        </div>
      </div>

      <HeroPicker
        team={pickingFor}
        count={pickingFor ? draft[pickingFor].length : 0}
        heroes={heroes}
        picked={picked}
        onPick={(id) => {
          if (pickingFor) update(addHero(draft, pickingFor, id));
        }}
        onClose={() => setPickingFor(null)}
      />
    </PrimaryLayout>
  );
};

export default Draft;

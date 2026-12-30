import { useState } from "react";
import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import {
  getRankStats,
  RANKS,
  type TRankId,
  type TTrendingHero,
} from "../../../utils/trending";
import rank1 from "../../assets/rank_icon_1.png";
import rank2 from "../../assets/rank_icon_2.png";
import rank3 from "../../assets/rank_icon_3.png";
import rank4 from "../../assets/rank_icon_4.png";
import rank5 from "../../assets/rank_icon_5.png";
import rank6 from "../../assets/rank_icon_6.png";
import rank7 from "../../assets/rank_icon_7.png";
import rank8 from "../../assets/rank_icon_8.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Progress } from "@/components/ui/progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import HeroTooltip from "./HeroTooltip";

const RANK_ICONS = [rank1, rank2, rank3, rank4, rank5, rank6, rank7, rank8];

const SORTS = {
  winRate: "Win rate",
  pickRate: "Pick rate",
  contest: "Pro picks + bans",
  name: "Name",
};

type TSort = keyof typeof SORTS;

const TrendingBoard = ({ heroes }: { heroes: TTrendingHero[] }) => {
  const [ranks, setRanks] = useState<TRankId[]>([]);
  const [sort, setSort] = useState<TSort>("winRate");
  const [search, setSearch] = useState("");

  // OpenDota sometimes reports no games at all for a bracket
  const hasData = (rank: TRankId) =>
    heroes.some((hero) => hero.picks[rank - 1] > 0);

  const ranked = getRankStats(heroes, ranks).sort((a, b) => {
    switch (sort) {
      case "name":
        return a.name.localeCompare(b.name);
      case "contest":
        return b.proPick + b.proBan - (a.proPick + a.proBan);
      default:
        return b[sort] - a[sort];
    }
  });
  const query = search.trim().toLowerCase();
  // numbered before searching so a hero keeps its position
  const visible = ranked
    .map((hero, index) => ({ ...hero, position: index + 1 }))
    .filter((hero) => hero.name.toLowerCase().includes(query));

  return (
    <div className="space-y-6">
      <div className="bg-card ring-1 ring-foreground/10 rounded-xl p-4 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Rank</h2>
            <Button
              variant="ghost"
              size="sm"
              disabled={ranks.length === 0}
              onClick={() => setRanks([])}
            >
              Show all ranks
            </Button>
          </div>
          <ToggleGroup
            multiple
            variant="outline"
            aria-label="Filter by rank"
            className="w-full flex-wrap"
            value={ranks.map(String)}
            onValueChange={(value) =>
              setRanks(value.map((rank) => Number(rank) as TRankId))
            }
          >
            {RANKS.map(({ id, name }) => (
              <ToggleGroupItem
                key={id}
                value={String(id)}
                disabled={!hasData(id)}
                title={hasData(id) ? undefined : `No ${name} data right now`}
                className="h-10 gap-2 data-pressed:bg-primary data-pressed:text-primary-foreground"
              >
                <img src={RANK_ICONS[id - 1]} alt="" className="w-6 h-auto" />
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex flex-wrap gap-3 justify-between">
          <Input
            type="search"
            className="sm:w-64 w-full"
            placeholder="Search Hero"
            aria-label="Search Hero"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm">
            Sort by
            <NativeSelect
              value={sort}
              onChange={(e) => setSort(e.target.value as TSort)}
            >
              {Object.entries(SORTS).map(([value, label]) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm">
          No heroes match your search.
        </p>
      ) : (
        <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-4">
          {visible.map((hero) => (
            <li key={hero.id}>
              <Link
                to={`/heroes/${hero.id}`}
                className="block h-full overflow-hidden bg-card ring-1 ring-foreground/10 rounded-xl transition hover:ring-foreground/40 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="relative">
                  <HeroTooltip heroId={hero.id} focusable={false} className="w-full">
                    <img src={getCdnUrl(hero.img)} alt="" loading="lazy" className="w-full aspect-video object-cover" />
                  </HeroTooltip>
                  <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
                    #{hero.position}
                  </span>
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-semibold truncate">{hero.name}</h3>
                    <p
                      className={`text-lg font-bold ${
                        hero.winRate < 50 ? "text-red-400" : "text-green-400"
                      }`}
                    >
                      {hero.winRate.toFixed(1)}%
                    </p>
                  </div>
                  <Progress
                    aria-label="Win rate"
                    value={hero.winRate}
                    indicatorClassName={
                      hero.winRate < 50 ? "bg-red-500" : "bg-green-500"
                    }
                  />
                  <dl className="grid grid-cols-2 gap-y-1 text-xs">
                    <dt className="text-muted-foreground">Pick rate</dt>
                    <dd className="text-right">{hero.pickRate.toFixed(1)}%</dd>
                    <dt className="text-muted-foreground">Matches</dt>
                    <dd className="text-right">
                      {hero.matches.toLocaleString("en-US")}
                    </dd>
                    <dt className="text-muted-foreground">Pro picks / bans</dt>
                    <dd className="text-right">
                      {hero.proPick} / {hero.proBan}
                    </dd>
                    <dt className="text-muted-foreground">Pro win rate</dt>
                    <dd className="text-right">
                      {hero.proPick ? `${hero.proWinRate.toFixed(1)}%` : "–"}
                    </dd>
                  </dl>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default TrendingBoard;

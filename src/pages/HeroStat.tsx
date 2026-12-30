import { data, Link } from "react-router";
import MatchUps from "../components/Heroes/Matchups";
import Benchmark from "../components/Heroes/Benchmark";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import HeroIcon from "../components/Heroes/HeroIcon";
import { getBreakdownHighlights } from "../components/Heroes/breakdown";
import { getCdnUrl } from "../../utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  cacheHeaders,
  getHero,
  getOpenDota,
  HOUR,
  loaderCacheHeaders,
} from "../api/opendota.server";
import type { TMatchup } from "../types";
import type { Route } from "./+types/HeroStat";

export const loader = async ({ params }: Route.LoaderArgs) => {
  const { hero, heroes } = await getHero(params.id);
  const [matchups, benchmark] = await Promise.all([
    getOpenDota<TMatchup[]>(`/heroes/${hero.id}/matchups`),
    getOpenDota<{
      result?: Record<string, { percentile: number; value: number }[]>;
    }>(`/benchmarks?hero_id=${hero.id}`),
  ]);

  return data(
    {
      heroId: hero.id,
      heroName: hero.localized_name,
      heroImage: hero.img,
      matchups: matchups.map((matchup) => {
        const opponent = heroes[matchup.hero_id];
        return {
          ...matchup,
          info: opponent && {
            localized_name: opponent.localized_name,
            icon: opponent.icon,
          },
        };
      }),
      benchmark: benchmark.result,
    },
    { headers: cacheHeaders(HOUR) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = ({ loaderData }: Route.MetaArgs) => [
  { title: `${loaderData?.heroName ?? "Hero"} Benchmarks | GamerGG` },
];

const HeroStat = ({ loaderData }: Route.ComponentProps) => {
  const { heroId, heroName, heroImage, matchups, benchmark } = loaderData;
  const highlights = getBreakdownHighlights(matchups, benchmark);

  return (
    <PrimaryLayout>
      <header className="relative isolate w-full overflow-hidden border-b bg-card">
        <img src={getCdnUrl(heroImage)} alt="" aria-hidden="true" fetchPriority="high" className="absolute inset-0 -z-20 size-full scale-110 object-cover object-[center_35%] opacity-35 blur-2xl" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-background/95 via-background/65 to-background/80" />
        <div className="container mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-7">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to="/heroes/all" />}>
                  Heroes
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to={`/heroes/${heroId}`} />}>
                  {heroName}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-bold">
                  Hero Breakdown
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{heroName} breakdown</h1><p className="mt-1 text-sm text-muted-foreground">Matchups and benchmarks, side by side. Highlights use at least 10 games.</p></div>
          <dl className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {([{ label: "Best matchup", matchup: highlights.best }, { label: "Toughest matchup", matchup: highlights.worst }]).map(({ label, matchup }) => <div key={label} className="min-w-0 rounded-xl border border-border/70 bg-background/65 p-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-2">{matchup ? <Link to={`/heroes/${matchup.hero_id}`} className="flex items-center gap-2 rounded-md outline-none hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"><HeroIcon heroIndex={matchup.hero_id} info={matchup.info} className="size-8" focusable={false} /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{matchup.info?.localized_name ?? "Unknown hero"}</span><span className="block text-xs text-muted-foreground">{(matchup.wins / matchup.games_played * 100).toFixed(1)}% wins · {matchup.games_played} games</span></span></Link> : <p className="text-sm text-muted-foreground">Not enough data</p>}</dd></div>)}
            <div className="rounded-xl border border-border/70 bg-background/65 p-3"><dt className="text-xs text-muted-foreground">Median gold / min</dt><dd className="mt-2 text-xl font-bold tabular-nums">{highlights.gpm?.toLocaleString("en-US") ?? "—"}</dd></div>
            <div className="rounded-xl border border-border/70 bg-background/65 p-3"><dt className="text-xs text-muted-foreground">Median XP / min</dt><dd className="mt-2 text-xl font-bold tabular-nums">{highlights.xpm?.toLocaleString("en-US") ?? "—"}</dd></div>
          </dl>
        </div>
      </header>
      <div className="container mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2">
        <section aria-labelledby="hero-matchups" className="min-w-0 rounded-xl border bg-card p-3 sm:p-4"><MatchUps key={heroId} matchups={matchups} /></section>
        <section aria-labelledby="hero-benchmarks" className="min-w-0 rounded-xl border bg-card p-3 sm:p-4"><Benchmark result={benchmark} /></section>
      </div>
    </PrimaryLayout>
  );
};

export default HeroStat;

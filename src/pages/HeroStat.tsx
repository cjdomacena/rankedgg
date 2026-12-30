import { data, Link } from "react-router";
import MatchUps from "../components/Heroes/Matchups";
import Benchmark from "../components/Heroes/Benchmark";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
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
  { title: `${loaderData?.heroName ?? "Hero"} Benchmarks | RankedGG` },
];

const HeroStat = ({ loaderData }: Route.ComponentProps) => {
  const { heroId, heroName, matchups, benchmark } = loaderData;

  return (
    <PrimaryLayout>
      <div className="bg-card w-full">
        <div className="container mx-auto">
          <Breadcrumb className="p-4 mx-auto">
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
        </div>
      </div>
      <div className="container mx-auto my-8">
        <MatchUps key={heroId} matchups={matchups} />
      </div>

      <Benchmark result={benchmark} />
    </PrimaryLayout>
  );
};

export default HeroStat;

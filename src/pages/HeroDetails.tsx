import { useMemo, useState } from "react";
import { data, Link } from "react-router";
import {
  cacheHeaders,
  DAY,
  getHero,
  getHeroDetails,
  getHeroPatch,
  loaderCacheHeaders,
} from "../api/opendota.server";
import AbilityPanel from "../components/HeroDetails/AbilityPanel";
import AttributeCards from "../components/HeroDetails/AttributeCards";
import CombatStats from "../components/HeroDetails/CombatStats";
import GrowthChart from "../components/HeroDetails/GrowthChart";
import HeroBanner from "../components/HeroDetails/HeroBanner";
import LevelControl from "../components/HeroDetails/LevelControl";
import { getHeroStats, MAX_LEVEL } from "../components/HeroDetails/stats";
import TalentTree from "../components/HeroDetails/TalentTree";
import Vitals from "../components/HeroDetails/Vitals";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Route } from "./+types/HeroDetails";

export const loader = async ({ params }: Route.LoaderArgs) => {
  const { hero } = await getHero(params.id);
  return data(
    {
      hero,
      patch: getHeroPatch(),
      ...getHeroDetails(hero.id),
    },
    { headers: cacheHeaders(DAY) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = ({ loaderData }: Route.MetaArgs) => [
  { title: `${loaderData?.hero.localized_name ?? "Hero"} | RankedGG` },
];

const HeroView = ({
  hero,
  patch,
  abilities,
  talentTiers,
}: Route.ComponentProps["loaderData"]) => {
  const [level, setLevel] = useState(1);

  const levels = useMemo(
    () =>
      Array.from({ length: MAX_LEVEL }, (_, i) => ({
        level: i + 1,
        ...getHeroStats(hero, i + 1),
      })),
    [hero]
  );
  const stats = levels[level - 1];
  const maxStats = levels[MAX_LEVEL - 1];

  return (
    <PrimaryLayout className="min-h-screen">
      <div className="mx-auto w-full max-w-6xl space-y-4 px-3 pt-3 pb-12 sm:px-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/heroes/all" />}>
                Heroes
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-bold">
                {hero.localized_name}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <HeroBanner hero={hero} patch={patch} />
        <LevelControl level={level} onChange={setLevel} />
        <Vitals stats={stats} maxStats={maxStats} />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
          <AttributeCards hero={hero} stats={stats} maxStats={maxStats} level={level} />
          <CombatStats hero={hero} stats={stats} />
        </div>

        <AbilityPanel heroName={hero.name} abilities={abilities} />
        <TalentTree tiers={talentTiers} level={level} />
        <GrowthChart data={levels} level={level} />
      </div>
    </PrimaryLayout>
  );
};

const HeroDetails = ({ loaderData }: Route.ComponentProps) => (
  // remount per hero so the level and selected ability reset
  <HeroView key={loaderData.hero.id} {...loaderData} />
);

export default HeroDetails;

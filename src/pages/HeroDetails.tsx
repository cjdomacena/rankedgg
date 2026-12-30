import { useMemo, useState } from "react";
import { data, Link } from "react-router";
import { getAghsShardDesc } from "../../utils";
import {
  cacheHeaders,
  DAY,
  getHero,
  getOpenDota,
  loaderCacheHeaders,
} from "../api/opendota.server";
import AbilityPanel from "../components/HeroDetails/AbilityPanel";
import AttributeCards from "../components/HeroDetails/AttributeCards";
import CombatStats from "../components/HeroDetails/CombatStats";
import {
  toAbilities,
  toTalentTiers,
  type TRawAbility,
} from "../components/HeroDetails/data";
import GrowthChart from "../components/HeroDetails/GrowthChart";
import HeroBanner from "../components/HeroDetails/HeroBanner";
import LevelControl from "../components/HeroDetails/LevelControl";
import { getHeroStats, MAX_LEVEL } from "../components/HeroDetails/stats";
import TalentTree from "../components/HeroDetails/TalentTree";
import Vitals from "../components/HeroDetails/Vitals";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import type { TAghsShard } from "../types";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Route } from "./+types/HeroDetails";

type THeroAbilityList = Record<
  string,
  { abilities: string[]; talents: { name: string; level: number }[] }
>;

export const loader = async ({ params }: Route.LoaderArgs) => {
  const { hero } = await getHero(params.id);
  const [heroAbilities, allAbilities, aghs] = await Promise.all([
    getOpenDota<THeroAbilityList>("/constants/hero_abilities"),
    getOpenDota<Record<string, TRawAbility>>("/constants/abilities"),
    getOpenDota<TAghsShard[]>("/constants/aghs_desc"),
  ]);
  const { abilities, talents } = heroAbilities[hero.name];

  return data(
    {
      hero,
      // only this hero's entries: the full ability list is over a megabyte
      abilities: toAbilities(
        hero.name,
        abilities,
        allAbilities,
        getAghsShardDesc(hero.id, aghs)
      ),
      talentTiers: toTalentTiers(talents, allAbilities),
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

        <HeroBanner hero={hero} />
        <LevelControl level={level} onChange={setLevel} />
        <Vitals stats={stats} maxStats={maxStats} />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
          <AttributeCards hero={hero} stats={stats} maxStats={maxStats} />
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

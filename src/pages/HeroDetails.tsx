import { useState } from "react";
import { data, Link } from "react-router";
import {
  calculateArmor,
  calculateAttackSpeed,
  calculateAttackSpeedInSec,
  calculateMinMaxDamage,
  getAbilityInfo,
  getAghsShardDesc,
  getImageUrl,
  getPrimaryGain,
} from "../../utils";
import {
  cacheHeaders,
  DAY,
  getHero,
  getOpenDota,
  loaderCacheHeaders,
} from "../api/opendota.server";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import { TbSwords } from "react-icons/tb";
import AttributeStats from "../components/Heroes/Attributes";
import { Attributes, TAghsShard, TAllAbilities, THeroStat } from "../types";
import { FaShieldAlt, FaRunning, FaDna } from "react-icons/fa";
import HeroStat from "../components/Heroes/Attributes/HeroStat";
import HeroLevelSlider from "../components/Heroes/HeroLevelSlider";
import HeroHeader from "../components/Heroes/HeroHeader";
import Abilities from "../components/Heroes/Abilities";
import HealthAndMana from "../components/Heroes/Attributes/HealthAndMana";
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
    getOpenDota<Record<string, TAllAbilities>>("/constants/abilities"),
    getOpenDota<TAghsShard[]>("/constants/aghs_desc"),
  ]);
  const { abilities, talents } = heroAbilities[hero.name];

  return data(
    {
      hero,
      // only this hero's entries: the full ability list is over a megabyte
      abilities: getAbilityInfo(abilities, allAbilities as any).filter(Boolean),
      talents,
      talentNames: Object.fromEntries(
        talents.map(({ name }) => [name, { dname: allAbilities[name]?.dname }])
      ),
      aghsShard: getAghsShardDesc(hero.id, aghs),
    },
    { headers: cacheHeaders(DAY) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = ({ loaderData }: Route.MetaArgs) => [
  { title: `${loaderData?.hero.localized_name ?? "Hero"} | RankedGG` },
];

const ATTRIBUTE_COLORS: Record<string, string> = {
  agi: "text-[#26e030]",
  str: "text-[#ec3d06]",
  int: "text-[#00d9ec]",
  all: "text-[#c77dff]",
};

const HeroView = ({
  hero,
  abilities,
  talents,
  talentNames,
  aghsShard,
}: Route.ComponentProps["loaderData"]) => {
  const [level, setLevel] = useState<number>(1);

  const attributes = [
    { type: Attributes.str, base: hero.base_str, gain: hero.str_gain },
    { type: Attributes.agi, base: hero.base_agi, gain: hero.agi_gain },
    { type: Attributes.int, base: hero.base_int, gain: hero.int_gain },
  ];

  const { min, max } = calculateMinMaxDamage(
    hero.base_agi,
    hero.base_int,
    hero.base_str,
    hero.base_attack_min,
    hero.base_attack_max,
    hero.primary_attr,
    level,
    getPrimaryGain(
      hero.primary_attr,
      hero.agi_gain,
      hero.str_gain,
      hero.int_gain
    )
  );

  const statGroups: {
    title: string;
    icon: React.JSX.Element;
    stats: THeroStat[];
  }[] = [
    {
      title: "Attack",
      icon: <TbSwords className="w-6 h-6" />,
      stats: [
        {
          id: "attackSpeed",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Attack Speed",
          value: (
            <>
              {calculateAttackSpeed(hero.base_attack_time, hero.base_agi)}
              <span className="text-xs">{` (${calculateAttackSpeedInSec(
                hero.attack_rate,
                hero.base_agi,
                hero.base_attack_time
              )}s)`}</span>
            </>
          ),
        },
        {
          id: "attackRange",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Attack Range",
          value: hero.attack_range,
        },
        {
          id: "damage",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Damage",
          value: `${min} - ${max}`,
        },
      ],
    },
    {
      title: "Defense",
      icon: <FaShieldAlt className="w-6 h-6" />,
      stats: [
        {
          id: "armor",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Armor",
          value: calculateArmor(
            hero.base_armor,
            hero.base_agi,
            hero.agi_gain,
            level
          ),
        },
        {
          id: "magicResist",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Magic Resistance",
          value: `${hero.base_mr}%`,
        },
      ],
    },
    {
      title: "Mobility",
      icon: <FaRunning className="w-6 h-6" />,
      stats: [
        {
          id: "movementSpeed",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Movement Speed",
          value: hero.move_speed,
        },
        {
          id: "turnRate",
          hasTooltip: false,
          tooltipInfo: "",
          title: "Turn Rate",
          value: hero.turn_rate ?? 0,
        },
      ],
    },
  ];

  return (
    <PrimaryLayout className="self-center  min-h-screen mb-12">
      <div className="w-full bg-card mb-12">
        <div className="container mx-auto ">
          <Breadcrumb className="p-4 mx-auto">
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
        </div>
      </div>
      <div className="container mx-auto h-full grid grid-cols-7">
        <section className="w-full 2xl:col-span-2 xl:col-span-2  col-span-7  mt-12 bg-muted/30 h-fit p-4">
          <div className="w-full space-y-8">
            <div className="w-full space-y-4">
              {statGroups.map((group) => (
                <HeroStat
                  key={group.title}
                  icon={group.icon}
                  title={group.title}
                  stats={group.stats}
                  level={level}
                  hero={hero}
                />
              ))}
            </div>

            <div className="w-full">
              <div className="text-lg flex items-center">
                <div className="flex items-center">
                  <FaDna className="w-5 h-5" />
                  <p className=" w-fit p-2 text-foreground font-semibold tracking-wide">
                    Attributes
                  </p>
                </div>
                <div
                  className={`text-xs px-3 py-1 rounded-full  mt-1  ${
                    ATTRIBUTE_COLORS[hero.primary_attr]
                  } border border-border`}
                >
                  Primary:{" "}
                  <span className="font-bold">
                    {Attributes[hero.primary_attr as keyof typeof Attributes]}
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                {attributes.map(({ type, base, gain }) => (
                  <AttributeStats
                    key={type}
                    type={type}
                    level={level}
                    gain={gain}
                    values={[
                      { id: "attribute", header: type, value: base },
                      {
                        id: "value",
                        header: "Gain / level",
                        value: `+${gain}`,
                      },
                    ]}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="w-full 2xl:col-span-5 xl:col-span-5  col-span-7 h-fit order-first">
          <div className="2xl:w-5/6 xl:w-3/4 lg:w-3/4 w-full mx-auto space-y-12">
            <HeroHeader
              imgSrc={getImageUrl(null, hero.img)}
              name={hero.localized_name}
              roles={hero.roles}
              heroId={hero.id}
            />

            <HeroLevelSlider
              imgSrc={getImageUrl(null, hero.icon)}
              level={level}
              setLevel={setLevel}
            />
            <HealthAndMana
              level={level}
              baseHealth={hero.base_health}
              baseMana={hero.base_mana}
              baseStr={hero.base_str}
              strGain={hero.str_gain}
              type={hero.primary_attr}
              baseInt={hero.base_int}
              intGain={hero.int_gain}
            />
            <Abilities
              abilities={abilities}
              talents={talents}
              allAbilities={talentNames}
              aghsShard={aghsShard}
            />
          </div>
        </section>
      </div>
    </PrimaryLayout>
  );
};

const HeroDetails = ({ loaderData }: Route.ComponentProps) => (
  // remount per hero so the level slider and open panels reset
  <HeroView key={loaderData.hero.id} {...loaderData} />
);

export default HeroDetails;

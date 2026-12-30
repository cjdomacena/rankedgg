import React, { useId, useState } from "react";
import { data } from "react-router";
import { formatHeroName } from "../../utils";
import {
  cacheHeaders,
  DAY,
  getHeroes,
  loaderCacheHeaders,
} from "../api/opendota.server";
import type { Route } from "./+types/AllHeroes";
import HeroImage from "../components/Heroes/HeroImage";
import AllHeroLayout from "../components/Layouts/AllHeroLayout";
import { FiGrid } from "react-icons/fi";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import PageHeader from "../components/Header/PageHeader";
import PageHeaderBG from "../components/Header/PageHeaderBG";
import { Input } from "@/components/ui/input";

const ATTRIBUTE_GROUPS = [
  { attribute: "str", title: "Strength" },
  { attribute: "agi", title: "Agility" },
  { attribute: "int", title: "Intelligence" },
  { attribute: "all", title: "Universal" },
] as const;

export const loader = async () => {
  const heroes = Object.values(await getHeroes());
  return data(
    {
      groups: ATTRIBUTE_GROUPS.map(({ attribute, title }) => ({
        title,
        heroes: heroes
          .filter((hero) => hero.primary_attr === attribute)
          .map(({ id, img, localized_name }) => ({ id, img, localized_name })),
      })),
    },
    { headers: cacheHeaders(DAY) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = () => [{ title: "All Heroes | RankedGG" }];

const AllHeroes = ({ loaderData }: Route.ComponentProps) => {
  const id = useId();

  const [searchInput, setSearch] = useState<string>("");
  const query = formatHeroName(searchInput);

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  return (
    <PrimaryLayout className="h-full flex items-center min-h-screen">
      <div className="w-full h-full mt-8">
        <PageHeaderBG />
        <div className="container mx-auto flex justify-between text-foreground items-center  px-12 flex-wrap gap-2">
          <PageHeader
            icon={<FiGrid className="w-6 h-6 mr-2" />}
            title="All Heroes"
          />
          <Input
            className="h-12 px-4 xl:w-56 lg:w-auto md:w-auto w-full"
            placeholder="Search Hero"
            aria-label="Search Hero"
            value={searchInput}
            onChange={handleSearchInput}
          />
        </div>

        <div className="container mx-auto pt-8 pb-10 px-8">
          {loaderData.groups.map(({ title, heroes }) => (
            <AllHeroLayout type={title} key={title}>
              {heroes.map((hero) => {
                const heroName = formatHeroName(hero.localized_name);
                return (
                  <HeroImage
                    src={hero.img}
                    key={`${id}-${hero.id}`}
                    className={
                      heroName.includes(query) ? "opacity-100" : "opacity-30"
                    }
                    heroName={heroName}
                    id={hero.id}
                  />
                );
              })}
            </AllHeroLayout>
          ))}
        </div>
      </div>
    </PrimaryLayout>
  );
};

export default AllHeroes;


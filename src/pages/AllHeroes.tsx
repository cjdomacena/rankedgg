import { useState, type CSSProperties } from "react";
import { data } from "react-router";
import { getAbilityImage } from "../../utils";
import {
  cacheHeaders,
  DAY,
  getHeroPatch,
  getHeroes,
  loaderCacheHeaders,
} from "../api/opendota.server";
import type { Route } from "./+types/AllHeroes";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import PageIntro from "../components/Header/PageIntro";
import { ATTRIBUTE_GROUPS } from "../components/AllHeroes/attributes";
import HeroCard from "../components/AllHeroes/HeroCard";
import HeroFilters, {
  EMPTY_FILTERS,
  type TFilters,
} from "../components/AllHeroes/HeroFilters";
import { Button } from "@/components/ui/button";

// ignores case, spaces and punctuation, so "antimage" finds Anti-Mage
const normalize = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]/g, "");

export const loader = async () => {
  const heroes = Object.values(await getHeroes())
    .map(
      ({ id, img, localized_name, primary_attr, roles, attack_type }) => ({
        id,
        img,
        localized_name,
        primary_attr,
        roles,
        attack_type,
      })
    )
    .sort((a, b) => a.localized_name.localeCompare(b.localized_name, "en"));
  return data({ heroes, patch: getHeroPatch() }, { headers: cacheHeaders(DAY) });
};

export const headers = loaderCacheHeaders;

export const meta = () => [{ title: "All Heroes | RankedGG" }];

const AllHeroes = ({ loaderData }: Route.ComponentProps) => {
  const { heroes, patch } = loaderData;
  const [filters, setFilters] = useState<TFilters>(EMPTY_FILTERS);

  const roles = [...new Set(heroes.flatMap((hero) => hero.roles))].sort();
  const query = normalize(filters.search);
  // everything but the attribute filter, so each attribute can show its count
  const candidates = heroes.filter(
    (hero) =>
      normalize(hero.localized_name).includes(query) &&
      filters.roles.every((role) => hero.roles.includes(role)) &&
      (!filters.attackType || hero.attack_type === filters.attackType)
  );
  const groups = ATTRIBUTE_GROUPS.map((group) => ({
    ...group,
    heroes: candidates.filter((hero) => hero.primary_attr === group.attribute),
  }));
  const visibleGroups = groups.filter(
    (group) =>
      group.heroes.length > 0 &&
      (!filters.attribute || group.attribute === filters.attribute)
  );
  const resultCount = visibleGroups.reduce(
    (sum, group) => sum + group.heroes.length,
    0
  );
  const isFiltered =
    filters.search !== "" ||
    filters.attribute !== null ||
    filters.roles.length > 0 ||
    filters.attackType !== null;

  return (
    <PrimaryLayout className="min-w-0 min-h-screen text-foreground">
      <div className="container mx-auto space-y-7 px-4 pt-8 pb-12 sm:space-y-8 sm:px-6 sm:pt-12 lg:px-8">
        <PageIntro
          eyebrow="Dota 2 / Hero index"
          title="All Heroes"
          description="Find your next pick. Explore the roster, roles, and strengths of every Dota 2 hero."
          aside={<>
            <p role="status" className="font-mono text-xs text-foreground tabular-nums">Showing {resultCount} of {heroes.length} heroes</p>
            <p className="mt-2">Hero data: <a className="text-accent-foreground underline-offset-4 hover:underline" href={`https://www.dota2.com/patches/${patch.patch}`}>Patch {patch.patch}</a> · <time dateTime={patch.updatedAt}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(patch.updatedAt))}</time> UTC</p>
          </>}
        />

        <HeroFilters
          filters={filters}
          onChange={setFilters}
          roles={roles}
          counts={{
            str: groups[0].heroes.length,
            agi: groups[1].heroes.length,
            int: groups[2].heroes.length,
            all: groups[3].heroes.length,
          }}
          isFiltered={isFiltered}
        />

        {visibleGroups.map((group) => (
          <section
            key={group.attribute}
            aria-labelledby={`attribute-${group.attribute}`}
            className="space-y-4"
            style={{ "--attr": group.color } as CSSProperties}
          >
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <img
                src={getAbilityImage(group.title)}
                alt=""
                className="size-5"
              />
              <h2
                id={`attribute-${group.attribute}`}
                className="text-sm font-semibold tracking-wide text-foreground uppercase"
              >
                {group.title}
              </h2>
              <span className="ml-1 font-mono text-xs text-muted-foreground tabular-nums">
                {group.heroes.length}
              </span>
            </div>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] sm:gap-4">
              {group.heroes.map((hero) => (
                <li key={hero.id} className="min-w-0">
                  <HeroCard hero={hero} selectedRoles={filters.roles} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        {resultCount === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-16 text-center">
            <p className="text-lg font-bold">No heroes match these filters</p>
            <p className="text-sm text-muted-foreground">
              Try removing a role or changing your search.
            </p>
            <Button variant="outline" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </Button>
          </div>
        ) : null}
      </div>
    </PrimaryLayout>
  );
};

export default AllHeroes;


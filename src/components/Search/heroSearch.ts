import heroIndex from "../../../data/hero-index.json";

type SearchHero = { id: number; name: string; localized_name: string; icon: string };

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export const searchHeroes = (query: string, heroes: SearchHero[] = Object.values(heroIndex.heroes)): SearchHero[] => {
  const term = normalize(query);
  if (term.length < 2) return [];
  return heroes.filter((hero) => normalize(hero.localized_name).includes(term) || normalize(hero.name.replace(/^npc_dota_hero_/, "")).includes(term))
    .sort((a, b) => {
      const aName = normalize(a.localized_name);
      const bName = normalize(b.localized_name);
      return Number(bName.startsWith(term)) - Number(aName.startsWith(term)) || a.localized_name.localeCompare(b.localized_name);
    })
    .slice(0, 8);
};

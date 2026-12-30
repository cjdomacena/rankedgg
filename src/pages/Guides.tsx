import { useState } from "react";
import { data, Link } from "react-router";
import { BookOpen } from "lucide-react";
import { getCdnUrl } from "../../utils";
import { cacheHeaders, DAY, getHeroes, loaderCacheHeaders } from "../api/opendota.server";
import { getSteamGuideUrl } from "../components/Guides/data";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import { Input } from "../components/ui/input";
import type { Route } from "./+types/Guides";

export const loader = async () => data({ heroes: Object.values(await getHeroes()).map(({ id, localized_name, icon }) => ({ id, localized_name, icon })).sort((a, b) => a.localized_name.localeCompare(b.localized_name)) }, { headers: cacheHeaders(DAY) });
export const headers = loaderCacheHeaders;
export const meta = () => [{ title: "Dota 2 Guides | RankedGG" }];

const Guides = ({ loaderData }: Route.ComponentProps) => {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const heroes = loaderData.heroes.filter((hero) => hero.localized_name.toLowerCase().includes(term) || hero.localized_name.toLowerCase().replace(/[^a-z0-9]/g, "").includes(term.replace(/[^a-z0-9]/g, "")));
  return <PrimaryLayout><div className="container mx-auto max-w-6xl space-y-8 px-4 py-8">
    <header><p className="flex items-center gap-2 text-sm font-semibold text-primary"><BookOpen className="size-4" />Learn from pro matches</p><h1 className="mt-1 text-3xl font-bold">Hero guides</h1><p className="mt-2 text-sm text-muted-foreground">Explore item builds, skill order, and talents from professional matches, or browse community guides.</p></header>
    <section aria-labelledby="hero-guides"><div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><h2 id="hero-guides" className="text-xl font-semibold">Choose a hero</h2><p className="mt-1 text-sm text-muted-foreground">Find a hero to see its recent pro builds by lane.</p></div><Input type="search" aria-label="Find a hero guide" placeholder="Find a hero…" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full sm:max-w-64" /></div>
      {heroes.length ? <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">{heroes.map((hero) => <li key={hero.id}><Link to={`/heroes/${hero.id}/guides`} className="flex items-center gap-2 rounded-lg border bg-card p-2 text-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-ring"><img src={getCdnUrl(hero.icon)} alt="" loading="lazy" className="size-8 shrink-0 rounded" /><span className="truncate font-medium">{hero.localized_name}</span></Link></li>)}</ul> : <p role="status" className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">No heroes match “{query}”.</p>}
    </section>
    <p className="text-sm text-muted-foreground">Want a different build? <a href={getSteamGuideUrl()} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Browse all Dota 2 guides on Steam</a>.</p>
  </div></PrimaryLayout>;
};

export default Guides;

import { Suspense, useRef, useState, type KeyboardEvent } from "react";
import { Await, data, Link, useSearchParams } from "react-router";
import {
  cacheHeaders,
  getHero,
  getHeroDetails,
  getHeroPatch,
  HOUR,
  loaderCacheHeaders,
} from "../api/opendota.server";
import { getHeroGuideData } from "../api/hero-guides.server";
import AbilityPanel from "../components/HeroDetails/AbilityPanel";
import HeroBanner from "../components/HeroDetails/HeroBanner";
import HeroOverviewStrip from "../components/HeroDetails/HeroOverviewStrip";
import LevelControl from "../components/HeroDetails/LevelControl";
import { getHeroStats } from "../components/HeroDetails/stats";
import HeroGuideContent from "../components/Guides/HeroGuideContent";
import HeroGuidePreview from "../components/Guides/HeroGuidePreview";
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

const tabs = ["overview", "guide"] as const;
type HeroTab = typeof tabs[number];

export const getHeroTab = (params: URLSearchParams): HeroTab => params.get("tab") === "guide" ? "guide" : "overview";

export const loader = async ({ params, request }: Route.LoaderArgs) => {
  const { hero } = await getHero(params.id);
  const tab = getHeroTab(new URL(request.url).searchParams);
  const guide = getHeroGuideData(hero.id, hero.name).catch((error: unknown) => {
    console.warn(`Hero guide unavailable for ${hero.id}:`, error);
    return null;
  });
  const resolvedGuide = tab === "guide" ? await guide : guide;
  return data(
    {
      hero,
      patch: getHeroPatch(),
      guide: resolvedGuide,
      ...getHeroDetails(hero.id),
    },
    { headers: tab === "guide" && !resolvedGuide ? { "Cache-Control": "no-store" } : cacheHeaders(HOUR) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = ({ loaderData, location }: Route.MetaArgs) => [
  { title: `${loaderData?.hero.localized_name ?? "Hero"}${getHeroTab(new URLSearchParams(location.search)) === "guide" ? " Guide" : ""} | RankedGG` },
];

const HeroView = ({
  hero,
  patch,
  abilities,
  talentTiers,
  guide,
}: Route.ComponentProps["loaderData"]) => {
  const [level, setLevel] = useState(1);
  const [selectedAbility, setSelectedAbility] = useState(abilities[0]?.key);
  const [params, setParams] = useSearchParams();
  const tab = getHeroTab(params);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stats = getHeroStats(hero, level);
  const changeTab = (next: HeroTab) => {
    const nextParams = new URLSearchParams(params);
    if (next === "overview") nextParams.delete("tab");
    else nextParams.set("tab", next);
    setParams(nextParams, { preventScrollReset: true });
  };
  const tabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    changeTab(tabs[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <PrimaryLayout className="min-h-screen">
      <div className="relative isolate w-full">
        <div className="relative z-10 mx-auto w-full max-w-6xl px-3 pt-3 sm:px-4"><Breadcrumb>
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
        </Breadcrumb></div>

        <HeroBanner hero={hero} patch={patch} abilities={abilities} selectedAbility={selectedAbility} onAbilitySelect={(key) => { setSelectedAbility(key); if (tab !== "overview") changeTab("overview"); requestAnimationFrame(() => document.getElementById("hero-abilities")?.scrollIntoView({ block: "start" })); }} />
      </div>
      <div className="mx-auto w-full max-w-6xl space-y-4 px-3 pt-4 pb-12 sm:px-4">
        <div role="tablist" aria-label="Hero information" className="flex gap-1 rounded-xl border bg-card p-1 sm:w-fit">
          {tabs.map((item, index) => <button key={item} ref={(element) => { tabRefs.current[index] = element; }} type="button" role="tab" id={`hero-tab-${item}`} aria-selected={tab === item} aria-controls="hero-tab-panel" tabIndex={tab === item ? 0 : -1} onClick={() => changeTab(item)} onKeyDown={(event) => tabKey(event, index)} className={`flex-1 rounded-lg px-5 py-2 text-sm font-medium capitalize focus-visible:outline-2 focus-visible:outline-ring sm:flex-none ${tab === item ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{item}</button>)}
        </div>
        <div id="hero-tab-panel" role="tabpanel" aria-labelledby={`hero-tab-${tab}`} tabIndex={0} className="space-y-4 focus-visible:outline-2 focus-visible:outline-ring">
          {tab === "overview" ? <>
            <LevelControl level={level} onChange={setLevel} />
            <HeroOverviewStrip hero={hero} stats={stats} talents={talentTiers} level={level} />
            <Suspense fallback={<p role="status" className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Loading recommended build and skill order…</p>}>
              <Await resolve={guide} errorElement={<p role="status" className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Recommended build and skill order are unavailable right now.</p>}>
                {(resolved) => <HeroGuidePreview hero={hero} guide={resolved} abilities={abilities} />}
              </Await>
            </Suspense>
            <div id="hero-abilities" className="scroll-mt-20"><AbilityPanel heroName={hero.name} abilities={abilities} selectedKey={selectedAbility} onSelect={setSelectedAbility} /></div>
          </> : <Suspense fallback={<p role="status" className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Loading hero guide…</p>}><Await resolve={guide} errorElement={<p role="status" className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Guide data is unavailable right now. Please try again later.</p>}>{(resolved) => resolved ? <HeroGuideContent hero={hero} guide={resolved} abilities={abilities} /> : <p role="status" className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Guide data is unavailable right now. Please try again later.</p>}</Await></Suspense>}
        </div>
      </div>
    </PrimaryLayout>
  );
};

const HeroDetails = ({ loaderData }: Route.ComponentProps) => (
  // remount per hero so the level and selected ability reset
  <HeroView key={loaderData.hero.id} {...loaderData} />
);

export default HeroDetails;

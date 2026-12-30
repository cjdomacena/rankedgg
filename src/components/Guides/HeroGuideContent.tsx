import { useState } from "react";
import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import { getSteamGuideUrl, GUIDE_LANES, GUIDE_PHASES } from "./data";
import SkillTooltip from "./SkillTooltip";
import ItemTooltip from "../MatchDetails/ItemTooltip";
import type { THero } from "../../types";
import type { TAbility } from "../HeroDetails/data";
import type { getHeroGuideData } from "../../api/hero-guides.server";
import type { GuideAbility } from "./data";

const mostPickedTalent = (choices: GuideAbility[]) => {
  const percentages = choices.flatMap(({ percent }) => percent === undefined ? [] : [percent]);
  if (choices.length < 2 || percentages.length !== choices.length) return;
  const highest = Math.max(...percentages);
  const leaders = choices.filter((talent) => talent.percent === highest);
  if (highest > 0 && leaders.length === 1) return leaders[0].id;
};

const HeroGuideContent = ({ hero, guide, abilities }: { hero: THero; guide: NonNullable<Awaited<ReturnType<typeof getHeroGuideData>>>; abilities: TAbility[] }) => {
  const [lane, setLane] = useState("all");
  const build = guide.builds.find((entry) => entry.lane === lane) ?? guide.builds[0];
  const hasItems = GUIDE_PHASES.some(({ id }) => build.items[id]?.length);
  return <article className="space-y-6">
    <header><h2 className="text-xl font-semibold">Hero guide</h2><p className="mt-1 text-sm text-muted-foreground">Item builds, skill order, and talents from recent professional matches.</p></header>
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-1 rounded-lg border bg-card p-1" role="group" aria-label="Guide lane">{GUIDE_LANES.map((option) => <button key={option.id} type="button" aria-pressed={lane === option.id} disabled={guide.source === "popularity" && option.id !== "all"} onClick={() => setLane(option.id)} className={`rounded-md px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 ${lane === option.id ? "bg-muted font-semibold" : "text-muted-foreground hover:text-foreground"}`}>{option.label}</button>)}</div><p className="text-xs text-muted-foreground">{guide.source === "matches" ? `${build.matches} sampled matches · last 120 days` : "Professional item popularity · lane data unavailable"}</p></div>
    <section aria-labelledby="guide-items" className="space-y-3"><h2 id="guide-items" className="text-xl font-semibold">Item build</h2>{hasItems ? <div className="grid gap-3 sm:grid-cols-2">{GUIDE_PHASES.map((phase) => <div key={phase.id} className="rounded-xl border bg-card p-4"><h3 className="font-semibold">{phase.label}</h3><p className="text-xs text-muted-foreground">{phase.note}</p>{build.items[phase.id]?.length ? <ul className="mt-3 flex flex-wrap gap-2">{build.items[phase.id].map((item) => <li key={item.key} className="flex w-14 flex-col items-center gap-1 text-center text-[10px]">{guide.itemDetails[item.key] ? <ItemTooltip itemKey={item.key} items={guide.itemDetails} to={`/items?item=${item.key}`} className="h-9 w-12" /> : <Link to={`/items?item=${item.key}`} aria-label={item.name} className="rounded-md focus-visible:outline-2 focus-visible:outline-ring">{item.img ? <img src={getCdnUrl(item.img)} alt="" className="h-9 w-12 rounded bg-muted object-cover" /> : <span className="grid h-9 w-12 place-items-center rounded bg-muted">?</span>}</Link>}<span className="line-clamp-2">{item.name}</span><span className="text-muted-foreground">{item.percent !== undefined ? `${item.percent}%` : item.count}</span></li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">No purchases available.</p>}</div>)}</div> : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No item data is available for this lane.</p>}</section>
    <section aria-labelledby="guide-skills" className="space-y-3"><div><h2 id="guide-skills" className="text-xl font-semibold">Skill order</h2><p className="text-xs text-muted-foreground">Most common ability at each upgrade; talents are shown separately.</p></div>{build.skills.length ? <ol className="grid grid-cols-4 gap-2 rounded-xl border bg-card p-3 sm:grid-cols-6 lg:grid-cols-9">{build.skills.map((skill, index) => <li key={index} className="flex min-w-0 flex-col items-center gap-1 text-center"><span className="text-xs text-muted-foreground">{index + 1}</span><SkillTooltip skill={skill} ability={abilities.find((ability) => ability.key === skill.key || ability.name === skill.name)} heroName={hero.name} /><span className="line-clamp-2 text-[10px]">{skill.name}</span></li>)}</ol> : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Skill order is unavailable for this lane.</p>}</section>
    <section aria-labelledby="guide-talents" className="space-y-3"><h2 id="guide-talents" className="text-xl font-semibold">Talents</h2>{build.talents.length ? <div className="grid gap-2 sm:grid-cols-2">{build.talents.map((tier) => {
      const mostPicked = mostPickedTalent(tier.choices);
      return <div key={tier.level} className="rounded-xl border bg-card p-3"><h3 className="text-sm font-semibold">Level {tier.level}</h3><ul className="mt-2 space-y-1">{tier.choices.map((talent) => {
        const picked = talent.id === mostPicked;
        return <li key={talent.id} className={`flex justify-between gap-2 rounded-md border px-2 py-1 text-xs ${picked ? "border-primary/60 bg-primary/15 font-semibold text-accent-foreground ring-1 ring-primary/40 ring-inset" : "border-transparent"}`}><span>{talent.name}{picked && <span className="sr-only"> (most picked)</span>}</span><span className={`shrink-0 ${picked ? "font-bold" : "text-muted-foreground"}`}>{talent.percent ?? 0}%</span></li>;
      })}</ul></div>;
    })}</div> : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Talent picks are unavailable for this lane.</p>}</section>
    <p className="text-sm text-muted-foreground">Looking for community builds? <a href={getSteamGuideUrl(hero.localized_name)} target="_blank" rel="noopener noreferrer" className="text-accent-foreground hover:underline">Browse {hero.localized_name} guides on Steam</a>.</p>
  </article>;
};

export default HeroGuideContent;

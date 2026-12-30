import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import type { THero } from "../../types";
import type { getHeroGuideData } from "../../api/hero-guides.server";
import type { TAbility } from "../HeroDetails/data";
import ItemTooltip from "../MatchDetails/ItemTooltip";
import SkillTooltip from "./SkillTooltip";

type Guide = NonNullable<Awaited<ReturnType<typeof getHeroGuideData>>>;

const HeroGuidePreview = ({ hero, guide, abilities }: { hero: THero; guide: Guide | null; abilities: TAbility[] }) => {
  const build = guide?.builds.find((entry) => entry.lane === "all");
  if (!guide || !build) return <p role="status" className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Recommended build and skill order are unavailable right now.</p>;
  const skills = build.skills.slice(0, 6);
  const items = build.items.late ?? [];
  return <section aria-labelledby="hero-guide-preview" className="min-w-0 rounded-xl border bg-card p-4">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id="hero-guide-preview" className="text-lg font-semibold">Recommended build &amp; skill order</h2><p className="mt-1 text-xs text-muted-foreground">{guide.source === "matches" ? `From ${build.matches} recent professional matches · all lanes` : "Professional item popularity · skill order unavailable"}</p></div><Link to={`/heroes/${hero.id}?tab=guide`} className="text-sm font-medium text-accent-foreground hover:underline">Full guide →</Link></div>
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div><h3 className="text-sm font-semibold">Late-game items <span className="font-normal text-muted-foreground">· 25+ minutes</span></h3>{items.length ? <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{items.map((item) => <li key={item.key} className="flex min-w-0 items-center gap-2">{guide.itemDetails[item.key] ? <ItemTooltip itemKey={item.key} items={guide.itemDetails} to={`/items?item=${item.key}`} className="h-8 w-10" /> : <Link to={`/items?item=${item.key}`} aria-label={item.name} className="rounded-md focus-visible:outline-2 focus-visible:outline-ring">{item.img ? <img src={getCdnUrl(item.img)} alt="" className="h-8 w-10 rounded bg-muted object-cover" /> : <span className="grid h-8 w-10 place-items-center rounded bg-muted">?</span>}</Link>}<span className="min-w-0 text-xs"><span className="block truncate" title={item.name}>{item.name}</span>{item.percent !== undefined && <span className="text-muted-foreground">{item.percent}%</span>}</span></li>)}</ul> : <p className="mt-2 text-xs text-muted-foreground">Late-game items unavailable.</p>}</div>
      <div><h3 className="text-sm font-semibold">Skill order <span className="font-normal text-muted-foreground">· first 6 upgrades</span></h3>{skills.length ? <ol className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">{skills.map((skill, index) => <li key={`${skill.id}-${index}`} className="min-w-0 text-center"><span className="mb-1 block text-[10px] text-muted-foreground">{index + 1}</span><div className="flex justify-center"><SkillTooltip skill={skill} ability={abilities.find((ability) => ability.key === skill.key || ability.name === skill.name)} heroName={hero.name} /></div><span className="mt-1 block truncate text-[10px]" title={skill.name}>{skill.name}</span></li>)}</ol> : <p className="mt-2 text-xs text-muted-foreground">Skill order unavailable.</p>}</div>
    </div>
  </section>;
};

export default HeroGuidePreview;

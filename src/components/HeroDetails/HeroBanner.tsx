import { Link } from "react-router";
import { TbBow, TbSwords } from "react-icons/tb";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getAbilityImage, getImageUrl } from "../../../utils";
import { Attributes, type THero } from "../../types";
import { ATTRIBUTE_COLORS } from "./stats";
import HeroTooltip from "../Heroes/HeroTooltip";
import SkillTooltip from "../Guides/SkillTooltip";
import type { TAbility } from "./data";

const HeroBanner = ({ hero, patch, abilities = [], selectedAbility, onAbilitySelect }: { hero: THero; patch: { patch: string; updatedAt: string }; abilities?: TAbility[]; selectedAbility?: string; onAbilitySelect?: (key: string) => void }) => {
  const color = ATTRIBUTE_COLORS[hero.primary_attr];
  const attribute = Attributes[hero.primary_attr];
  const AttackIcon = hero.attack_type === "Ranged" ? TbBow : TbSwords;
  const image = getImageUrl(null, hero.img);

  return (
    <header
      className="relative isolate w-full overflow-hidden border-b border-border/50 bg-card"
      style={{ borderBottom: `3px solid ${color}` }}
    >
      <img src={image} alt="" aria-hidden="true" fetchPriority="high" className="pointer-events-none absolute inset-0 -z-20 size-full scale-110 object-cover object-[center_35%] opacity-65 blur-xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-background/85 via-background/50 to-background/75" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: `linear-gradient(100deg, transparent 15%, ${color}25)` }} />
      <div className="mx-auto grid w-full max-w-6xl gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)] lg:items-center">
        <div className="relative z-10 flex min-w-0 flex-col items-start gap-3">
          <h1 className="text-3xl font-bold tracking-wide sm:text-4xl">
            {hero.localized_name}
          </h1>
          <p className="text-xs text-muted-foreground">Hero data: <a className="font-medium text-accent-foreground hover:underline" href={`https://www.dota2.com/patches/${patch.patch}`}>Patch {patch.patch}</a> · Updated <time dateTime={patch.updatedAt}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(patch.updatedAt))}</time> UTC</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
            <span
              className="flex items-center gap-2 rounded-full border bg-background/70 py-1 pr-3 pl-1"
              style={{ color, borderColor: color }}
            >
              <img src={getAbilityImage(attribute)} alt="" className="size-6" />
              {attribute}
            </span>
            <span className="flex items-center gap-1">
              <AttackIcon aria-hidden className="size-5" />
              {hero.attack_type}
            </span>
          </div>
          <ul className="flex flex-wrap gap-1.5" aria-label="Roles">
            {hero.roles.map((role) => (
              <li key={role}>
                <Badge variant="secondary">{role}</Badge>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2"><Link
            to={`/heroes/${hero.id}/breakdown`}
            className={buttonVariants({
              variant: "secondary",
              className: "h-10 px-4 ring-1 ring-foreground/20",
            })}
          >
            Hero breakdown
          </Link><Link to={`/compare?kind=heroes&a=${hero.id}`} className={buttonVariants({ variant: "outline" })}>Compare hero</Link><Link to={`/heroes/${hero.id}?tab=guide`} className={buttonVariants({ variant: "outline" })}>Hero guide</Link></div>
        </div>
        <HeroTooltip heroId={hero.id} hero={hero} className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-none">
          <img src={image} alt={hero.localized_name} className="aspect-video w-full rounded-lg object-contain" />
        </HeroTooltip>
        {abilities.length > 0 && <div className="relative z-10 min-w-0 lg:justify-self-end"><h2 className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Abilities</h2><div className="flex flex-wrap gap-2 lg:max-w-72 lg:justify-end">{abilities.slice(0, 6).map((ability, index) => <SkillTooltip key={ability.key} heroName={hero.name} skill={{ id: index, key: ability.key, name: ability.name, img: ability.img, count: 0 }} ability={ability} label={`View ${ability.name}`} selected={selectedAbility === ability.key} onSelect={() => onAbilitySelect?.(ability.key)} side="bottom" className="size-10 rounded-lg border bg-background/70 opacity-75 transition hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-ring sm:size-12" />)}</div>{abilities.length > 6 && <button type="button" onClick={() => onAbilitySelect?.(abilities[0].key)} className="mt-2 text-xs text-accent-foreground hover:underline lg:block lg:ml-auto">View all {abilities.length} abilities</button>}</div>}
      </div>
    </header>
  );
};

export default HeroBanner;

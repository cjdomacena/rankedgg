import { Link } from "react-router";
import { TbBow, TbSwords } from "react-icons/tb";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getAbilityImage, getImageUrl } from "../../../utils";
import { Attributes, type THero } from "../../types";
import { ATTRIBUTE_COLORS } from "./stats";
import HeroTooltip from "../Heroes/HeroTooltip";

const HeroBanner = ({ hero, patch }: { hero: THero; patch: { patch: string; updatedAt: string } }) => {
  const color = ATTRIBUTE_COLORS[hero.primary_attr];
  const attribute = Attributes[hero.primary_attr];
  const AttackIcon = hero.attack_type === "Ranged" ? TbBow : TbSwords;
  const image = getImageUrl(null, hero.img);

  return (
    <header
      className="relative isolate overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
      style={{ borderBottom: `3px solid ${color}` }}
    >
      <img
        src={image}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-10 size-full scale-125 object-cover opacity-30 blur-2xl"
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `linear-gradient(100deg, transparent 20%, ${color}33)`,
        }}
      />
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        <HeroTooltip heroId={hero.id} hero={hero} className="w-full sm:w-80">
          <img src={image} alt={hero.localized_name} className="aspect-video w-full rounded-lg object-cover shadow-xl" />
        </HeroTooltip>
        <div className="flex min-w-0 flex-col items-start gap-3">
          <h1 className="text-3xl font-bold tracking-wide sm:text-4xl">
            {hero.localized_name}
          </h1>
          <p className="text-xs text-muted-foreground">Hero data: <a className="font-medium text-primary hover:underline" href={`https://www.dota2.com/patches/${patch.patch}`}>Patch {patch.patch}</a> · Updated <time dateTime={patch.updatedAt}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(patch.updatedAt))}</time> UTC</p>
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
            Hero Benchmarks
          </Link><Link to={`/compare?kind=heroes&a=${hero.id}`} className={buttonVariants({ variant: "outline" })}>Compare hero</Link><Link to={`/heroes/${hero.id}/guides`} className={buttonVariants({ variant: "outline" })}>Hero guides</Link></div>
        </div>
      </div>
    </header>
  );
};

export default HeroBanner;

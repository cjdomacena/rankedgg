import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import type { THero } from "../../types";
import HeroTooltip from "../Heroes/HeroTooltip";

export type THeroCard = Pick<
  THero,
  "id" | "img" | "primary_attr" | "roles" | "attack_type"
> & { localized_name: string };

type Props = {
  hero: THeroCard;
  selectedRoles: string[];
};

const HeroCard = ({ hero, selectedRoles }: Props) => (
  <Link
    to={`/heroes/${hero.id}`}
    className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-border bg-card/75 outline-none transition-colors hover:border-ring/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/70"
  >
    <div className="aspect-video overflow-hidden border-b border-(--attr)/60 bg-muted">
      <HeroTooltip heroId={hero.id} hero={hero} focusable={false} className="h-full w-full">
        <img src={getCdnUrl(hero.img)} alt="" width={256} height={144} loading="lazy" className="h-full w-full object-cover" />
      </HeroTooltip>
    </div>
    <div className="space-y-1.5 p-2.5">
      <h3 className="text-sm leading-tight font-semibold break-words">
        {hero.localized_name}
      </h3>
      <p className="text-xs leading-snug text-muted-foreground">
        {hero.roles.map((role, index) => (
          <span key={role}>
            {index > 0 ? " · " : null}
            <span
              className={
                selectedRoles.includes(role)
                  ? "font-semibold text-foreground"
                  : undefined
              }
            >
              {role}
            </span>
          </span>
        ))}
      </p>
    </div>
    <span className="absolute top-1.5 right-1.5 rounded-sm bg-background/80 px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-wide text-foreground uppercase">
      {hero.attack_type}
    </span>
  </Link>
);

export default HeroCard;

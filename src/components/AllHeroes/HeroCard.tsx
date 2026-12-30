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

// the accent colour comes from --attr, set by the surrounding section
const HeroCard = ({ hero, selectedRoles }: Props) => (
  <Link
    to={`/heroes/${hero.id}`}
    className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-lg border bg-card outline-none transition hover:-translate-y-1 hover:border-(--attr) hover:shadow-lg hover:shadow-(color:--attr)/20 focus-visible:border-(--attr) focus-visible:ring-3 focus-visible:ring-(--attr)/50 motion-reduce:transform-none"
  >
    <div className="aspect-video overflow-hidden border-b-2 border-(--attr) bg-muted">
      <HeroTooltip heroId={hero.id} hero={hero} focusable={false} className="h-full w-full">
        <img src={getCdnUrl(hero.img)} alt="" width={256} height={144} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none" />
      </HeroTooltip>
    </div>
    <div className="space-y-1 p-2">
      <h3 className="text-sm leading-tight font-bold break-words">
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
    <span className="absolute top-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[0.65rem] font-semibold tracking-wide text-white uppercase">
      {hero.attack_type}
    </span>
  </Link>
);

export default HeroCard;

import { PlusIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCdnUrl } from "../../../utils";
import { TEAM_SIZE, type TSide, type TTeamKey } from "../../../utils/draft";
import { SIDE_NAMES, TEAM_NAMES, type TDraftHero } from "./types";
import HeroTooltip from "../Heroes/HeroTooltip";

type Props = {
  team: TTeamKey;
  side: TSide;
  heroes: TDraftHero[];
  onAdd: () => void;
  onRemove: (id: number) => void;
};

const TeamPanel = ({ team, side, heroes, onAdd, onRemove }: Props) => (
  <section
    aria-label={TEAM_NAMES[team]}
    className={cn(
      "min-w-0 rounded-xl border-t-2 bg-card p-3",
      side === "radiant" ? "border-t-emerald-500" : "border-t-red-500"
    )}
  >
    <div className="mb-2 flex items-baseline justify-between gap-2">
      <h2 className="font-bold">
        {TEAM_NAMES[team]}{" "}
        <span
          className={cn(
            "text-xs font-medium",
            side === "radiant" ? "text-emerald-400" : "text-red-400"
          )}
        >
          {SIDE_NAMES[side]}
        </span>
      </h2>
      <span className="text-xs text-muted-foreground">
        {heroes.length}/{TEAM_SIZE}
      </span>
    </div>
    <ul className="grid grid-cols-5 gap-1.5">
      {Array.from({ length: TEAM_SIZE }, (_, slot) => {
        const hero = heroes[slot];
        return (
          <li key={hero?.id ?? `empty-${slot}`} className="min-w-0">
            {hero ? (
              <div className="relative">
                <HeroTooltip heroId={hero.id} hero={hero} link className="w-full">
                  <img src={getCdnUrl(hero.img)} alt="" className="aspect-4/3 w-full rounded-md bg-muted object-cover" />
                </HeroTooltip>
                <button
                  type="button"
                  aria-label={`Remove ${hero.localized_name}`}
                  onClick={() => onRemove(hero.id)}
                  className="absolute top-0.5 right-0.5 flex size-6 items-center justify-center rounded bg-black/75 text-white outline-none hover:bg-destructive focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon className="size-3.5" />
                </button>
                <p className="mt-1 truncate text-center text-xs">
                  {hero.localized_name}
                </p>
              </div>
            ) : (
              <button
                type="button"
                aria-label={`Add hero to ${TEAM_NAMES[team].toLowerCase()}`}
                onClick={onAdd}
                className="flex aspect-4/3 w-full items-center justify-center rounded-md border border-dashed text-muted-foreground outline-none hover:border-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
              >
                <PlusIcon className="size-5" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  </section>
);

export default TeamPanel;

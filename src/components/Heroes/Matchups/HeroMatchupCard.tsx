import { Progress } from "@/components/ui/progress";
import HeroIcon from "../HeroIcon";
import { getHeroTooltipData } from "../HeroTooltip";
import type { TMatchup } from "../../../types";
import { cn } from "@/lib/utils";

type Props = {
  hero: TMatchup & { info?: { localized_name?: string; icon: string } };
  max?: number;
  variant?: "card" | "row";
};

const HeroMatchupCard = ({ hero, max, variant = "card" }: Props) => {
  const name = getHeroTooltipData(hero.hero_id, hero.info)?.name ?? "Unknown hero";
  const rate = hero.games_played ? `${(hero.wins / hero.games_played * 100).toFixed(1)}%` : "—";
  return (
    <div
      className={cn("flex w-full min-w-0 items-center gap-2", variant === "row" ? "py-3" : "rounded-lg border bg-background/40 p-2")}
      key={hero.hero_id}
    >
      <HeroIcon heroIndex={hero.hero_id} info={hero.info} isRadiant={true} className="size-8" />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs"><span className="truncate font-medium" title={name}>{name}</span><span className="shrink-0 font-semibold tabular-nums">{rate}</span></div>
        <div className="mb-1 flex justify-between gap-2 text-[10px] text-muted-foreground">
          <span>{hero.wins} wins</span><span>{hero.games_played} games</span>
        </div>
        <Progress
          aria-label={`${name} win rate`}
          value={hero.wins}
          max={max ?? (hero.games_played || 1)}
          indicatorClassName="bg-green-500"
        />
      </div>
    </div>
  );
};

export default HeroMatchupCard;

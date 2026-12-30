import { Progress } from "@/components/ui/progress";
import HeroIcon from "../HeroIcon";

type Props = {
  hero: any;
  max: number;
};

const HeroMatchupCard = ({ hero, max }: Props) => {
  return (
    <div
      className="w-full p-4 inline-flex gap-4 items-center bg-card text-card-foreground ring-1 ring-foreground/10 rounded-xl"
      key={hero.hero_id}
    >
      <HeroIcon heroIndex={hero.hero_id} info={hero.info} isRadiant={true} />
      <div className="w-full">
        <div className="flex justify-between mb-1 text-xs text-muted-foreground">
          <span>{hero.wins} Wins</span>
          <span>{hero.games_played} games</span>
        </div>
        <Progress
          aria-label="Wins"
          value={hero.wins}
          max={max}
          indicatorClassName="bg-green-500"
        />
      </div>
    </div>
  );
};

export default HeroMatchupCard;

import { Link } from "react-router";
import { formatStartTime, getGameModeName } from "../../../utils";
import RankImage from "../Players/RankImage";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type Props = {
  cluster: string | number;
  gameMode: string | number;
  matchId: string | number;
  avgRankTier: number | null;
  startTime: number;
  duration: number;
};

const RANK_NAMES = [
  "Herald",
  "Guardian",
  "Crusader",
  "Archon",
  "Legend",
  "Ancient",
  "Divine",
  "Immortal",
];

// avg_rank_tier: tens digit is the medal (1 = Herald ... 8 = Immortal)
const getRankName = (avgRankTier: number | null) => {
  return RANK_NAMES[Math.floor((avgRankTier ?? 0) / 10) - 1] ?? "Uncalibrated / NA";
};

const PublicMatchInfo = ({ gameMode, matchId, avgRankTier, startTime, duration }: Props) => {
  return (
    <div className="h-auto flex items-end gap-2 justify-between">
      <div>
        <Tooltip>
          <TooltipTrigger render={<div className="text-2xs flex h-fit w-fit mr-auto" />}>
            <RankImage avg_rank_tier={avgRankTier ?? 0} />
          </TooltipTrigger>
          <TooltipContent side="bottom">{`Avg. Rank - ${getRankName(avgRankTier)}`}</TooltipContent>
        </Tooltip>
        <p className="text-xs text-left capitalize">
          {getGameModeName(gameMode)}
        </p>
        <p className="text-xs">{formatStartTime(startTime, duration)}</p>
      </div>
      <div>
        <p className="text-xs text-right capitalize">{matchId}</p>
        <Link to={`/matches/public/${matchId}`}>
          <p className="text-xs font-semibold hover:text-muted-foreground cursor-pointer flex items-center">
            View Details
          </p>
        </Link>
      </div>
    </div>
  );
};

export default PublicMatchInfo;

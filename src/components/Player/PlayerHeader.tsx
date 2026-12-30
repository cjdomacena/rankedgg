import { Link } from "react-router";
import { ExternalLink } from "lucide-react";
import { getRankMedal } from "../../../utils/player";
import rank0 from "../../assets/rank_icon_0.png";
import rank1 from "../../assets/rank_icon_1.png";
import rank2 from "../../assets/rank_icon_2.png";
import rank3 from "../../assets/rank_icon_3.png";
import rank4 from "../../assets/rank_icon_4.png";
import rank5 from "../../assets/rank_icon_5.png";
import rank6 from "../../assets/rank_icon_6.png";
import rank7 from "../../assets/rank_icon_7.png";
import rank8 from "../../assets/rank_icon_8.png";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber, winRate, type TWinLoss } from "./data";
import type { getProfile } from "./profile.server";

const RANK_ICONS = [
  rank0,
  rank1,
  rank2,
  rank3,
  rank4,
  rank5,
  rank6,
  rank7,
  rank8,
];

type Props = {
  player: Awaited<ReturnType<typeof getProfile>>;
  wl: TWinLoss;
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-lg font-bold tabular-nums">{value}</dd>
  </div>
);

const PlayerHeader = ({ player, wl }: Props) => {
  const rank = getRankMedal(player.rankTier);
  const rankLabel = rank?.label ?? "Uncalibrated";
  const games = wl.win + wl.lose;

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
          {player.avatar ? (
            <img
              src={player.avatar}
              alt=""
              className="size-16 shrink-0 rounded-lg sm:size-20"
            />
          ) : (
            <div className="size-16 shrink-0 rounded-lg bg-muted sm:size-20" />
          )}
          <div className="min-w-0 space-y-1">
            <h1 className="truncate text-2xl font-bold">
              {player.proName ?? player.persona}
            </h1>
            {player.proName && (
              <p className="truncate text-muted-foreground">{player.persona}</p>
            )}
            <a
              href={player.steamUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-sky-400 hover:underline"
            >
              Steam profile <ExternalLink className="size-3" />
            </a>
            <Link to={`/compare?kind=players&a=${player.accountId}`} className="text-xs text-accent-foreground hover:underline">Compare player</Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <img src={RANK_ICONS[rank?.medal ?? 0]} alt="" className="size-14" />
          <div className="space-y-1">
            <p className="font-semibold">{rankLabel}</p>
            {player.leaderboardRank ? (
              <Badge variant="secondary">
                Leaderboard #{player.leaderboardRank}
              </Badge>
            ) : null}
          </div>
        </div>

        {games > 0 && (
          <dl className="flex gap-5">
            <Stat label="Wins" value={formatNumber(wl.win)} />
            <Stat label="Losses" value={formatNumber(wl.lose)} />
            <Stat label="Win rate" value={`${winRate(wl.win, games)}%`} />
          </dl>
        )}
      </CardContent>
    </Card>
  );
};

export default PlayerHeader;

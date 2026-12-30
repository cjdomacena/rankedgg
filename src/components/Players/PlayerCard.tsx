import { Link } from "react-router";
import { getPlayerImage } from "../../../utils";
import type { TPlayers } from "../../types";
import PlayerImage from "./PlayerImage";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type Props = {
  player: TPlayers;
  max: number;
  variant?: "card" | "row";
};

const PlayerCard = ({ player, max, variant = "card" }: Props) => {
  return (
    <div className={cn("flex min-w-0 items-center gap-3 text-card-foreground", variant === "row" ? "py-3" : "rounded-xl border bg-card p-3")}>
      <PlayerImage src={player.account_id ? getPlayerImage(player.account_id) : undefined} />
      <div className="min-w-0 flex-1">
        <h3 className={player.name ? "truncate text-sm font-semibold" : "truncate text-xs text-muted-foreground"}>
          {player.account_id ? (
            <Link
              to={`/players/${player.account_id}`}
              className="hover:underline underline-offset-2"
            >
              {player.name || "Name not available"}
            </Link>
          ) : (
            player.name || "Name not available"
          )}
        </h3>
        <div className="w-full">
          <div className="mb-1 mt-1 flex flex-wrap justify-between gap-x-2 text-xs text-muted-foreground">
            <span>{player.wins ?? "—"} wins</span>
            <span>{player.games_played ?? "—"} games</span>
          </div>
          <Progress
            aria-label="Wins"
            value={Math.min(player.wins ?? 0, max || 1)}
            max={max || 1}
            indicatorClassName="bg-sky-400"
          />
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;

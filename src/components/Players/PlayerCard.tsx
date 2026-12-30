import React from "react";
import { Link } from "react-router";
import { getPlayerImage } from "../../../utils";
import { TPlayers } from "../../types";
import PlayerImage from "./PlayerImage";
import { Progress } from "@/components/ui/progress";

type Props = {
  player: TPlayers;
  max: number;
};

const PlayerCard = ({ player, max }: Props) => {
  return (
    <div className="bg-card text-card-foreground ring-1 ring-foreground/10 p-4 space-y-2 rounded-xl shadow flex items-center gap-4">
      <PlayerImage src={getPlayerImage(player.account_id ?? "")} />
      <div className="flex-grow">
        <h1
          className={player.name ? undefined : "text-2xs text-muted-foreground"}
        >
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
        </h1>
        <div className="w-full">
          <div className="flex justify-between mb-1 text-xs text-muted-foreground">
            <span>{player.wins ?? "Not available"} Wins</span>
            <span>{player.games_played} games</span>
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

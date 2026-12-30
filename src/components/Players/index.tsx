import { FaCoins } from "react-icons/fa";
import { GiShatteredSword } from "react-icons/gi";
import { Link } from "react-router";
import { getHeroLevel, getImageUrl } from "../../../utils";
import { useInitialHeroes } from "../../api";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type Props = {
  player: any;
};

const PlayerMatchInfo = ({ player }: Props) => {
  useInitialHeroes(); // rerender once hero icons are known
  const t = getImageUrl;
  const level = getHeroLevel;
  return (
    <div
      className="p-4 bg-card text-card-foreground ring-1 ring-foreground/10 w-full flex gap-4 items-center rounded-xl min-w-[150px]"
      key={player.account_id}>
      <div>
        <img
          src={t(player.hero_id, "")}
          className={`w-8 h-8 ${player.isRadiant ? "custom-shadow-radiant" : "custom-shadow"}`}
        />
        <div className="text-xs mt-2 text-center w-fit mx-auto">
          {player.xp_t ? level(player.xp_t[player.xp_t.length - 1]) : null}
        </div>
      </div>
      <div className="space-y-0.5">
        <h4>
          {player.account_id ? (
            <Link
              to={`/players/${player.account_id}`}
              className="hover:underline underline-offset-2"
            >
              {player.name || player.personaname || "View player"}
            </Link>
          ) : (
            <span className="text-2xs text-muted-foreground">Name not Available</span>
          )}
        </h4>
        <Tooltip>
          <TooltipTrigger render={<div className="text-xs flex items-center w-fit" />}>
            <p>
              {player.kills}/{player.deaths}/{player.assists}
            </p>
          </TooltipTrigger>
          <TooltipContent>K/D/A</TooltipContent>
        </Tooltip>
        <div className="pt-2 flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger render={<p className="flex items-center text-xs" />}>
              <GiShatteredSword className="w-4 h-4 mr-1" />
              {new Intl.NumberFormat("en-US").format(Number(player.hero_damage ?? 0))}
            </TooltipTrigger>
            <TooltipContent>Hero Damage</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<div className="flex items-center text-xs" />}>
              <FaCoins className="mr-2" />
              {new Intl.NumberFormat("en-US").format(Number(player.net_worth ?? 0))}
            </TooltipTrigger>
            <TooltipContent>Net Worth</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
};

export default PlayerMatchInfo;

import { Link } from "react-router";
import {
  formatDuration,
  getCdnUrl,
  getGameModeName,
} from "../../../utils";
import { isWin, type TRecentPlayerMatch } from "../../../utils/player";
import RelativeTime from "../Home/RelativeTime";
import { cn } from "@/lib/utils";
import type { THeroInfo } from "./data";
import Section from "./Section";
import HeroTooltip from "../Heroes/HeroTooltip";

type Props = {
  matches: TRecentPlayerMatch[];
  heroes: Record<number, THeroInfo>;
};

const MatchList = ({ matches, heroes }: Props) => (
  <Section title="Recent matches">
    <ul className="divide-y">
      {matches.map((match) => {
        const hero = heroes[match.hero_id];
        const won = isWin(match);
        return (
          <li key={match.match_id}>
            <Link
              to={`/matches/${match.match_id}`}
              className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted/50"
            >
              <span
                className={cn(
                  "w-6 shrink-0 text-center font-bold",
                  won ? "text-emerald-400" : "text-red-400"
                )}
              >
                <span aria-hidden>{won ? "W" : "L"}</span>
                <span className="sr-only">{won ? "Win" : "Loss"}</span>
              </span>
              {hero ? (
                <HeroTooltip heroId={match.hero_id} hero={hero} focusable={false}>
                  <img src={getCdnUrl(hero.icon)} alt="" loading="lazy" className="size-8 shrink-0" />
                </HeroTooltip>
              ) : (
                <span className="size-8 shrink-0 rounded-full bg-muted" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {hero?.name ?? "Unknown hero"}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  <span className="capitalize">
                    {getGameModeName(match.game_mode)}
                  </span>
                  {" · "}
                  <RelativeTime time={match.start_time} />
                </span>
              </span>
              <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">
                {match.gold_per_min} GPM
              </span>
              <span className="shrink-0 text-right tabular-nums">
                <span className="block font-medium">
                  {match.kills}/{match.deaths}/{match.assists}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {formatDuration(match.duration)}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  </Section>
);

export default MatchList;

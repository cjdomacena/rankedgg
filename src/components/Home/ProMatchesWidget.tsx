import { BiTrophy } from "react-icons/bi";
import { Link } from "react-router";
import type { TProMatch } from "../../types";
import TeamLogo from "@/components/Teams/TeamLogo";
import RelativeTime from "./RelativeTime";
import Widget, { WidgetFallback } from "./Widget";

export type TRecentMatch = Pick<
  TProMatch,
  | "match_id"
  | "start_time"
  | "duration"
  | "radiant_name"
  | "dire_name"
  | "radiant_score"
  | "dire_score"
  | "radiant_win"
  | "league_name"
> & { radiantLogo?: string; direLogo?: string };

const Team = ({ name, won, logo }: { name: string; won: boolean; logo?: string }) => (
  <span
    className={`flex min-w-0 items-center gap-2 ${
      won ? "font-semibold" : "text-muted-foreground"
    }`}
  >
    <TeamLogo name={name} src={logo} className="size-6 shrink-0 rounded" />
    <span className="truncate">{name}</span>
    {won && (
      <span className="shrink-0 rounded bg-green-500/15 px-1.5 text-xs text-green-500">
        Winner
      </span>
    )}
  </span>
);

const ProMatchesWidget = ({ matches }: { matches: TRecentMatch[] | null }) => (
  <Widget
    title="Pro Matches"
    description="Latest results from the pro scene"
    icon={<BiTrophy className="text-accent-foreground" />}
    to="/matches/professional"
    linkLabel="View all pro matches"
  >
    {matches?.length ? (
      <ul className="divide-y">
        {matches.map((match) => (
          <li key={match.match_id}>
            <Link
              to={`/matches/professional/${match.match_id}`}
              className="block rounded-lg p-2 hover:bg-muted"
            >
              <span className="flex justify-between gap-3">
                <Team
                  name={match.radiant_name || "Radiant"}
                  logo={match.radiantLogo}
                  won={match.radiant_win}
                />
                <span className="tabular-nums">{match.radiant_score}</span>
              </span>
              <span className="flex justify-between gap-3">
                <Team
                  name={match.dire_name || "Dire"}
                  logo={match.direLogo}
                  won={!match.radiant_win}
                />
                <span className="tabular-nums">{match.dire_score}</span>
              </span>
              <span className="mt-1 flex justify-between gap-3 text-xs text-muted-foreground">
                <span className="truncate">
                  {match.league_name || "Unknown league"}
                </span>
                <span className="shrink-0">
                  <RelativeTime time={match.start_time + match.duration} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    ) : (
      <WidgetFallback>
        Pro matches are unavailable right now. Please check back soon.
      </WidgetFallback>
    )}
  </Widget>
);

export default ProMatchesWidget;

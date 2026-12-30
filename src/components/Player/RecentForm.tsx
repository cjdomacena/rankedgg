import { Link } from "react-router";
import { isWin, type TRecentPlayerMatch } from "../../../utils/player";
import { cn } from "@/lib/utils";
import type { THeroInfo } from "./data";
import Section from "./Section";

type Props = {
  matches: TRecentPlayerMatch[];
  heroes: Record<number, THeroInfo>;
};

const RecentForm = ({ matches, heroes }: Props) => {
  const wins = matches.filter(isWin).length;

  return (
    <Section
      title="Recent form"
      note={`${wins}W ${matches.length - wins}L, last ${matches.length} matches · newest on the right`}
    >
      <ol className="grid grid-cols-10 gap-1 sm:grid-cols-20">
        {matches.toReversed().map((match) => {
          const won = isWin(match);
          const label = `${won ? "Win" : "Loss"} as ${heroes[match.hero_id]?.name ?? "unknown hero"}`;
          return (
            <li key={match.match_id}>
              <Link
                to={`/matches/${match.match_id}`}
                aria-label={label}
                title={label}
                className={cn(
                  "grid h-8 place-items-center rounded text-xs font-bold hover:opacity-80",
                  won
                    ? "bg-emerald-500/25 text-emerald-300"
                    : "bg-red-500/25 text-red-300"
                )}
              >
                {won ? "W" : "L"}
              </Link>
            </li>
          );
        })}
      </ol>
    </Section>
  );
};

export default RecentForm;

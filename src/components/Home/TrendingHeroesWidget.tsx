import { FiTrendingUp } from "react-icons/fi";
import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import Widget, { WidgetFallback } from "./Widget";
import HeroTooltip from "../Heroes/HeroTooltip";

export type TTopHero = {
  id: number;
  name: string;
  img: string;
  winRate: number;
  matches: number;
};

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

const TrendingHeroesWidget = ({ heroes }: { heroes: TTopHero[] | null }) => (
  <Widget
    title="Trending Heroes"
    description="Highest win rate across all ranks"
    icon={<FiTrendingUp className="text-accent-foreground" />}
    to="/heroes/trending"
    linkLabel="View all trending heroes"
  >
    {heroes?.length ? (
      <ol>
        {heroes.map((hero, index) => (
          <li key={hero.id}>
            <Link
              to={`/heroes/${hero.id}`}
              className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted"
            >
              <span className="w-4 text-center text-muted-foreground tabular-nums">
                {index + 1}
              </span>
              <HeroTooltip heroId={hero.id} focusable={false}>
                <img src={getCdnUrl(hero.img)} alt="" width={64} height={36} className="h-9 w-16 rounded object-cover" />
              </HeroTooltip>
              <span className="min-w-0 flex-1 truncate font-medium">
                {hero.name}
              </span>
              <span className="text-right tabular-nums">
                <span className="block font-semibold">
                  {hero.winRate.toFixed(1)}%
                </span>
                <span className="block text-xs text-muted-foreground">
                  {compact.format(hero.matches)} picks
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    ) : (
      <WidgetFallback>
        Trending heroes are unavailable right now. Please check back soon.
      </WidgetFallback>
    )}
  </Widget>
);

export default TrendingHeroesWidget;

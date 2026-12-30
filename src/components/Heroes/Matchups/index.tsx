import { useState } from "react";
import { GiFist } from "react-icons/gi";
import { TMatchup } from "../../../types";
import FilterWinsAndGames from "../../Utilility/FilterWinsAndGames";
import HeroMatchupCard from "./HeroMatchupCard";
import Divider from "../../Utilility/Divider";
import { Button } from "@/components/ui/button";

type Props = {
  matchups: TMatchup[];
};

const MatchUps = ({ matchups }: Props) => {
  const [wins, setWins] = useState<number>(0);
  const [games, setGames] = useState<number>(0);
  const [isInitialWins, setIsInitialWins] = useState(true);
  const [isInitialGames, setIsInitialGames] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const maxWins = Math.max(0, ...matchups.map((hero) => hero.wins));
  const maxGames = Math.max(0, ...matchups.map((hero) => hero.games_played));
  const filtered = matchups.filter((hero) => hero.wins >= wins && hero.games_played >= games);
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 id="hero-matchups" className="flex items-center gap-1 whitespace-nowrap text-lg font-semibold">
          <GiFist className="w-6 h-6" />
          Hero Matchups
        </h2>
        <Divider className="ml-2" />
      </div>
      <div className="mt-3 space-y-3">
        {matchups.length > 0 ? (
          <>
            <FilterWinsAndGames
              maxGames={maxGames}
              maxWins={maxWins}
              wins={wins}
              setWins={setWins}
              games={games}
              setGames={setGames}
              isInitialWins={isInitialWins}
              isInitialGames={isInitialGames}
              setIsInitialGames={setIsInitialGames}
              setIsInitialWins={setIsInitialWins}
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {(showAll ? filtered : filtered.slice(0, 12)).map((hero) => <HeroMatchupCard hero={hero} key={hero.hero_id} />)}
            </div>
            {filtered.length > 12 && <Button variant="outline" size="sm" className="w-full" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer matchups" : `Show all ${filtered.length} matchups`}</Button>}
            {filtered.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No matchups meet those filters.</p>}
          </>
        ) : (
          <div className="text-center  w-full mx-auto p-2 text-muted-foreground text-xs">
            <span className="w-fit p-2 bg-card rounded">
              No Data available.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchUps;

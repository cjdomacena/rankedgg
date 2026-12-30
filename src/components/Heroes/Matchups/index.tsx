import { useState } from "react";
import { GiFist } from "react-icons/gi";
import { TMatchup } from "../../../types";
import FilterWinsAndGames from "../../Utilility/FilterWinsAndGames";
import HeroMatchupCard from "./HeroMatchupCard";
import Divider from "../../Utilility/Divider";

type Props = {
  matchups: TMatchup[];
};

const MatchUps = ({ matchups }: Props) => {
  const [wins, setWins] = useState<number>(0);
  const [games, setGames] = useState<number>(0);
  const [isInitialWins, setIsInitialWins] = useState(true);
  const [isInitialGames, setIsInitialGames] = useState(true);
  return (
    <div>
      <div className="px-4 rounded flex justify-between items-center">
        <h1 className="font-medium text-foreground whitespace-nowrap text-lg flex items-center gap-1">
          <GiFist className="w-6 h-6" />
          Hero Matchups
        </h1>
        <Divider className="ml-2" />
      </div>
      <div className="p-4 space-y-2">
        {matchups.length > 0 ? (
          <>
            <FilterWinsAndGames
              maxGames={matchups[0].games_played}
              maxWins={matchups[0].wins}
              wins={wins}
              setWins={setWins}
              games={games}
              setGames={setGames}
              isInitialWins={isInitialWins}
              isInitialGames={isInitialGames}
              setIsInitialGames={setIsInitialGames}
              setIsInitialWins={setIsInitialWins}
            />
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,400px),1fr))] gap-4 p-4">
              {matchups.map((hero: TMatchup) =>
                hero.wins >= wins && hero.games_played >= games ? (
                  <HeroMatchupCard
                    hero={hero}
                    max={matchups[0].wins}
                    key={hero.hero_id}
                  />
                ) : null
              )}
            </div>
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

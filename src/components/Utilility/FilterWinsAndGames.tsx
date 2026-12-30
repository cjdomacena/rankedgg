import { Dispatch, SetStateAction, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  maxWins: number;
  maxGames: number;
  wins: number;
  setWins: Dispatch<SetStateAction<number>>;
  games: number;
  setGames: Dispatch<SetStateAction<number>>;
  setIsInitialWins: Dispatch<SetStateAction<boolean>>;
  setIsInitialGames: Dispatch<SetStateAction<boolean>>;
  isInitialWins: boolean;
  isInitialGames: boolean;
};

const FilterWinsAndGames = ({
  maxWins,
  maxGames,
  wins,
  games,
  setWins,
  setGames,
  isInitialWins,
  setIsInitialWins,
  isInitialGames,
  setIsInitialGames,
}: Props) => {
  return (
    <div className="flex gap-4 2xl:flex-nowrap xl:flex-nowrap lg:flex-nowrap flex-wrap mb-4 rounded px-4">
      <div className="relative w-full">
        <Input
          type="number"
          placeholder="Min. wins (Default: none)"
          className="h-10 pr-16"
          min={1}
          max={Number(maxWins)}
          onChange={(e) => {
            setIsInitialWins(false);
            setWins(Number(e.currentTarget.value));
          }}
          value={wins === 0 || isInitialWins ? "" : wins}
        />
        <Button
          variant="secondary"
          size="sm"
          className="absolute top-1.5 right-1.5"
          onClick={() => setWins(0)}
        >
          Clear
        </Button>
      </div>

      <div className="relative w-full">
        <Input
          type="number"
          placeholder="Min. games (Default: none)"
          className="h-10 pr-16"
          min={1}
          max={maxGames}
          onChange={(e) => {
            setIsInitialGames(false);
            setGames(Number(e.currentTarget.value));
          }}
          value={games === 0 || isInitialGames ? "" : games}
        />

        <Button
          variant="secondary"
          size="sm"
          className="absolute top-1.5 right-1.5"
          onClick={() => setGames(0)}
        >
          Clear
        </Button>
      </div>
    </div>
  );
};

export default FilterWinsAndGames;

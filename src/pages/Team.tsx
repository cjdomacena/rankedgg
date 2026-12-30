import { useEffect, useId, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ApiError,
  useGetPlayers,
  useGetTeam,
  useGetTeamHeroes,
} from "../api";
import ErrorComponent from "../components/Error";
import HeroMatchupCard from "../components/Heroes/Matchups/HeroMatchupCard";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import PlayerCard from "../components/Players/PlayerCard";
import PlayerCardLoading from "../components/Players/PlayerCardLoading";
import TeamCard from "../components/Teams/TeamCard";
import FilterWinsAndGames from "../components/Utilility/FilterWinsAndGames";
import TeamLoading from "../components/Utilility/TeamLoading";
import { TPlayers, TTeam } from "./../types";
import TeamMatches from "./TeamMatches";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import Divider from "../components/Utilility/Divider";

type Props = {};

const Team = (props: Props) => {
  const { id } = useParams();
  const { data: t, error: teamError } = useGetTeam(Number(id));
  const { data: p, error: playersError } = useGetPlayers(Number(id));
  const { data: h, error: heroesError } = useGetTeamHeroes(Number(id));
  const error = teamError ?? playersError ?? heroesError;
  const isNotFound = error instanceof ApiError && error.status === 404;

  const uid = useId();

  const [players, setPlayers] = useState<TPlayers[] | null>(null);
  const [team, setTeam] = useState<TTeam | null>(null);
  const [heroes, setHeroes] = useState<any>(null);
  const [wins, setWins] = useState<number>(0);
  const [games, setGames] = useState<number>(0);
  const [isInitialWins, setIsInitialWins] = useState<boolean>(true);
  const [isInitialGames, setIsInitialGames] = useState<boolean>(true);
  const [matchInterval, setMatchInterval] = useState<number>(1);
  const navigate = useNavigate();

  useEffect(() => {
    if (isNotFound || t === null) {
      navigate(`/error/team-not-found`);
    }
    if (t) {
      if (t.hasOwnProperty("error") || t.length === 0) {
        navigate(`/error/team-not-found`);
      }
      setTeam(t);
    }
    if (p) {
      if (p.hasOwnProperty("error") || p.length === 0) {
        navigate(`/error/team-not-found`);
      }
      setPlayers(p);
    }
    if (h) {
      if (h.hasOwnProperty("error") || h.length === 0) {
        navigate(`/error/team-not-found`);
      }
      setHeroes(h);
    }

    return () => {
      setHeroes(null);
      setTeam(null);
      setPlayers(null);
    };
  }, [t, p, id, h, isNotFound]);

  if (error && !isNotFound) return <ErrorComponent />;

  return (
    <PrimaryLayout>
      <div className="w-full bg-card">
        <div className="container mx-auto">
          <Breadcrumb className="mb-4 p-4">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to={"/"} />}>Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link to={"/teams"} />}>
                  Teams
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="font-bold text-foreground">
                <BreadcrumbLink render={<Link to={"/"} />}>
                  {team?.tag ?? ""}
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="container mx-auto my-12 p-4">
        {team ? (
          <div className="w-full grid place-items-center">
            <TeamCard team={team} />
          </div>
        ) : (
          <TeamLoading />
        )}
        <Divider className="my-12" />
        <div className="w-full flex justify-between items-center mb-8">
          <h2 className="text-foreground font-bold">Recent Matches</h2>
          <NativeSelect
            className="max-w-xs mb-4"
            aria-label="Match interval"
            defaultValue={matchInterval}
            onChange={(e) => setMatchInterval(Number(e.target.value))}
          >
            <NativeSelectOption value={matchInterval} disabled>
              {matchInterval} month
            </NativeSelectOption>
            <NativeSelectOption value={1}>1 month</NativeSelectOption>
            <NativeSelectOption value={2}>2 months</NativeSelectOption>
            <NativeSelectOption value={3}>3 months</NativeSelectOption>
            <NativeSelectOption value={4}>4 months</NativeSelectOption>
            <NativeSelectOption value={5}>5 months</NativeSelectOption>
            <NativeSelectOption value={6}>6 months</NativeSelectOption>
          </NativeSelect>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,550px),1fr))] gap-12">
          <TeamMatches
            teamLogo={team?.logo_url ?? ""}
            teamName={team?.name ?? ""}
            id={team?.team_id ?? 0}
            interval={matchInterval}
          />
        </div>
        <Divider className="my-12">Active Players</Divider>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-4">
          {players
            ? players.map((player, index: number) =>
                player.is_current_team_member ? (
                  <PlayerCard
                    player={player}
                    key={`recent-${uid}-${index}-${player.account_id ?? index}`}
                    max={players[0].wins ?? 100}
                  />
                ) : null
              )
            : [0, 1, 2, 3, 4].map((n) => (
                <Skeleton className="h-32 rounded-xl" key={`players-loading-${n}`} />
              ))}
        </div>
        <Divider className="my-12">Former Players</Divider>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-4">
          {players
            ? players.map((player, index: number) =>
                !player.is_current_team_member ? (
                  <PlayerCard
                    player={player}
                    key={`former-${uid}-${index}-${player.account_id ?? index}`}
                    max={players[0].wins ?? 100}
                  />
                ) : null
              )
            : [0, 1, 2, 3, 4].map((n) => (
                <PlayerCardLoading key={`former-player-loading-${n}`} />
              ))}
        </div>
        <Divider className="my-12">Heroes</Divider>
        {heroes && heroes.length > 0 ? (
          <FilterWinsAndGames
            maxGames={heroes[0].games_played}
            maxWins={heroes[0].wins}
            wins={wins}
            setWins={setWins}
            games={games}
            setGames={setGames}
            isInitialWins={isInitialWins}
            isInitialGames={isInitialGames}
            setIsInitialGames={setIsInitialGames}
            setIsInitialWins={setIsInitialWins}
          />
        ) : null}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,350px),1fr))] gap-4 p-4">
          {heroes
            ? heroes.map((hero: any, index: number) =>
                heroes.length > 0 ? (
                  hero.wins >= wins && hero.games_played >= games ? (
                    <HeroMatchupCard
                      hero={hero}
                      max={heroes[0].wins}
                      key={`Team_heroes-${hero.hero_id}-${index}-${uid}`}
                    />
                  ) : null
                ) : (
                  <div className="text-center  w-full mx-auto p-2 text-muted-foreground text-xs">
                    <span className="w-fit p-2 bg-muted rounded">
                      No Data available.
                    </span>
                  </div>
                )
              )
            : [0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  className="w-full p-4 inline-flex gap-4 items-center bg-card text-card-foreground ring-1 ring-foreground/10 rounded-xl"
                  key={`hero-loading-${n}`}
                >
                  <Skeleton className="w-6 h-6 shrink-0" />
                  <div className="w-full">
                    <div className="flex justify-between mb-1 text-xs text-muted-foreground">
                      <span>0 Wins</span>
                      <span>0 games played</span>
                    </div>
                    <Progress aria-label="Loading" value={null} />
                  </div>
                </div>
              ))}
        </div>
      </div>
    </PrimaryLayout>
  );
};

export default Team;

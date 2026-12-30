import { useEffect, useState } from "react";
import { BiCheckCircle, BiXCircle } from "react-icons/bi";
import { FaArrowCircleRight } from "react-icons/fa";
import { Link } from "react-router";
import { filterTeamMatches, formatStartTime } from "../../utils";
import { ImageExists } from "../../utils/hooks";
import { useGetTeamMatches } from "../api";
import { TTeamMatches } from "../types";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
type Props = {
  teamLogo: string;
  teamName: string;
  id: number;
  interval: number;
};
const TeamMatches = ({ id, interval }: Props) => {
  const { data, isError } = useGetTeamMatches(id);
  const [matches, setMatches] = useState<TTeamMatches[] | null>(null);
  useEffect(() => {
    if (data) {
      if (!data.hasOwnProperty("error") || data.length > 0) {
        setMatches(filterTeamMatches(data, interval));
      }
    }
    return () => {
      setMatches(null);
    };
  }, [data, interval, id]);
  if (isError) {
    return <p className="text-xs text-muted-foreground">Could not load matches.</p>;
  }
  return (
    <>
      {matches && matches.length > 0
        ? matches.map((match: TTeamMatches) => (
            <div key={`team-matches-${match.match_id}-${match.duration}`}>
              <div className="flex justify-between px-1 mb-2">
                <p className="text-2xs max-w-[220px] truncate">
                  {match.league_name}
                </p>
                <div>
                  <p className="text-2xs ">
                    {formatStartTime(match.start_time, match.duration)}
                  </p>
                </div>
              </div>
              <div
                className="p-4 rounded-xl w-full flex bg-card text-card-foreground items-center
               2xl:flex-nowrap
              xl:flex-nowrap lg:flex-nowrap flex-wrap
             ring-1 ring-foreground/10
             gap-4
             2xl:justify-between xl:justify-between lg:justify-between md:justify-between justify-center 
              "
              >
                <div className={`flex items-center w-fit`}>
                  <div className="flex items-center gap-2 justify-start w-24">
                    {(match.radiant && match.radiant_win) ||
                    (!match.radiant && !match.radiant_win) ? (
                      <p className="flex items-center gap-1 justify-center">
                        <BiCheckCircle className="text-green-500 w-4 h-4" />
                        <span className="text-2xs  font-bold text-foreground mt-1">
                          Victory
                        </span>
                      </p>
                    ) : (
                      <p className="flex items-center gap-1 justify-center">
                        <BiXCircle className="text-red-500 w-4 h-4" />
                        <span className="text-2xs   mt-1">Defeat</span>
                      </p>
                    )}
                  </div>
                  <span className="text-center 2xl:w-fit xl:w-fit lg:w-fit w-full">
                    vs
                  </span>
                  <Tooltip>
                    <TooltipTrigger
                      render={<Link to={`/teams/${match.opposing_team_id}`} />}
                    >
                      <div className="flex items-center w-24">
                        <ImageExists
                          src={match.opposing_team_logo}
                          alt={match.opposing_team_name}
                          className="w-auto h-8 mx-auto"
                        />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>{match.opposing_team_name}</TooltipContent>
                  </Tooltip>
                </div>
                <Link
                  to={`/matches/professional/${match.match_id}`}
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                    "justify-self-end text-xs 2xl:w-fit xl:w-fit lg:w-fit md:w-fit w-full"
                  )}
                >
                  Match Details
                  <FaArrowCircleRight className="ml-1" />
                </Link>
              </div>
            </div>
          ))
        : [0, 1, 2, 3, 4, 5].map((n) => (
            <Skeleton className="h-24 w-full" key={`team-matches-${n}`} />
          ))}
    </>
  );
};

export default TeamMatches;

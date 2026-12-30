import React from "react";
import { BiCheckCircle, BiXCircle } from "react-icons/bi";
import { Link } from "react-router";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type Props = {
  radiantName: string;
  radiantWin: boolean;
  radiantScore: number;
  direScore: number;
  direName: string;
  radiantId?: number;
  direId?: number;
};

const ProMatch = ({
  radiantName,
  radiantWin,
  radiantScore,
  direScore,
  direName,
  direId,
  radiantId,
}: Props) => {
  return (
    <div className="bg-card text-card-foreground w-full rounded p-4 shadow-2xl border">
      <div className="flex gap-4 items-center 2xl:justify-between xl:justify-between lg:justify-between md:justify-between justify-center flex-wrap">
        <Tooltip>
          <TooltipTrigger
            render={
              <div className="flex items-center gap-1 w-36 xl:justify-start lg:justify-start md:justify-start justify-center" />
            }
          >
          {radiantWin ? (
            <BiCheckCircle className="text-green-500" />
          ) : (
            <BiXCircle className="text-red-500" />
          )}
          {radiantId ? (
            <Link to={`/teams/${radiantId}`} className="min-w-0">
              <h1
                className={`${
                  radiantWin
                    ? "text-foreground font-semibold"
                    : "font-normal text-muted-foreground"
                } text-sm truncate w-auto 2xl:text-left xl:text-left lg:text-left md:text-left text-center`}
              >
                {radiantName}
              </h1>
            </Link>
          ) : (
            <h1
              className={`${
                radiantWin
                  ? "text-foreground font-semibold"
                  : "font-normal text-muted-foreground"
              } text-sm truncate w-auto 2xl:text-left xl:text-left lg:text-left md:text-left text-center`}
            >
              {radiantName}
            </h1>
          )}
          </TooltipTrigger>
          <TooltipContent>{radiantName}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <div className="text-lg text-center 2xl:w-fit xl:w-fit lg:w-fit md:w-fit w-full" />
            }
          >
            <p className="text-foreground font-semibold">
              {radiantScore} - {direScore}
            </p>
          </TooltipTrigger>
          <TooltipContent>Score</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <div
                className="flex items-center gap-1 w-36 2xl:justify-end xl:justify-end lg:justify-end md:justify-end justify-center
                2xl:flex-row xl:flex-row lg:flex-row md:flex-row flex-row-reverse"
              />
            }
          >
          {direId ? (
            <Link to={`/teams/${direId}`}>
              <h1
                className={`${
                  !radiantWin
                    ? "text-foreground font-semibold"
                    : "font-normal text-muted-foreground"
                } text-sm w-auto 2xl:text-right xl:text-right lg:text-right md:text-right text-center whitespace-nowrap`}
              >
                {direName ?? "N/A"}
              </h1>
            </Link>
          ) : (
            <h1
              className={`${
                !radiantWin
                  ? "text-foreground font-semibold"
                  : "font-normal text-muted-foreground"
              } text-sm w-auto 2xl:text-right xl:text-right lg:text-right md:text-right text-center whitespace-nowrap`}
            >
              {direName ?? "N/A"}
            </h1>
          )}

          {!radiantWin ? (
            <BiCheckCircle className="text-green-500 w-4 h-4" />
          ) : (
            <BiXCircle className="text-red-500" />
          )}
          </TooltipTrigger>
          <TooltipContent>{direName ?? "N/A"}</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
};

export default ProMatch;

import React from "react";
import { FiArrowRightCircle } from "react-icons/fi";
import { Link } from "react-router";
import { formatStartTime } from "../../../utils";

type Props = {
  leagueName: string;
  seriesType: number;
  startTime: number;
  duration: number;
  matchId: number;
};

const ProMatchDetails = ({ leagueName, seriesType, startTime, duration, matchId }: Props) => {
  return (
    <div className="w-full px-4 py-2 bg-muted">
      <ul className="2xl:flex xl:flex lg:flex md:flex block justify-between  text-center gap-2">
        <li className="text-xs">{formatStartTime(startTime, duration)}</li>
        <li className="text-xs pl-4 text-center">{leagueName}</li>
        <li className="text-xs text-foreground hover:text-muted-foreground transition-colors">
          <Link
            to={`/matches/professional/${matchId}`}
            className="flex items-center w-fit mx-auto"
          >
            Match Details
            <FiArrowRightCircle className="w-4 h-4 ml-2" />
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default ProMatchDetails;

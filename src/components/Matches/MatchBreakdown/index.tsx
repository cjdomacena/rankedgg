import { useLocation, useParams } from "react-router";
import { ApiError, useGetMatch } from "../../../api";
import MatchDetails from "../../MatchDetails";
import MatchState from "../../MatchDetails/States";
import MatchLoading from "../../Utilility/MatchLoading";

const MatchBreakdown = () => {
  const { id = "" } = useParams();
  const { pathname } = useLocation();
  const { data: match, status, error, refetch } = useGetMatch(id);
  const backTo = pathname.startsWith("/matches/professional/") ? "/matches/professional" : "/matches/public";

  if (status === "error") {
    return error instanceof ApiError && error.status === 404 ? (
      <MatchState id={id} backTo={backTo} notFound />
    ) : (
      <MatchState id={id} backTo={backTo} retry={() => { void refetch(); }} />
    );
  }

  if (status !== "success") return <MatchLoading />;
  if (!match || (typeof match === "object" && "error" in match)) return <MatchState id={id} backTo={backTo} notFound />;

  return (
    <MatchDetails
      key={id}
      match={match}
      id={id}
      backTo={backTo}
    />
  );
};

export default MatchBreakdown;

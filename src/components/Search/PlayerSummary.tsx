import { UserRound } from "lucide-react";
import { useState } from "react";
import { formatStartTime } from "../../../utils";
import type { TSearchResult } from "../../../utils/player";

const Avatar = ({ src }: { src: string | null }) => {
  const [failed, setFailed] = useState(false);

  return src && !failed ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-9 shrink-0 rounded-full ring-1 ring-border"
    />
  ) : (
    <UserRound className="size-9! shrink-0 rounded-full p-1.5 text-muted-foreground ring-1 ring-border" />
  );
};

/** Only for results fetched in the browser: the relative time differs on a server. */
const PlayerSummary = ({ player }: { player: TSearchResult }) => (
  <>
    <Avatar key={player.avatarfull} src={player.avatarfull} />
    <span className="flex min-w-0 flex-col text-left">
      <span className="truncate font-medium">{player.personaname}</span>
      <span className="truncate text-xs text-muted-foreground">
        {player.last_match_time
          ? `Last match ${formatStartTime(Date.parse(player.last_match_time) / 1000, 0)}`
          : "Last match unknown"}
      </span>
    </span>
  </>
);

export default PlayerSummary;

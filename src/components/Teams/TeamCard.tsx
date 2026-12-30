import { Link } from "react-router";
import { FiArrowRight } from "react-icons/fi";
import RelativeTime from "../Home/RelativeTime";
import TeamLogo from "./TeamLogo";
import { teamName, teamWinRate, type TeamData } from "./data";

type Props = { team: TeamData; index?: number; variant?: "card" | "row" };

const number = (value: number | null) => typeof value === "number" && Number.isFinite(value) ? value.toLocaleString("en-US") : "—";
const rating = (value: number | null) => typeof value === "number" && Number.isFinite(value) ? Math.round(value).toLocaleString("en-US") : "—";

const TeamCard = ({ team, index, variant = "card" }: Props) => {
  const name = teamName(team);
  const rate = teamWinRate(team);
  const last = team.last_match_time != null && team.last_match_time > 0 ? <RelativeTime time={team.last_match_time} /> : "—";
  if (variant === "row") return <Link to={`/teams/${team.team_id}`} className="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-1 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring lg:grid-cols-[3rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_1.5rem] lg:px-4">
    <span className={`text-sm font-bold tabular-nums ${index && index <= 3 ? "text-accent-foreground" : "text-muted-foreground"}`}>{index ? `#${index}` : "—"}</span>
    <span className="flex min-w-0 items-center gap-3"><TeamLogo name={name} src={team.logo_url} className="size-10 shrink-0 rounded-lg sm:size-11" /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{name}</span><span className="block truncate text-xs text-muted-foreground">{team.tag || "—"}</span></span></span>
    <span className="text-right lg:text-left"><span className="block text-sm font-semibold tabular-nums">{rating(team.rating)}</span><span className="block text-xs text-muted-foreground lg:hidden">Rating</span></span>
    <span className="col-start-2 row-start-2 flex flex-wrap gap-x-3 gap-y-1 text-xs lg:contents"><span className="text-muted-foreground lg:text-sm lg:font-semibold lg:text-foreground">Win rate <span className="font-semibold text-foreground">{rate === null ? "—" : `${rate.toFixed(1)}%`}</span></span><span className="text-muted-foreground lg:text-sm lg:text-foreground"><span className="lg:hidden">W / L </span><span className="font-semibold text-emerald-400">{number(team.wins)}</span> / <span className="font-semibold text-red-400">{number(team.losses)}</span></span><span className="text-muted-foreground lg:text-sm"><span className="lg:hidden">Last match </span>{last}</span></span>
    <FiArrowRight aria-hidden="true" className="col-start-3 row-start-2 size-4 justify-self-end text-muted-foreground lg:col-start-7 lg:row-start-1" />
  </Link>;

  return <section className="w-full max-w-xl rounded-xl border bg-card p-5">
    <div className="flex items-center gap-4"><TeamLogo name={name} src={team.logo_url} className="size-16 shrink-0 rounded-xl" /><div className="min-w-0"><h2 className="truncate text-xl font-bold">{name}</h2><p className="text-sm text-muted-foreground">{team.tag || "—"}</p></div></div>
    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"><div><dt className="text-xs text-muted-foreground">Rating</dt><dd className="font-semibold">{rating(team.rating)}</dd></div><div><dt className="text-xs text-muted-foreground">Wins</dt><dd className="font-semibold text-emerald-400">{number(team.wins)}</dd></div><div><dt className="text-xs text-muted-foreground">Losses</dt><dd className="font-semibold text-red-400">{number(team.losses)}</dd></div><div><dt className="text-xs text-muted-foreground">Win rate</dt><dd className="font-semibold">{rate === null ? "—" : `${rate.toFixed(1)}%`}</dd></div></dl>
    <p className="mt-4 text-xs text-muted-foreground">Last match: <span className="text-foreground">{last}</span></p>
  </section>;
};

export default TeamCard;

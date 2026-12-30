import { Link } from "react-router";
import { formatNumber, winRate } from "./data";
import Section from "./Section";
import HeroTooltip from "../Heroes/HeroTooltip";

export type TRankedRow = {
  id: number;
  to: string;
  name: string;
  image: string | null;
  games: number;
  wins: number;
};

type Props = { title: string; note: string; rows: TRankedRow[] };

const RankedList = ({ title, note, rows }: Props) => (
  <Section title={title} note={note}>
    {rows.length === 0 ? (
      <p className="text-muted-foreground">No data yet.</p>
    ) : (
      <ul className="space-y-1">
        {rows.map((row) => {
          const rate = winRate(row.wins, row.games);
          return (
            <li key={row.id}>
              <Link
                to={row.to}
                className="-mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted/50"
              >
                {row.image ? (
                  row.to.startsWith("/heroes/") ? <HeroTooltip heroId={row.id} focusable={false}><img src={row.image} alt="" loading="lazy" className="size-8 shrink-0 rounded-md" /></HeroTooltip> : <img src={row.image} alt="" loading="lazy" className="size-8 shrink-0 rounded-md" />
                ) : (
                  <span className="size-8 shrink-0 rounded-md bg-muted" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{row.name}</span>
                  <span className="mt-1 block h-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className={`block h-full ${rate >= 50 ? "bg-emerald-500" : "bg-red-500"}`}
                      style={{ width: `${rate}%` }}
                    />
                  </span>
                </span>
                <span className="w-20 shrink-0 text-right tabular-nums">
                  <span className="block font-semibold">{rate}%</span>
                  <span className="block text-xs text-muted-foreground">
                    {formatNumber(row.games)} games
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    )}
  </Section>
);

export default RankedList;

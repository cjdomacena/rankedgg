import { formatNumber, winRate, type TSplit } from "./data";
import Section from "./Section";

const COLORS = ["#38bdf8", "#a78bfa", "#f59e0b", "#34d399", "#71717a"];

type Props = { title: string; note: string; splits: TSplit[] };

/** Share of games as one stacked bar, so it renders fully on the server. */
const SplitBar = ({ title, note, splits }: Props) => {
  const total = splits.reduce((sum, split) => sum + split.games, 0);

  return (
    <Section title={title} note={note}>
      {total === 0 ? (
        <p className="text-muted-foreground">No data yet.</p>
      ) : (
        <>
          <div
            aria-hidden
            className="flex h-3 gap-0.5 overflow-hidden rounded-full"
          >
            {splits.map((split, i) => (
              <div
                key={split.id}
                style={{ flexGrow: split.games, background: COLORS[i] }}
              />
            ))}
          </div>
          <ul className="mt-3 space-y-1.5">
            {splits.map((split, i) => (
              <li key={split.id} className="flex items-center gap-2">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: COLORS[i] }}
                />
                <span className="min-w-0 flex-1 truncate capitalize">
                  {split.label}
                </span>
                <span className="font-semibold tabular-nums">
                  {Math.round((split.games / total) * 100)}%
                </span>
                <span className="w-32 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                  {formatNumber(split.games)} · {winRate(split.wins, split.games)}
                  % won
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
};

export default SplitBar;

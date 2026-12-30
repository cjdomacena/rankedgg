import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { isWin, type TRecentPlayerMatch } from "../../../utils/player";
import type { THeroInfo } from "./data";
import Section from "./Section";

const SERIES = [
  { key: "gold_per_min", label: "GPM", color: "#eab308" },
  { key: "xp_per_min", label: "XPM", color: "#38bdf8" },
] as const;

type Props = {
  matches: TRecentPlayerMatch[];
  heroes: Record<number, THeroInfo>;
};

const FarmChart = ({ matches, heroes }: Props) => {
  // charts need the DOM to size themselves, so the server renders a placeholder
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const points = matches.toReversed().map((match, i) => ({
    ...match,
    index: i + 1,
    title: `${heroes[match.hero_id]?.name ?? "Unknown hero"} · ${isWin(match) ? "Win" : "Loss"}`,
  }));

  return (
    <Section
      title="Gold and XP per minute"
      note={`Last ${matches.length} matches, oldest to newest`}
    >
      <ul className="mb-2 flex gap-4 text-xs">
        {SERIES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ background: color }}
            />
            {label}
          </li>
        ))}
      </ul>
      <div className="h-56">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={points}
              margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} strokeOpacity={0.15} />
              <XAxis dataKey="index" hide />
              <YAxis
                width={38}
                tick={{ fontSize: 11, fill: "gray" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                labelFormatter={(_, payload) => payload[0]?.payload.title}
                contentStyle={{
                  background: "var(--popover)",
                  borderColor: "var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              {SERIES.map(({ key, label, color }) => (
                <Line
                  key={key}
                  dataKey={key}
                  name={label}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 2, fill: color }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Section>
  );
};

export default FarmChart;

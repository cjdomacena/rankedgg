import { useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Section from "./Section";
import type { THeroLevelStats } from "./stats";

const SERIES = [
  { key: "health", label: "Health", color: "#22c55e" },
  { key: "mana", label: "Mana", color: "#3b82f6" },
  { key: "damage", label: "Average damage", color: "#f97316" },
] as const;

type Props = {
  data: (THeroLevelStats & { level: number })[];
  level: number;
};

const GrowthChart = ({ data, level }: Props) => {
  // charts need the DOM to size themselves, so the server renders a placeholder
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <Section title="Growth, level 1–30">
      <div className="grid gap-4 md:grid-cols-3">
        {SERIES.map(({ key, label, color }) => (
          <figure key={key} className="min-w-0">
            <figcaption className="mb-1 flex items-baseline justify-between gap-2 text-sm">
              <span className="text-muted-foreground">{label}</span>
              <span className="text-xs tabular-nums">
                <span className="text-base font-bold" style={{ color }}>
                  {data[level - 1][key]}
                </span>
                {` at ${level} · ${data[0][key]} → ${data[data.length - 1][key]}`}
              </span>
            </figcaption>
            <div className="h-36">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={data}
                    margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
                  >
                    <XAxis
                      dataKey="level"
                      type="number"
                      domain={[1, data.length]}
                      ticks={[1, 10, 20, 30]}
                      tick={{ fontSize: 11, fill: "gray" }}
                      tickLine={false}
                    />
                    <YAxis
                      width={38}
                      tick={{ fontSize: 11, fill: "gray" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      formatter={(value) => [value, label]}
                      labelFormatter={(value) => `Level ${value}`}
                      contentStyle={{
                        background: "var(--popover)",
                        borderColor: "var(--border)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Line
                      dataKey={key}
                      stroke={color}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <ReferenceLine
                      x={level}
                      stroke="var(--foreground)"
                      strokeDasharray="3 3"
                      strokeOpacity={0.5}
                    />
                    <ReferenceDot
                      x={level}
                      y={data[level - 1][key]}
                      r={4}
                      fill={color}
                      stroke="var(--foreground)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </figure>
        ))}
      </div>
    </Section>
  );
};

export default GrowthChart;

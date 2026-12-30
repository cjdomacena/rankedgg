import type { THeroLevelStats } from "./stats";

const Bar = ({
  label,
  value,
  max,
  regen,
  color,
  segment,
}: {
  label: string;
  value: number;
  max: number;
  regen: number | null;
  color: string;
  segment: number;
}) => (
  <div>
    <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2">
      <h3 className="text-sm text-muted-foreground">{label}</h3>
      <p className="tabular-nums">
        <span className="text-xl font-bold">{value}</span>
        {regen !== null && (
          <span className="ml-2 text-xs" style={{ color }}>
            +{regen.toFixed(1)}/s
          </span>
        )}
      </p>
    </div>
    <div className="h-4 overflow-hidden rounded bg-muted" aria-hidden>
      <div
        className="h-full transition-[width]"
        style={{ width: `${(value / max) * 100}%`, backgroundColor: color }}
      >
        {/* a notch every `segment` points, like the in-game bar */}
        <div
          className="h-full"
          style={{
            backgroundImage:
              "linear-gradient(to right, transparent calc(100% - 2px), var(--card) 0)",
            backgroundSize: `${(segment / value) * 100}% 100%`,
          }}
        />
      </div>
    </div>
  </div>
);

const Vitals = ({
  stats,
  maxStats,
}: {
  stats: THeroLevelStats;
  maxStats: THeroLevelStats;
}) => (
  <div className="grid gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 md:grid-cols-2">
    <Bar
      label="Health"
      value={stats.health}
      max={maxStats.health}
      regen={stats.healthRegen}
      color="#22c55e"
      segment={250}
    />
    <Bar
      label="Mana"
      value={stats.mana}
      max={maxStats.mana}
      regen={stats.manaRegen}
      color="#3b82f6"
      segment={250}
    />
  </div>
);

export default Vitals;

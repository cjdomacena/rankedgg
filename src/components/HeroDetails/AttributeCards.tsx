import { getAbilityImage } from "../../../utils";
import { Attributes, type THero } from "../../types";
import Section from "./Section";
import { ATTRIBUTE_COLORS, type THeroLevelStats } from "./stats";

type Props = {
  hero: THero;
  stats: THeroLevelStats;
  maxStats: THeroLevelStats;
};

const AttributeCards = ({ hero, stats, maxStats }: Props) => {
  // shared scale so the three bars are comparable
  const scale = Math.max(maxStats.str, maxStats.agi, maxStats.int);

  return (
    <Section title="Attributes">
      <ul className="space-y-3">
        {(["str", "agi", "int"] as const).map((key) => {
          const primary =
            hero.primary_attr === key || hero.primary_attr === "all";
          const color = ATTRIBUTE_COLORS[key];
          return (
            <li
              key={key}
              className="flex items-center gap-3 rounded-lg border p-3"
              style={
                primary
                  ? { borderColor: color, backgroundColor: `${color}14` }
                  : undefined
              }
            >
              <img
                src={getAbilityImage(Attributes[key])}
                alt=""
                className="size-9"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm">
                    {Attributes[key]}
                    {primary && (
                      <span className="ml-2 text-xs" style={{ color }}>
                        Primary
                      </span>
                    )}
                  </span>
                  <span className="whitespace-nowrap tabular-nums">
                    <span className="text-xl font-bold">{stats[key]}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      +{hero[`${key}_gain`]} / lvl
                    </span>
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-muted" aria-hidden>
                  <div
                    className="h-full rounded-full transition-[width]"
                    style={{
                      width: `${(stats[key] / scale) * 100}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

export default AttributeCards;

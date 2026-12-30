import type { IconType } from "react-icons";
import {
  TbBolt,
  TbRotate,
  TbRun,
  TbShield,
  TbSparkles,
  TbSword,
  TbTarget,
} from "react-icons/tb";
import type { THero } from "../../types";
import Section from "./Section";
import type { THeroLevelStats } from "./stats";

type Tile = {
  label: string;
  icon: IconType;
  value: string | number;
  note?: string;
};

const CombatStats = ({
  hero,
  stats,
}: {
  hero: THero;
  stats: THeroLevelStats;
}) => {
  const tiles: Tile[] = [
    {
      label: "Damage",
      icon: TbSword,
      value: `${stats.damageMin}–${stats.damageMax}`,
    },
    {
      label: "Attack speed",
      icon: TbBolt,
      value: stats.attackSpeed,
      note: `${stats.attackInterval}s per attack`,
    },
    {
      label: "Attack range",
      icon: TbTarget,
      value: hero.attack_range,
      note:
        hero.attack_type === "Ranged" && hero.projectile_speed
          ? `${hero.projectile_speed} projectile`
          : undefined,
    },
    { label: "Armor", icon: TbShield, value: stats.armor },
    { label: "Magic resist", icon: TbSparkles, value: `${hero.base_mr}%` },
    { label: "Move speed", icon: TbRun, value: hero.move_speed },
    { label: "Turn rate", icon: TbRotate, value: hero.turn_rate ?? "—" },
  ];

  return (
    <Section title="Combat">
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {tiles.map(({ label, icon: Icon, value, note }) => (
          <div
            key={label}
            className="min-w-0 rounded-lg bg-muted/50 p-3 first:col-span-2 sm:first:col-span-3"
          >
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon aria-hidden className="size-4 shrink-0" />
              {label}
            </dt>
            <dd className="mt-1 text-xl font-bold tabular-nums">
              {value}
              {note && (
                <span className="block text-xs font-normal text-muted-foreground">
                  {note}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
};

export default CombatStats;

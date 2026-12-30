import {
  calculateArmor,
  calculateAttackSpeed,
  calculateAttackSpeedInSec,
  calculateAttributeLevel,
  calculateHealth,
  calculateMana,
  calculateMinMaxDamage,
  calculateRegen,
  getPrimaryGain,
} from "../../../utils";
import type { THero } from "../../types";

export const MAX_LEVEL = 30;

export const ATTRIBUTE_COLORS: Record<string, string> = {
  str: "#ec3d06",
  agi: "#26e030",
  int: "#00d9ec",
  all: "#c77dff",
};

export const getHeroStats = (hero: THero, level: number) => {
  const str = calculateAttributeLevel(hero.base_str, level, hero.str_gain);
  const agi = calculateAttributeLevel(hero.base_agi, level, hero.agi_gain);
  const int = calculateAttributeLevel(hero.base_int, level, hero.int_gain);
  const damage = calculateMinMaxDamage(
    hero.base_agi,
    hero.base_int,
    hero.base_str,
    hero.base_attack_min,
    hero.base_attack_max,
    hero.primary_attr,
    level,
    getPrimaryGain(
      hero.primary_attr,
      hero.agi_gain,
      hero.str_gain,
      hero.int_gain
    )
  );

  return {
    str,
    agi,
    int,
    health: calculateHealth(
      hero.base_health,
      hero.base_str,
      hero.str_gain,
      level,
      hero.primary_attr
    ),
    mana: calculateMana(
      hero.base_mana,
      hero.base_int,
      hero.int_gain,
      level,
      hero.primary_attr
    ),
    healthRegen: hero.base_health_regen + calculateRegen(str),
    // Intelligence restores half as much mana as Strength does health; heroes
    // without Intelligence (Ogre Magi) get mana from something we can't derive
    manaRegen:
      hero.base_int || hero.int_gain
        ? hero.base_mana_regen + calculateRegen(int) / 2
        : null,
    damageMin: damage.min,
    damageMax: damage.max,
    damage: Math.round((damage.min + damage.max) / 2),
    armor: calculateArmor(hero.base_armor, hero.base_agi, hero.agi_gain, level),
    attackSpeed: calculateAttackSpeed(hero.base_attack_time, agi),
    attackInterval: calculateAttackSpeedInSec(
      hero.attack_rate,
      agi,
      hero.base_attack_time
    ),
  };
};

export type THeroLevelStats = ReturnType<typeof getHeroStats>;

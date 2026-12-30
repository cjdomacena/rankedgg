import type { TAghsShard } from "../../types";

type Raw = string | string[] | number | null | undefined;

export type TRawAbility = {
  dname?: string;
  desc?: string;
  img?: string;
  behavior?: Raw;
  dmg_type?: Raw;
  bkbpierce?: Raw;
  dispellable?: Raw;
  mc?: Raw;
  cd?: Raw;
  is_innate?: boolean;
  attrib?: { header?: string; value?: Raw; generated?: boolean }[];
};

export type TAbility = {
  key: string;
  name: string;
  desc?: string;
  img?: string;
  innate: boolean;
  behavior?: string;
  damageType?: string;
  pierces?: string;
  dispellable?: string;
  manaCost?: string;
  cooldown?: string;
  attributes: { label: string; value: string }[];
  scepter?: { text: string; granted: boolean };
  shard?: { text: string; granted: boolean };
};

export type TTalentTier = { level: number; choices: string[] };

const TALENT_LEVELS = [10, 15, 20, 25];

/** Joins per-level values; undefined when there is nothing worth showing. */
const format = (value: Raw, separator = " / ") => {
  const list = [value ?? []].flat().map(String).filter(Boolean);
  if (list.length === 0) return undefined;
  return (new Set(list).size === 1 ? [list[0]] : list).join(separator);
};

const nonZero = (value: Raw) =>
  [value ?? []].flat().some((v) => Number(v) !== 0)
    ? format(value)
    : undefined;

const isHidden = (ability: TRawAbility) =>
  [ability.behavior ?? []].flat().includes("Hidden");

export const toAbilities = (
  heroName: string,
  keys: string[],
  all: Record<string, TRawAbility | undefined>,
  aghs: TAghsShard | null
): TAbility[] => {
  const entries = keys.flatMap((key) => {
    const ability = all[key];
    return ability?.dname && !/generic_hidden|_empty\d*$/.test(key)
      ? [{ key, ability, name: ability.dname }]
      : [];
  });
  const visibleNames = new Set(
    entries.filter((e) => !isHidden(e.ability)).map((e) => e.name)
  );

  return entries
    .filter(({ ability, name }) => {
      if (!ability.desc && !ability.attrib?.length) return false;
      if (!isHidden(ability)) return true;
      if (visibleNames.has(name)) return false;
      // innates and Invoker's spells are flagged hidden but are real abilities
      return (
        ability.is_innate ||
        heroName === "npc_dota_hero_invoker" ||
        name === aghs?.scepter_skill_name ||
        name === aghs?.shard_skill_name
      );
    })
    .map(({ key, ability, name }) => ({
      key,
      name,
      desc: ability.desc || undefined,
      img: ability.img,
      innate: Boolean(ability.is_innate),
      behavior: format(
        [ability.behavior ?? []]
          .flat()
          .map(String)
          .filter((b) => b !== "Hidden"),
        ", "
      ),
      damageType: format(ability.dmg_type),
      pierces: format(ability.bkbpierce),
      dispellable: format(ability.dispellable),
      manaCost: nonZero(ability.mc),
      cooldown: nonZero(ability.cd),
      attributes: (ability.attrib ?? []).flatMap((attrib) => {
        const value = attrib.generated
          ? nonZero(attrib.value)
          : format(attrib.value);
        const label = attrib.header?.replace(/:\s*$/, "").toLowerCase();
        return label && value ? [{ label, value }] : [];
      }),
      scepter:
        aghs?.has_scepter && aghs.scepter_skill_name === name
          ? { text: aghs.scepter_desc, granted: aghs.scepter_new_skill }
          : undefined,
      shard:
        aghs?.has_shard && aghs.shard_skill_name === name
          ? { text: aghs.shard_desc, granted: aghs.shard_new_skill }
          : undefined,
    }));
};

// some heroes list extra entries above the four talent tiers
export const toTalentTiers = (
  talents: { name: string; level: number }[],
  all: Record<string, TRawAbility | undefined>
): TTalentTier[] =>
  TALENT_LEVELS.map((level, index) => ({
    level,
    choices: talents
      .filter((talent) => talent.level === index + 1)
      .flatMap(({ name }) => all[name]?.dname ?? [])
      .slice(0, 2),
  })).filter((tier) => tier.choices.length > 0);

export type RawItem = {
  id: number;
  img: string;
  dname?: string;
  qual?: string;
  cost?: number | null;
  attrib?: { key: string; display?: string; value: string }[];
  abilities?: { type: string; title: string; description: string }[];
  components?: string[] | null;
  lore?: string;
  notes?: string;
  mc?: number | false;
  hc?: number | false;
  cd?: number | false;
};

export const CATEGORIES = [
  { value: "consumable", label: "Consumable" },
  { value: "component", label: "Component" },
  { value: "secret_shop", label: "Secret Shop" },
  { value: "common", label: "Common" },
  { value: "rare", label: "Rare" },
  { value: "epic", label: "Epic" },
  { value: "artifact", label: "Artifact" },
  // shop items that OpenDota gives no `qual`
  { value: "other", label: "Other" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

// matched against the in-game stat line, so enemy debuffs and ability values are ignored
export const STATS = [
  { value: "str", label: "Strength", pattern: /Strength|All Attributes|(Selected|Primary) Attribute/ },
  { value: "agi", label: "Agility", pattern: /Agility|All Attributes|(Selected|Primary) Attribute/ },
  { value: "int", label: "Intelligence", pattern: /Intelligence|All Attributes|(Selected|Primary) Attribute/ },
  { value: "health", label: "Health", pattern: /\{value\} Health$/ },
  { value: "mana", label: "Mana", pattern: /\{value\} Mana$/ },
  { value: "armor", label: "Armor", pattern: /\{value\} Armor/ },
  { value: "damage", label: "Damage", pattern: /\{value\} Damage$/ },
  { value: "attack_speed", label: "Attack Speed", pattern: /Attack Speed/ },
  { value: "move_speed", label: "Movement Speed", pattern: /(Movement|Move) Speed/ },
  { value: "hp_regen", label: "Health Regen", pattern: /(Health Regen(eration)?$|Max Health Regen)/ },
  { value: "mana_regen", label: "Mana Regen", pattern: /Mana Regeneration/ },
  { value: "magic_resist", label: "Magic Resistance", pattern: /Magic Resistance/ },
  { value: "evasion", label: "Evasion", pattern: /Evasion/ },
] as const;

export type Stat = (typeof STATS)[number]["value"];

export const SORTS = [
  { value: "cost", label: "Cost: low to high" },
  { value: "cost-desc", label: "Cost: high to low" },
  { value: "name", label: "Name" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export type Item = {
  key: string;
  name: string;
  img: string;
  cost: number;
  category: Category;
  stats: Stat[];
  attributes: string[];
  abilities: { type: string; title: string; description: string }[];
  notes: string;
  lore: string;
  cooldown: number | null;
  manaCost: number | null;
  healthCost: number | null;
  components: string[];
  recipeCost: number;
  buildsInto: string[];
};

// Entries that look like shop items in the data but can't be bought
const NOT_SOLD = new Set([
  // Roshan drops and event or shared variants
  "cheese",
  "refresher_shard",
  "aghanims_shard_roshan",
  "ultimate_scepter_roshan",
  "royale_with_cheese",
  "pocket_roshan",
  "tango_single",
  // removed from the game but still in the constants
  "flying_courier",
  "stout_shield",
  "necronomicon",
  "necronomicon_2",
  "necronomicon_3",
  "diffusal_blade_2",
]);

const isShopItem = (key: string, item: RawItem, raw: Record<string, RawItem>) => {
  if (!item.dname || key.startsWith("recipe_") || NOT_SOLD.has(key)) {
    return false;
  }
  // every other free entry is a map pickup, neutral item or dummy
  if (key === "ward_observer") return true;
  if (!item.cost) return false;
  if (item.qual) return true;
  // without `qual`, only keep what takes part in a recipe with a real price
  if (raw[`recipe_${key}`]?.cost === 1) return false;
  return (
    Boolean(item.components?.length) ||
    Object.values(raw).some((other) => other.components?.includes(key))
  );
};

const toCategory = (qual?: string): Category => {
  const name = qual?.split(";")[0];
  return CATEGORIES.find((category) => category.value === name)?.value ?? "other";
};

// Dagon upgrades have no `components`: each level is the one below plus the recipe
const dagonLevel = (key: string) => Number(/^dagon_([2-5])$/.exec(key)?.[1] ?? 0);

const rawComponents = (key: string, item: RawItem) => {
  const level = dagonLevel(key);
  if (level) return [level === 2 ? "dagon" : `dagon_${level - 1}`, "recipe_dagon"];
  const components = (item.components ?? []).filter(Boolean);
  // most recipes are only implied by the `recipe_<key>` entry
  const recipe = `recipe_${key}`;
  return components.length && !components.includes(recipe)
    ? [...components, recipe]
    : components;
};

const positive = (value: number | false | undefined) =>
  typeof value === "number" && value > 0 ? value : null;

const formatAttribute = ({ display = "", value }: { display?: string; value: string }) =>
  display.replace("{value}", value);

export const toShopItems = (raw: Record<string, RawItem>): Item[] => {
  const shop = Object.entries(raw).filter(([key, item]) => isShopItem(key, item, raw));
  const keys = new Set(shop.map(([key]) => key));

  const items = shop.map(([key, item]): Item => {
    const parts = rawComponents(key, item);
    const shown = (item.attrib ?? []).filter((attribute) => attribute.display);
    const level = dagonLevel(key);
    return {
      key,
      name: level ? `${item.dname} ${level}` : item.dname!,
      img: item.img,
      cost: item.cost ?? 0,
      category: toCategory(item.qual),
      stats: STATS.filter((stat) =>
        shown.some(
          ({ display, value }) =>
            !value.startsWith("-") && stat.pattern.test(display!)
        )
      ).map((stat) => stat.value),
      attributes: shown.map(formatAttribute),
      abilities: (item.abilities ?? []).map(({ type, title, description }) => ({
        type,
        title,
        description,
      })),
      notes: item.notes ?? "",
      lore: item.lore ?? "",
      cooldown: positive(item.cd),
      manaCost: positive(item.mc),
      healthCost: positive(item.hc),
      components: parts.filter((part) => keys.has(part)),
      recipeCost: parts
        .filter((part) => part.startsWith("recipe_"))
        .reduce((sum, part) => sum + (raw[part]?.cost ?? 0), 0),
      buildsInto: [],
    };
  });

  const byKey = new Map(items.map((item) => [item.key, item]));
  for (const item of [...items].sort(compareCost)) {
    for (const component of new Set(item.components)) {
      byKey.get(component)!.buildsInto.push(item.key);
    }
  }
  return items;
};

const compareName = (a: Item, b: Item) => a.name.localeCompare(b.name, "en");
const compareCost = (a: Item, b: Item) => a.cost - b.cost || compareName(a, b);

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

export const filterItems = (
  items: Item[],
  {
    query = "",
    category = null,
    stat = null,
    sort = "cost",
  }: {
    query?: string;
    category?: Category | null;
    stat?: Stat | null;
    sort?: Sort;
  }
) => {
  const search = normalize(query);
  return items
    .filter(
      (item) =>
        normalize(item.name).includes(search) &&
        (!category || item.category === category) &&
        (!stat || item.stats.includes(stat))
    )
    .sort(
      sort === "name"
        ? compareName
        : sort === "cost-desc"
          ? (a, b) => compareCost(b, a)
          : compareCost
    );
};

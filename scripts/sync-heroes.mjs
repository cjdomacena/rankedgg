import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const VALVE = "https://www.dota2.com/datafeed/";
const OPENDOTA = "https://api.opendota.com/api/constants/";
const ROOT = new URL("../", import.meta.url);
const HERO_FILE = "data/heroes.json";
const INDEX_FILE = "data/hero-index.json";
const CHANGELOG = "CHANGELOG.md";
const ATTRIBUTES = ["str", "agi", "int", "all"];
const ROLES = ["Carry", "Support", "Nuker", "Disabler", "Jungler", "Durable", "Escape", "Pusher", "Initiator"];
const BEHAVIORS = [[2n, "Passive"], [4n, "No target"], [8n, "Unit target"], [16n, "Point target"], [32n, "AOE"], [128n, "Channelled"], [512n, "Toggle"], [1024n, "Directional"], [2048n, "Immediate"], [4096n, "Autocast"]];

const round = (value) => Math.round(value * 100) / 100;
const sort = (a, b) => a.id - b.id;
const image = (name) => `/apps/dota2/images/dota_react/heroes/${name}.png`;
const abilityImage = (name) => `/apps/dota2/images/dota_react/abilities/${name}.png`;
const patchNumber = (value) => typeof value === "string" && /^\d+\.\d+[a-z]?$/i.test(value);

async function get(base, path, fetcher) {
  const response = await fetcher(new URL(path, base), { headers: { "User-Agent": "RankedGG-HeroSync/1.0" }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const result = await response.json();
  if (result.success === false) throw new Error(`${path}: upstream reported failure`);
  return result;
}

const readJson = async (file) => {
  try { return JSON.parse(await readFile(file, "utf8")); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
};

async function atomicWrite(file, value) {
  await mkdir(dirname(file), { recursive: true });
  const temp = `${file}.tmp`;
  await writeFile(temp, value);
  await rename(temp, file);
}

export function latestPatch(patches) {
  if (!Array.isArray(patches) || !patches.length) throw new Error("Valve returned no patches");
  const patch = patches.reduce((latest, candidate) => {
    if (!patchNumber(candidate.patch_number) || !Number.isFinite(candidate.patch_timestamp)) throw new Error("Valve returned an invalid patch");
    return !latest || candidate.patch_timestamp >= latest.patch_timestamp ? candidate : latest;
  }, null);
  return { patch: patch.patch_number, patchTimestamp: patch.patch_timestamp };
}

const text = (value) => typeof value === "string" ? value.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim() : "";
const values = (list) => Array.isArray(list) ? list.map(Number).filter((value) => Number.isFinite(value)) : [];
const format = (list) => {
  const unique = [...new Set(values(list))];
  return unique.length && unique.some(Boolean) ? unique.join(" / ") : undefined;
};

function talentName(talent, bonuses) {
  const name = text(talent.name_loc);
  return name.replace(/\{s:(?:bonus_)?([^}]+)\}/g, (placeholder, key) => {
    const found = bonuses.get(talent.name)?.get(key) ?? bonuses.get(talent.name)?.get(`bonus_${key}`);
    return found === undefined ? placeholder : String(found);
  });
}

function ability(ability, bonuses, supplemental = {}) {
  const bits = BigInt(ability.behavior ?? 0);
  const behavior = BEHAVIORS.filter(([bit]) => (bits & bit) === bit).map(([, name]) => name);
  const attributes = (ability.special_values ?? []).flatMap((entry) => {
    const label = text(entry.heading_loc).replace(/:\s*$/, "").toLowerCase();
    const value = format(entry.values_float);
    if (!label || !value) return [];
    return [{ label, value: `${value}${entry.is_percentage ? "%" : ""}` }];
  });
  return {
    key: ability.name,
    name: text(ability.name_loc),
    desc: text(ability.desc_loc) || undefined,
    img: supplemental.img ?? abilityImage(ability.name),
    innate: Boolean(ability.ability_is_innate),
    behavior: behavior.join(", ") || undefined,
    damageType: ({ 1: "Physical", 2: "Magical", 4: "Pure", 8: "HP removal" })[ability.damage],
    pierces: ability.immunity === 3 ? "Yes" : ability.immunity === 4 ? "No" : undefined,
    dispellable: ability.dispellable === 2 ? "Yes" : ability.dispellable === 3 ? "No" : undefined,
    manaCost: format(ability.mana_costs),
    cooldown: format(ability.cooldowns),
    attributes,
    scepter: ability.scepter_loc ? { text: text(ability.scepter_loc), granted: Boolean(ability.ability_is_granted_by_scepter) } : undefined,
    shard: ability.shard_loc ? { text: text(ability.shard_loc), granted: Boolean(ability.ability_is_granted_by_shard) } : undefined,
  };
}

function bonusesFor(abilities) {
  const bonuses = new Map();
  for (const ability of abilities) {
    for (const value of ability.special_values ?? []) {
      for (const bonus of value.bonuses ?? []) {
        if (!bonuses.has(bonus.name)) bonuses.set(bonus.name, new Map());
        bonuses.get(bonus.name).set(value.name, bonus.value);
      }
    }
  }
  return bonuses;
}

export function normalizeHero(raw, supplemental = {}, allAbilities = {}) {
  if (!raw || !Number.isInteger(raw.id) || raw.id <= 0 || !raw.name || !raw.name_loc || !Array.isArray(raw.abilities) || !Array.isArray(raw.talents)) throw new Error(`Invalid Valve hero ${raw?.id ?? "unknown"}`);
  const attr = ATTRIBUTES[raw.primary_attr];
  if (!attr || !["str_base", "agi_base", "int_base", "damage_min", "damage_max", "armor", "max_health", "max_mana", "health_regen", "mana_regen", "attack_rate", "movement_speed", "role_levels"].every((key) => raw[key] !== undefined && raw[key] !== null)) throw new Error(`Incomplete Valve hero ${raw.id}`);
  const slug = raw.name.replace(/^npc_dota_hero_/, "");
  const roles = ROLES.filter((_, index) => raw.role_levels[index] > 0);
  const orderedRoles = supplemental.roles?.filter((role) => roles.includes(role)) ?? [];
  const roleList = [...new Set([...orderedRoles, ...roles])];
  const damageBonus = attr === "all" ? 0 : raw[`${attr}_base`];
  const hero = {
    id: raw.id, name: raw.name, localized_name: raw.name_loc, primary_attr: attr,
    attack_type: raw.attack_capability === 2 ? "Ranged" : "Melee", roles: roleList,
    img: supplemental.img ?? image(slug), icon: supplemental.icon ?? image(`icons/${slug}`),
    base_health: Math.round(raw.max_health - raw.str_base * 20),
    base_health_regen: round(raw.health_regen - raw.str_base * 0.1),
    base_mana: raw.int_base ? Math.round(raw.max_mana - raw.int_base * 12) : raw.max_mana,
    base_mana_regen: round(raw.mana_regen - raw.int_base * 0.05),
    base_armor: Math.round(raw.armor - raw.agi_base / 6),
    base_mr: raw.magic_resistance,
    base_attack_min: raw.damage_min - damageBonus, base_attack_max: raw.damage_max - damageBonus,
    base_str: raw.str_base, base_agi: raw.agi_base, base_int: raw.int_base,
    str_gain: raw.str_gain, agi_gain: raw.agi_gain, int_gain: raw.int_gain,
    attack_range: raw.attack_range, projectile_speed: raw.attack_capability === 2 ? raw.projectile_speed : 0,
    attack_rate: raw.attack_rate, base_attack_time: supplemental.base_attack_time ?? 100,
    move_speed: raw.movement_speed, turn_rate: raw.turn_rate ?? null,
    cm_enabled: supplemental.cm_enabled ?? true, legs: supplemental.legs ?? 2,
  };
  const abilities = [...raw.abilities, ...(raw.facet_abilities ?? [])].filter((entry, index, entries) => entry.name_loc && entries.findIndex((other) => other.name === entry.name) === index);
  const bonuses = bonusesFor(abilities);
  const talentTiers = [10, 15, 20, 25].map((level, index) => ({
    level,
    choices: raw.talents.slice(index * 2, index * 2 + 2).flatMap((talent) => {
      let name = talentName(talent, bonuses);
      if (name.includes("{s:")) name = allAbilities[talent.name]?.dname ?? name.replace(/\{s:[^}]+\}/g, "?");
      return name ? [name] : [];
    }),
  })).filter((tier) => tier.choices.length);
  const details = {
    abilities: abilities.filter((entry) => entry.desc_loc || entry.special_values?.length).map((entry) => ability(entry, bonuses, allAbilities[entry.name])),
    talentTiers,
  };
  return { hero, details };
}

export async function syncHeroes({ root = ROOT, fetcher = fetch, now = () => new Date(), force = false, logger = console } = {}) {
  const path = (file) => root instanceof URL ? fileURLToPath(new URL(file, root)) : resolve(root, file);
  const file = path(HERO_FILE);
  const indexFile = path(INDEX_FILE);
  const changelog = path(CHANGELOG);
  const old = await readJson(file);
  const patches = (await get(VALVE, "patchnoteslist?language=english", fetcher)).patches;
  const latest = latestPatch(patches);
  if (old?.patch === latest.patch && !force) {
    logger.log(`Patch ${latest.patch} is already stored; no hero download needed.`);
    return { changed: false, patch: latest.patch };
  }
  const list = (await get(VALVE, "herolist?language=english", fetcher)).result?.data?.heroes;
  if (!Array.isArray(list) || !list.length || new Set(list.map((hero) => hero.id)).size !== list.length) throw new Error("Valve returned an empty or invalid hero list");
  const [supplemental, allAbilities] = await Promise.all([
    get(OPENDOTA, "heroes", fetcher),
    get(OPENDOTA, "abilities", fetcher),
  ]);
  const heroes = [];
  for (let index = 0; index < list.length; index += 4) {
    const chunk = await Promise.all(list.slice(index, index + 4).map(async ({ id }) => {
      const result = (await get(VALVE, `herodata?language=english&hero_id=${id}`, fetcher)).result?.data?.heroes;
      if (!Array.isArray(result) || result.length !== 1 || result[0].id !== id) throw new Error(`Valve returned invalid hero ${id}`);
      return normalizeHero(result[0], supplemental[id], allAbilities);
    }));
    heroes.push(...chunk);
  }
  if (heroes.length !== list.length || new Set(heroes.map(({ hero }) => hero.id)).size !== list.length) throw new Error("Hero snapshot is incomplete");
  if (!heroes.every(({ hero, details }) => hero.localized_name && hero.roles.length && details.abilities.length && details.talentTiers.length)) throw new Error("Hero snapshot contains incomplete entries");
  const updatedAt = now().toISOString();
  const snapshot = { ...latest, updatedAt, heroes: Object.fromEntries(heroes.sort((a, b) => sort(a.hero, b.hero)).map(({ hero, details }) => [hero.id, { hero, details }])) };
  const index = { patch: snapshot.patch, updatedAt, heroes: Object.fromEntries(Object.entries(snapshot.heroes).map(([id, { hero }]) => [id, hero])) };
  if (old?.patch === latest.patch && !force) return { changed: false, patch: latest.patch };
  const notes = await get(VALVE, `patchnotes?language=english&version=${encodeURIComponent(latest.patch)}`, fetcher);
  const changes = Array.isArray(notes.heroes) ? notes.heroes.map((hero) => hero.hero_id ?? hero.hero_name ?? hero.name ?? hero.name_loc ?? hero.hero ?? "").filter(Boolean) : [];
  const names = changes.flatMap((name) => {
    if (typeof name === "number") return snapshot.heroes[name] ? [snapshot.heroes[name].hero.localized_name] : [];
    const hero = Object.values(snapshot.heroes).find(({ hero }) => hero.name === name || hero.name === `npc_dota_hero_${name}`);
    return hero ? [hero.hero.localized_name] : [];
  });
  const content = await readFile(changelog, "utf8").catch((error) => { if (error.code === "ENOENT") return "# Changelog\n\n"; throw error; });
  const entry = `## Dota 2 patch ${latest.patch}\n\n- Hero data synced: ${updatedAt.slice(0, 10)} UTC.\n- [Official patch notes](https://www.dota2.com/patches/${latest.patch})\n${names.length ? `- Heroes listed in the patch notes: ${names.join(", ")}.\n` : ""}`;
  const updated = content.includes(`## Dota 2 patch ${latest.patch}\n`) ? content : `${content.trimEnd()}\n\n${entry}\n`;
  await atomicWrite(file, `${JSON.stringify(snapshot, null, 2)}\n`);
  await atomicWrite(indexFile, `${JSON.stringify(index, null, 2)}\n`);
  await atomicWrite(changelog, updated);
  logger.log(`Stored ${heroes.length} heroes for patch ${latest.patch}.`);
  return { changed: true, patch: latest.patch, heroes: heroes.length };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  syncHeroes({ force: process.env.FORCE === "1" }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

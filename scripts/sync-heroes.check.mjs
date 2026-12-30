import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { latestPatch, normalizeHero, syncHeroes } from "./sync-heroes.mjs";

const rawHero = (id = 1) => ({
  id, name: `npc_dota_hero_hero${id}`, name_loc: `Hero ${id}`, primary_attr: 1, attack_capability: 2,
  role_levels: [3, 0, 1, 0, 0, 0, 0, 0, 0], str_base: 20, agi_base: 25, int_base: 12,
  str_gain: 2, agi_gain: 3, int_gain: 1, damage_min: 54, damage_max: 58, armor: 6.166667,
  max_health: 600, max_mana: 219, health_regen: 3.5, mana_regen: 0.6, magic_resistance: 25,
  attack_rate: 1.4, attack_range: 600, projectile_speed: 1200, movement_speed: 315, turn_rate: 0.6,
  abilities: [{ name: "test", name_loc: "Test", desc_loc: "A <br> B", behavior: "2", damage: 1, immunity: 4, mana_costs: [0], cooldowns: [10, 8], special_values: [{ name: "value", heading_loc: "VALUE:", values_float: [10], bonuses: [{ name: "bonus", value: 10 }] }], scepter_loc: "Upgrade", ability_has_scepter: true }],
  talents: [{ name: "bonus", name_loc: "+{s:bonus_value} Talent" }, { name: "two", name_loc: "Two" }],
});

const setup = async (t) => {
  const root = await mkdtemp(join(tmpdir(), "rankedgg-heroes-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "data"));
  await writeFile(join(root, "CHANGELOG.md"), "# Changelog\n");
  return root;
};

const fakeFetch = (overrides = {}) => {
  const calls = [];
  const fetcher = async (url) => {
    calls.push(url.toString());
    const path = url.pathname.split("/").at(-1);
    if (overrides[path]) return overrides[path](url);
    let data;
    if (path === "patchnoteslist") data = { patches: [{ patch_number: "7.1", patch_timestamp: 100 }, { patch_number: "7.2a", patch_timestamp: 200 }] };
    if (path === "herolist") data = { result: { data: { heroes: [{ id: 1 }, { id: 2 }] } } };
    if (path === "herodata") data = { result: { data: { heroes: [rawHero(Number(url.searchParams.get("hero_id")))] } } };
    if (path === "heroes") data = { 1: { base_attack_time: 110, roles: ["Nuker", "Carry"], img: "/hero.png", icon: "/icon.png" } };
    if (path === "abilities") data = { two: { dname: "Two" } };
    if (path === "patchnotes") data = { heroes: [{ hero_id: 1 }, { hero_id: 1961 }] };
    if (!data) throw new Error(`Unexpected request ${url}`);
    return { ok: true, json: async () => data };
  };
  return { fetcher, calls };
};

const options = (root, fetcher, extra = {}) => ({ root, fetcher, now: () => new Date("2026-12-30T12:00:00Z"), logger: { log() {} }, ...extra });
const read = async (root, file) => JSON.parse(await readFile(join(root, file), "utf8"));

test("latest patch uses timestamp and keeps lettered patches", () => {
  assert.deepEqual(latestPatch([{ patch_number: "7.2b", patch_timestamp: 100 }, { patch_number: "7.1", patch_timestamp: 50 }]), { patch: "7.2b", patchTimestamp: 100 });
  assert.deepEqual(latestPatch([{ patch_number: "7.2a", patch_timestamp: 100 }, { patch_number: "7.2b", patch_timestamp: 100 }]), { patch: "7.2b", patchTimestamp: 100 });
  assert.throws(() => latestPatch([]), /no patches/);
});

test("normalizes Valve stats and abilities with supplemental fields", () => {
  const { hero, details } = normalizeHero(rawHero(), { base_attack_time: 110, roles: ["Nuker", "Carry"] });
  assert.equal(hero.primary_attr, "agi");
  assert.equal(hero.attack_type, "Ranged");
  assert.deepEqual(hero.roles, ["Nuker", "Carry"]);
  assert.equal(hero.base_attack_min, 29);
  assert.equal(hero.base_health, 200);
  assert.equal(hero.base_mana, 75);
  assert.equal(hero.base_attack_time, 110);
  assert.equal(hero.base_armor, 2);
  assert.equal(details.abilities[0].desc, "A \n B");
  assert.equal(details.abilities[0].cooldown, "10 / 8");
  assert.equal(details.abilities[0].manaCost, undefined);
  assert.deepEqual(details.abilities[0].scepter, { text: "Upgrade", granted: false });
  assert.deepEqual(details.talentTiers, [{ level: 10, choices: ["+10 Talent", "Two"] }]);
});

test("syncs new patches, writes a browser index and updates the changelog without non-hero IDs", async (t) => {
  const root = await setup(t);
  const { fetcher } = fakeFetch();
  assert.deepEqual(await syncHeroes(options(root, fetcher)), { changed: true, patch: "7.2a", heroes: 2 });
  const snapshot = await read(root, "data/heroes.json");
  const index = await read(root, "data/hero-index.json");
  assert.equal(snapshot.patch, "7.2a");
  assert.equal(snapshot.heroes[1].hero.base_attack_time, 110);
  assert.equal(snapshot.heroes[1].details.abilities[0].name, "Test");
  assert.equal(index.heroes[1].id, 1);
  assert.equal(index.heroes[1].details, undefined);
  const changelog = await readFile(join(root, "CHANGELOG.md"), "utf8");
  assert.match(changelog, /Dota 2 patch 7\.2a/);
  assert.match(changelog, /Hero 1/);
  assert.doesNotMatch(changelog, /1961/);
});

test("an unchanged patch only checks the patch list, but force refreshes", async (t) => {
  const root = await setup(t);
  const first = fakeFetch();
  await syncHeroes(options(root, first.fetcher));
  const second = fakeFetch();
  assert.deepEqual(await syncHeroes(options(root, second.fetcher)), { changed: false, patch: "7.2a" });
  assert.equal(second.calls.length, 1);
  assert.match(second.calls[0], /patchnoteslist/);
  const third = fakeFetch();
  assert.equal((await syncHeroes(options(root, third.fetcher, { force: true }))).changed, true);
  assert.ok(third.calls.some((url) => url.includes("herodata")));
  const changelog = await readFile(join(root, "CHANGELOG.md"), "utf8");
  assert.equal(changelog.match(/Dota 2 patch 7\.2a/g).length, 1);
});

test("failed downloads preserve existing snapshots and changelog", async (t) => {
  const root = await setup(t);
  const first = fakeFetch();
  await syncHeroes(options(root, first.fetcher));
  const old = await readFile(join(root, "data/heroes.json"), "utf8");
  const oldIndex = await readFile(join(root, "data/hero-index.json"), "utf8");
  const oldLog = await readFile(join(root, "CHANGELOG.md"), "utf8");
  const failing = fakeFetch({ herodata: () => ({ ok: false, status: 503 }) });
  await assert.rejects(syncHeroes(options(root, failing.fetcher, { force: true })), /HTTP 503/);
  assert.equal(await readFile(join(root, "data/heroes.json"), "utf8"), old);
  assert.equal(await readFile(join(root, "data/hero-index.json"), "utf8"), oldIndex);
  assert.equal(await readFile(join(root, "CHANGELOG.md"), "utf8"), oldLog);
});

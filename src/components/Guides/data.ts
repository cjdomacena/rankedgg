export type GuideItem = { key: string; name: string; img?: string; count: number; percent?: number };
export type GuideAbility = { id: number; key?: string; name: string; img?: string; count: number; percent?: number };
export type GuideTalent = { level: number; choices: GuideAbility[] };
export type GuideBuild = { lane: string; matches: number; items: Record<string, GuideItem[]>; skills: GuideAbility[]; talents: GuideTalent[] };
export type GuideMatch = { match_id: number | string; lane_role?: number | null; ability_upgrades_arr?: number[] | null; purchase_log?: { key: string; time: number }[] | null };
export type GuideItemConstant = { id: number; dname?: string; img?: string; cost?: number | null; attrib?: { key: string; display?: string; value?: string | number }[]; abilities?: { type: string; title: string; description: string }[]; components?: string[] | null; mc?: number | false; hc?: number | false; cd?: number | false; lore?: string; notes?: string };
export type GuideAbilityConstant = { dname?: string; img?: string };
export type GuideHeroAbilities = { abilities?: string[]; talents?: { name: string; level: number }[] };

export const GUIDE_LANES = [{ id: "all", label: "All lanes" }, { id: "1", label: "Safe lane" }, { id: "2", label: "Mid lane" }, { id: "3", label: "Off lane" }, { id: "4", label: "Jungle" }] as const;
export const GUIDE_PHASES = [
  { id: "start", label: "Starting items", note: "Before the game", min: 0 },
  { id: "early", label: "Early game", note: "0–10 minutes", min: 450 },
  { id: "mid", label: "Mid game", note: "10–25 minutes", min: 1500 },
  { id: "late", label: "Late game", note: "25+ minutes", min: 3000 },
] as const;

export const getSteamGuideUrl = (hero?: string) => {
  const url = new URL("https://steamcommunity.com/app/570/guides/");
  if (hero) url.searchParams.set("searchText", hero);
  url.searchParams.set("requiredtags[]", "english");
  return url.toString();
};

const byCount = <T extends { count: number }>(a: T, b: T) => b.count - a.count;
const percent = (count: number, total: number) => total ? Math.round(count / total * 100) : undefined;

export const buildHeroGuide = (matches: GuideMatch[], lane: string, items: Record<string, GuideItemConstant>, abilityIds: Record<string, string>, abilities: Record<string, GuideAbilityConstant>, heroAbilities?: GuideHeroAbilities): GuideBuild => {
  const selected = matches.filter((match) => lane === "all" || String(match.lane_role) === lane);
  const byAbilityName = new Map(Object.entries(abilityIds).map(([id, key]) => [key, Number(id)]));
  const phaseItems = Object.fromEntries(GUIDE_PHASES.map(({ id }) => [id, new Map<string, number>()]));
  const skills = new Map<number, Map<number, number>>();
  const talentCounts = new Map<number, number>();
  for (const match of selected) {
    const seen = new Set<string>();
    for (const purchase of match.purchase_log ?? []) {
      const item = items[purchase.key];
      if (!item?.dname || seen.has(purchase.key) || !Number.isFinite(purchase.time)) continue;
      seen.add(purchase.key);
      const phase = purchase.time <= 0 ? GUIDE_PHASES[0] : purchase.time < 600 ? GUIDE_PHASES[1] : purchase.time < 1500 ? GUIDE_PHASES[2] : GUIDE_PHASES[3];
      if (phase.id !== "start" && (item.cost ?? 0) < phase.min) continue;
      const counts = phaseItems[phase.id];
      counts.set(purchase.key, (counts.get(purchase.key) ?? 0) + 1);
    }
    (match.ability_upgrades_arr ?? []).forEach((id, index) => {
      const name = abilityIds[id];
      if (!name || name.startsWith("special_bonus")) {
        if (name?.startsWith("special_bonus")) talentCounts.set(id, (talentCounts.get(id) ?? 0) + 1);
        return;
      }
      if (name === "attribute_bonus" || name.startsWith("generic_")) return;
      if (heroAbilities?.abilities?.length && !heroAbilities.abilities.includes(name)) return;
      if (!skills.has(index)) skills.set(index, new Map());
      const counts = skills.get(index)!;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    });
  }
  const ability = (id: number, count: number): GuideAbility => {
    const key = abilityIds[id];
    const meta = abilities[key];
    return { id, key, name: meta?.dname || key?.replaceAll("_", " ") || `Ability ${id}`, img: meta?.img, count, percent: percent(count, selected.length) };
  };
  const orderedSkills = [...skills.entries()].sort(([a], [b]) => a - b).slice(0, 18).flatMap(([, counts]) => {
    const ordered = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    return ordered[0] ? [ability(ordered[0][0], ordered[0][1])] : [];
  });
  const talents = [10, 15, 20, 25].flatMap((level, index) => {
    const choices = (heroAbilities?.talents ?? []).filter((talent) => talent.level === index + 1).flatMap((talent) => {
      const id = byAbilityName.get(talent.name);
      return id === undefined ? [] : [ability(id, talentCounts.get(id) ?? 0)];
    }).sort(byCount);
    return choices.length ? [{ level, choices }] : [];
  });
  const itemBuilds = Object.fromEntries(GUIDE_PHASES.map(({ id }) => [id, [...phaseItems[id]].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6).map(([key, count]) => ({ key, name: items[key].dname!, img: items[key].img, count, percent: percent(count, selected.length) }))]));
  return { lane, matches: selected.length, items: itemBuilds, skills: orderedSkills, talents };
};

export const fallbackHeroGuide = (popularity: Record<string, Record<string, number>>, items: Record<string, GuideItemConstant>): GuideBuild => {
  const phases = ["start_game_items", "early_game_items", "mid_game_items", "late_game_items"];
  const itemBuilds = Object.fromEntries(GUIDE_PHASES.map(({ id }, index) => [id, Object.entries(popularity[phases[index]] ?? {}).flatMap(([id, count]) => {
    const entry = Object.entries(items).find(([, item]) => item.id === Number(id));
    return entry?.[1].dname ? [{ key: entry[0], name: entry[1].dname, img: entry[1].img, count }] : [];
  }).sort(byCount).slice(0, 6)]));
  return { lane: "all", matches: 0, items: itemBuilds, skills: [], talents: [] };
};

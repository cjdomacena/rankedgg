import { Attributes, type THero } from "../src/types";
import type { Item } from "./items";
import { getHeroStats } from "../src/components/HeroDetails/stats";
import { getRankMedal, getAverages, parseSearch, type TRecentPlayerMatch } from "./player";

export type CompareKind = "heroes" | "items" | "players";
export type CompareOption = { id: string; name: string; image?: string | null; attribute?: THero["primary_attr"]; roles?: string[]; category?: Item["category"] };
export type ComparePlayer = { id: string; name: string; image?: string | null; rank?: string; win?: number; lose?: number; recent: ReturnType<typeof getAverages> };
export type CompareRow = { label: string; a: string | number | null; b: string | number | null; suffix?: string; better?: "higher" | "lower" };

export const compareState = (params: URLSearchParams) => {
  const kind = params.get("kind");
  const current: CompareKind = kind === "items" || kind === "players" ? kind : "heroes";
  const defaults = current === "heroes" ? ["1", "2"] : current === "items" ? ["blink", "black_king_bar"] : ["", ""];
  const a = params.has("a") ? params.get("a") ?? "" : defaults[0];
  const b = params.has("b") ? params.get("b") ?? "" : a === defaults[1] ? defaults[0] : defaults[1];
  const level = Number(params.get("level") ?? 1);
  return { kind: current, a, b, level: Number.isFinite(level) ? Math.min(30, Math.max(1, Math.round(level))) : 1 };
};

export const accountId = (value: string) => {
  const target = parseSearch(value);
  if (target?.type === "steam") return target.accountId;
  if (target?.type === "id") return target.accountId;
  return null;
};

export const playerData = (profile: { accountId: number; persona: string; proName?: string | null; avatar?: string | null; rankTier?: number | null }, wl: { win: number; lose: number }, recent: TRecentPlayerMatch[]): ComparePlayer => ({
  id: String(profile.accountId), name: profile.proName || profile.persona, image: profile.avatar, rank: getRankMedal(profile.rankTier)?.label ?? "Uncalibrated", win: wl.win, lose: wl.lose, recent: getAverages(recent),
});

const row = (label: string, a?: number | string | null, b?: number | string | null, better?: "higher" | "lower", suffix?: string): CompareRow => ({ label, a: a ?? null, b: b ?? null, better, suffix });
const percent = (wins: number, games: number) => games ? wins / games * 100 : null;

export const heroRows = (a?: THero, b?: THero, level = 1, aWin: number | null = null, bWin: number | null = null): CompareRow[] => {
  const sa = a ? getHeroStats(a, level) : undefined;
  const sb = b ? getHeroStats(b, level) : undefined;
  return [
    row("Primary attribute", a ? Attributes[a.primary_attr] : null, b ? Attributes[b.primary_attr] : null),
    row("Attack type", a?.attack_type, b?.attack_type),
    row("Strength", sa?.str, sb?.str, "higher"), row("Agility", sa?.agi, sb?.agi, "higher"), row("Intelligence", sa?.int, sb?.int, "higher"),
    row("Health", sa?.health, sb?.health, "higher"), row("Mana", sa?.mana, sb?.mana, "higher"), row("Damage", sa ? `${sa.damageMin}–${sa.damageMax}` : null, sb ? `${sb.damageMin}–${sb.damageMax}` : null),
    row("Armor", sa ? Number(sa.armor) : null, sb ? Number(sb.armor) : null, "higher"), row("Attack range", a?.attack_range, b?.attack_range), row("Move speed", a?.move_speed, b?.move_speed, "higher"),
    row("Attack speed", sa?.attackSpeed, sb?.attackSpeed, "higher"), row("Attack interval", sa?.attackInterval, sb?.attackInterval, "lower", "s"), row("Public win rate", aWin, bWin, "higher", "%"),
  ];
};

export const itemRows = (a?: Item, b?: Item): CompareRow[] => [
  row("Cost", a?.cost, b?.cost, "lower", " gold"), row("Category", a?.category?.replace("_", " "), b?.category?.replace("_", " ")), row("Cooldown", a?.cooldown, b?.cooldown, "lower", "s"), row("Mana cost", a?.manaCost, b?.manaCost, "lower"), row("Health cost", a?.healthCost, b?.healthCost, "lower"), row("Recipe cost", a?.recipeCost, b?.recipeCost, "lower", " gold"), row("Components", a?.components?.map((part) => part.replaceAll("_", " ")).join(", ") || null, b?.components?.map((part) => part.replaceAll("_", " ")).join(", ") || null),
];

export const playerRows = (a?: ComparePlayer, b?: ComparePlayer): CompareRow[] => [
  row("Rank", a?.rank, b?.rank), row("Wins", a?.win, b?.win), row("Losses", a?.lose, b?.lose), row("Win rate", a?.win !== undefined && a?.lose !== undefined ? percent(a.win, a.win + a.lose) : null, b?.win !== undefined && b?.lose !== undefined ? percent(b.win, b.win + b.lose) : null, "higher", "%"),
  row("Recent matches", a?.recent.matches, b?.recent.matches), row("KDA (recent)", a?.recent.matches ? a.recent.kda : null, b?.recent.matches ? b.recent.kda : null, "higher"), row("GPM (recent)", a?.recent.matches ? a.recent.gpm : null, b?.recent.matches ? b.recent.gpm : null, "higher"), row("XPM (recent)", a?.recent.matches ? a.recent.xpm : null, b?.recent.matches ? b.recent.xpm : null, "higher"), row("Last hits (recent)", a?.recent.matches ? a.recent.lastHits : null, b?.recent.matches ? b.recent.lastHits : null, "higher"), row("Hero damage (recent)", a?.recent.matches ? a.recent.heroDamage : null, b?.recent.matches ? b.recent.heroDamage : null, "higher"),
];

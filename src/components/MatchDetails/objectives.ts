import { getPlayerName, isNumber, isRadiant, type MatchData, type MatchObjective, type MatchPlayer, type MatchTeamfight } from "./data";

export type Side = "Radiant" | "Dire";
export type Objective = { time: number; kind: "first_blood" | "tower" | "barracks" | "roshan" | "aegis" | "ancient" | "miniboss"; title: string; side?: Side; player?: string; victim?: string; denied?: boolean };

const sideFromSlot = (slot?: number): Side | undefined => isNumber(slot) ? slot < 128 ? "Radiant" : "Dire" : undefined;
const sideFromTeam = (team?: number): Side | undefined => team === 2 ? "Radiant" : team === 3 ? "Dire" : undefined;
const opposite = (side: Side): Side => side === "Radiant" ? "Dire" : "Radiant";

const findPlayer = (players: MatchPlayer[], slot?: number) => {
  if (!isNumber(slot)) return undefined;
  if (slot >= 128) return players.find((p) => p.player_slot === slot) ?? players[slot - 123];
  return players.find((p) => p.player_slot === slot) ?? players[slot];
};

const building = (key: string) => {
  const target: Side | undefined = key.includes("goodguys") ? "Radiant" : key.includes("badguys") ? "Dire" : undefined;
  const lane = key.includes("_top") ? "top" : key.includes("_mid") ? "mid" : key.includes("_bot") ? "bottom" : "";
  if (key.includes("tower")) return { kind: "tower" as const, target, lane, title: `T${key.match(/tower([1-4])/)?.[1] ?? "?"} ${lane ? `${lane} ` : ""}tower` };
  if (key.includes("rax")) return { kind: "barracks" as const, target, lane, title: `${key.includes("range") ? "Ranged" : "Melee"} barracks${lane ? ` (${lane})` : ""}` };
  if (key.includes("fort")) return { kind: "ancient" as const, target, lane, title: "Ancient" };
  return null;
};

export const getObjectives = (match: MatchData): Objective[] => {
  const players = match.players ?? [];
  const entries: Objective[] = (match.objectives ?? []).flatMap((obj: MatchObjective): Objective[] => {
    const time = obj.time;
    if (!isNumber(time)) return [];
    const actor = findPlayer(players, obj.player_slot ?? (isNumber(obj.slot) ? obj.slot >= 5 ? obj.slot + 123 : obj.slot : undefined));
    const actorSide = actor ? isRadiant(actor) ? "Radiant" : "Dire" : sideFromSlot(obj.player_slot) ?? sideFromTeam(obj.team);
    if (obj.type === "CHAT_MESSAGE_FIRSTBLOOD") {
      const victimSlot = obj.victim_player_slot ?? (obj.key && /^\d+$/.test(obj.key) ? Number(obj.key) : undefined);
      const victim = findPlayer(players, victimSlot);
      return [{ time, kind: "first_blood" as const, title: "First blood", side: actorSide, player: actor ? getPlayerName(actor) : undefined, victim: victim ? getPlayerName(victim) : undefined }];
    }
    if (obj.type === "building_kill" && obj.key) {
      const b = building(obj.key);
      if (!b || !b.target) return [];
      return [{ time, kind: b.kind, title: `${b.target} ${b.title} destroyed`, side: actorSide ?? opposite(b.target), denied: actorSide === b.target, player: actor ? getPlayerName(actor) : undefined }];
    }
    if (obj.type === "CHAT_MESSAGE_ROSHAN_KILL") return [{ time, kind: "roshan" as const, title: "Roshan killed", side: actorSide }];
    if (obj.type === "CHAT_MESSAGE_AEGIS") return [{ time, kind: "aegis" as const, title: "Aegis claimed", side: actorSide, player: actor ? getPlayerName(actor) : undefined }];
    if (obj.type === "CHAT_MESSAGE_MINIBOSS_KILL") return [{ time, kind: "miniboss" as const, title: "Tormentor killed", side: actorSide }];
    return [];
  });
  if (isNumber(match.first_blood_time) && !entries.some((x) => x.kind === "first_blood")) entries.push({ time: match.first_blood_time, kind: "first_blood", title: "First blood" });
  return entries.sort((a, b) => a.time - b.time);
};

export const objectiveCounts = (entries: Objective[]) => ({
  radiant: { towers: entries.filter((e) => e.kind === "tower" && !e.denied && e.side === "Radiant").length, roshan: entries.filter((e) => e.kind === "roshan" && e.side === "Radiant").length },
  dire: { towers: entries.filter((e) => e.kind === "tower" && !e.denied && e.side === "Dire").length, roshan: entries.filter((e) => e.kind === "roshan" && e.side === "Dire").length },
});

export type Impact = { player: MatchPlayer; fights: number; damage: number; healing: number; kills: number; deaths: number; gold: number; xp: number };

export const getFightImpact = (players: MatchPlayer[], fights: MatchTeamfight[] = []) => {
  const data = players.map((player, index): Impact => {
    const rows = fights.map((fight) => fight.players?.[index]).filter(Boolean);
    return { player, fights: rows.length, damage: rows.reduce((n, r) => n + (r?.damage ?? 0), 0), healing: rows.reduce((n, r) => n + (r?.healing ?? 0), 0), kills: rows.reduce((n, r) => n + Object.values(r?.killed ?? {}).reduce((a, b) => a + b, 0), 0), deaths: rows.reduce((n, r) => n + (r?.deaths ?? 0), 0), gold: rows.reduce((n, r) => n + (r?.gold_delta ?? 0), 0), xp: rows.reduce((n, r) => n + (r?.xp_delta ?? 0), 0) };
  });
  return data.sort((a, b) => b.damage - a.damage);
};

export const getWardPoints = (players: MatchPlayer[]) => players.flatMap((player) => (["obs_log", "sen_log"] as const).flatMap((field) => (player[field] ?? []).flatMap((ward) => isNumber(ward.x) && isNumber(ward.y) ? [{ x: ward.x, y: ward.y, side: isRadiant(player) ? "Radiant" as const : "Dire" as const, kind: field === "obs_log" ? "Observer" : "Sentry", name: getPlayerName(player), time: ward.time }] : [])));

export const getVision = (players: MatchPlayer[]) => players.map((player) => ({ player, observers: player.obs_placed, sentries: player.sen_placed, observerKills: player.observer_kills, sentryKills: player.sentry_kills }));

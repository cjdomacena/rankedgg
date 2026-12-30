import { getAbilityImage, getCdnUrl } from "../../../utils";
import { Attributes, type THero } from "../../types";
import HeroTooltip from "../Heroes/HeroTooltip";
import { ATTRIBUTE_COLORS, type THeroLevelStats } from "./stats";
import TalentTree from "./TalentTree";
import type { TTalentTier } from "./data";

const ROLES = ["Carry", "Support", "Nuker", "Disabler", "Jungler", "Durable", "Escape", "Pusher", "Initiator"];

const Stat = ({ label, value }: { label: string; value: string | number }) => <div className="flex items-baseline justify-between gap-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm font-semibold tabular-nums">{value}</dd></div>;

const HeroOverviewStrip = ({ hero, stats, talents, level }: { hero: THero; stats: THeroLevelStats; talents?: TTalentTier[]; level: number }) => (
  <section aria-label="Hero overview" className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.4fr)]">
    <div className="min-w-0 space-y-2 sm:col-start-1 sm:row-start-1">
      <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Vitals</h2>
      <div className="flex items-center gap-3"><HeroTooltip heroId={hero.id} hero={hero}><img src={getCdnUrl(hero.icon)} alt="" className="size-12 rounded-lg bg-muted" /></HeroTooltip><dl className="min-w-0 flex-1 space-y-2"><div><div className="flex justify-between gap-2 text-xs"><dt className="text-muted-foreground">Health</dt><dd className="font-semibold tabular-nums">{stats.health} <span className="text-emerald-400">+{stats.healthRegen.toFixed(1)}</span></dd></div><div className="mt-1 h-1.5 rounded-full bg-emerald-500/25"><div className="h-full rounded-full bg-emerald-500" /></div></div><div><div className="flex justify-between gap-2 text-xs"><dt className="text-muted-foreground">Mana</dt><dd className="font-semibold tabular-nums">{stats.mana} {stats.manaRegen !== null && <span className="text-sky-400">+{stats.manaRegen.toFixed(1)}</span>}</dd></div><div className="mt-1 h-1.5 rounded-full bg-sky-500/25"><div className="h-full rounded-full bg-sky-500" /></div></div></dl></div>
    </div>
    {talents?.length ? <TalentTree tiers={talents} level={level} embedded /> : null}
    <div className="min-w-0 sm:col-start-2 sm:row-start-1"><h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Attributes</h2><dl className="mt-2 space-y-1.5">{(["str", "agi", "int"] as const).map((key) => <div key={key} className="flex items-center gap-2"><img src={getAbilityImage(Attributes[key])} alt="" className="size-5" /><dt className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{Attributes[key]}{(hero.primary_attr === key || hero.primary_attr === "all") && <span className="ml-1 text-[10px]">· Primary</span>}</dt><dd className="text-sm font-semibold tabular-nums" style={{ color: ATTRIBUTE_COLORS[key] }}>{stats[key]} <span className="text-xs text-muted-foreground">+{hero[`${key}_gain`]}</span></dd></div>)}</dl></div>
    <div className="min-w-0 sm:col-start-1 sm:row-start-2 xl:col-start-3 xl:row-start-1"><h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Roles</h2><ul className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2">{ROLES.map((role) => <li key={role} className="min-w-0"><span className={`block truncate text-xs ${hero.roles.includes(role) ? "font-medium text-foreground" : "text-muted-foreground/60"}`}>{role}</span><div className="mt-1 h-1 rounded-full bg-muted"><div className={`h-full rounded-full ${hero.roles.includes(role) ? "w-full bg-primary/70" : "w-0"}`} /></div></li>)}</ul></div>
    <div className="min-w-0 sm:col-start-2 sm:row-start-2 xl:col-start-4 xl:row-start-1"><h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Stats</h2><div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2"><dl className="space-y-1"><Stat label="Damage" value={`${stats.damageMin}–${stats.damageMax}`} /><Stat label="Attack" value={`${stats.attackInterval}s`} /><Stat label="Attack speed" value={stats.attackSpeed} /><Stat label="Range" value={hero.attack_range} />{hero.attack_type === "Ranged" && hero.projectile_speed > 0 && <Stat label="Projectile" value={hero.projectile_speed} />}</dl><dl className="space-y-1"><Stat label="Armor" value={stats.armor} /><Stat label="Magic resist" value={`${hero.base_mr}%`} /><Stat label="Move speed" value={hero.move_speed} /><Stat label="Turn rate" value={hero.turn_rate ?? "—"} /></dl></div></div>
  </section>
);

export default HeroOverviewStrip;

import { lazy, Suspense, useState } from "react";
import { X } from "lucide-react";
import { cn } from "cn";
import { getCdnUrl } from "../../../utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import type { TAbility } from "../HeroDetails/data";
import type { GuideAbility } from "./data";

const AbilityVideo = lazy(() => import("../HeroDetails/AbilityVideo"));

const SkillTooltip = ({ skill, ability, heroName, onSelect, className, selected, label, side = "top" }: {
  skill: GuideAbility; ability?: TAbility; heroName: string; onSelect?: () => void; className?: string; selected?: boolean; label?: string; side?: "top" | "bottom";
}) => {
  const [open, setOpen] = useState(false);
  const name = ability?.name || skill.name;
  const image = ability?.img || skill.img;
  const key = ability?.key || skill.key;
  const facts = [
    ["Cooldown", ability?.cooldown],
    ["Mana cost", ability?.manaCost],
    ["Damage", ability?.damageType],
    ["Pierces spell immunity", ability?.pierces],
    ["Dispellable", ability?.dispellable],
    ["Targeting", ability?.behavior],
  ].filter(([, value]) => value);
  return <Tooltip open={open} onOpenChange={(next, event) => {
    if (event.reason === "trigger-press" && !next) return;
    setOpen(next);
  }} disableHoverablePopup={false}>
    <TooltipTrigger render={<button type="button" aria-label={label ?? name} aria-pressed={selected} className={cn("grid size-9 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} onClick={() => { setOpen(true); onSelect?.(); }} />}>
      {image ? <img src={getCdnUrl(image)} alt="" className="size-full object-cover" /> : <span aria-hidden="true">?</span>}
    </TooltipTrigger>
    <TooltipContent side={side} sideOffset={8} className="block max-h-[70dvh] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
      <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-bold">{name}</p>{ability?.innate && <p className="text-xs text-muted-foreground">Innate ability</p>}{skill.percent !== undefined && <p className="text-xs text-muted-foreground">{skill.percent}% of sampled matches at this upgrade</p>}</div><button type="button" aria-label="Close skill tooltip" onClick={() => setOpen(false)} className="rounded p-0.5 text-muted-foreground hover:text-foreground"><X className="size-4" /></button></div>
      {open && key && <div className="mt-2 overflow-hidden rounded-lg"><Suspense fallback={<div className="aspect-video rounded-lg bg-muted" />}><AbilityVideo key={key} heroName={heroName} abilityKey={key} title={name} /></Suspense></div>}
      {ability?.desc && <p className="mt-2 whitespace-pre-line text-xs leading-relaxed">{ability.desc}</p>}
      {facts.length > 0 && <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">{facts.map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-medium">{value}</dd></div>)}</dl>}
      {ability?.attributes?.length ? <dl className="mt-2 space-y-1 border-t border-border pt-2 text-xs">{ability.attributes.slice(0, 4).map(({ label, value }) => <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground first-letter:uppercase">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl> : null}
      {ability?.scepter && <p className="mt-2 text-xs text-muted-foreground"><strong className="text-foreground">Scepter:</strong> {ability.scepter.text}</p>}
      {ability?.shard && <p className="mt-2 text-xs text-muted-foreground"><strong className="text-foreground">Shard:</strong> {ability.shard.text}</p>}
    </TooltipContent>
  </Tooltip>;
};

export default SkillTooltip;

import { useState, type ReactElement, type ReactNode } from "react";
import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import heroIndex from "../../../data/hero-index.json";
import { Attributes } from "../../types";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { cn } from "@/lib/utils";

export type HeroTooltipData = {
  id?: number;
  name?: string;
  localized_name?: string;
  icon?: string;
  img?: string;
  primary_attr?: string;
  attack_type?: string;
  roles?: string[];
};

export type HeroTooltipDetail = { label: string; value: string };

const heroes: Record<string, HeroTooltipData> = heroIndex.heroes;
const colors: Record<string, string> = { str: "#ec3d06", agi: "#26e030", int: "#00d9ec", all: "#c77dff" };

const displayName = (name?: string) => name?.replace(/^npc_dota_hero_/, "").replaceAll("_", " ") ?? "";

export const getHeroTooltipData = (id?: number | string | null, info?: HeroTooltipData) => {
  const stored = id !== null && id !== undefined ? heroes[String(id)] : undefined;
  if (!stored && !info) return undefined;
  const hero = { ...stored, ...info };
  const name = hero.localized_name || displayName(hero.name);
  return { ...hero, name, id: hero.id ?? (id !== null && id !== undefined ? Number(id) : undefined) };
};

const HeroTooltip = ({ heroId, hero, label, children, trigger, focusable = true, link = false, details = [], className }: {
  heroId?: number | string | null;
  hero?: HeroTooltipData;
  label?: string;
  children: ReactNode;
  trigger?: ReactElement;
  focusable?: boolean;
  link?: boolean;
  details?: HeroTooltipDetail[];
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  const data = getHeroTooltipData(heroId, hero);
  const name = data?.name || label || "Unknown hero";
  const image = data?.img || data?.icon;
  const attribute = data?.primary_attr && Object.hasOwn(Attributes, data.primary_attr) ? Attributes[data.primary_attr as keyof typeof Attributes] : undefined;
  const color = data?.primary_attr ? colors[data.primary_attr] : undefined;

  return <Tooltip open={open} onOpenChange={(next, event) => {
    if (event.reason === "trigger-press" && !next) return;
    setOpen(next);
  }} disableHoverablePopup={false}>
    <TooltipTrigger onClick={(event) => {
      if (link && trigger && "pointerType" in event.nativeEvent && event.nativeEvent.pointerType === "touch" && !open) {
        event.preventDefault();
      }
      setOpen(true);
    }} render={trigger ?? <span tabIndex={focusable ? 0 : undefined} aria-label={name} className={cn("inline-flex shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} />}>{children}</TooltipTrigger>
    <TooltipContent side="top" sideOffset={8} className="block w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
      <div className="flex items-center gap-3">
        {image && <img src={getCdnUrl(image)} alt="" className="h-10 w-16 shrink-0 rounded-md bg-muted object-cover" />}
        <div className="min-w-0"><p className="font-semibold">{name}</p>{(attribute || data?.attack_type) && <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">{attribute && <><i className="size-1.5 rounded-full" style={{ backgroundColor: color }} />{attribute}</>}{attribute && data?.attack_type && <span>·</span>}{data?.attack_type}</p>}</div>
      </div>
      {data?.roles?.length ? <div className="mt-2 flex flex-wrap gap-1">{data.roles.map((role) => <span key={role} className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">{role}</span>)}</div> : null}
      {details.length > 0 && <dl className="mt-2 space-y-1 border-t border-border pt-2 text-xs">{details.map(({ label, value }) => <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl>}
      {link && data?.id && <Link to={`/heroes/${data.id}`} onClick={() => setOpen(false)} className="mt-2 inline-block text-xs font-medium text-accent-foreground hover:underline">View hero</Link>}
    </TooltipContent>
  </Tooltip>;
};

export default HeroTooltip;

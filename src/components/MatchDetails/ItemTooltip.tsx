import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { X } from "lucide-react";
import { cn } from "cn";
import { getCdnUrl } from "../../../utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { getItemTooltip, getItemName, type MatchItems } from "./data";

const ItemTooltip = ({ itemKey, items, children, className, to }: { itemKey: string; items: MatchItems; children?: ReactNode; className?: string; to?: string }) => {
  const [open, setOpen] = useState(false);
  const detail = getItemTooltip(itemKey, items);
  const item = items[itemKey];
  const name = getItemName(itemKey, item);
  if (!item || !detail) return null;
  const costs = [
    { label: "Cooldown", value: item.cd, suffix: "s" },
    { label: "Mana", value: item.mc, suffix: "" },
    { label: "Health", value: item.hc, suffix: "" },
  ].filter(({ value }) => typeof value === "number" && value > 0);

  return (
    <Tooltip open={open} onOpenChange={(next, event) => {
      if (event.reason === "trigger-press" && !next) return;
      setOpen(next);
    }} disableHoverablePopup={false}>
      <TooltipTrigger render={<button type="button" aria-label={name} className={cn("grid h-8 w-10 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:w-12", className)} onClick={() => setOpen(true)} />}>
        {children ?? (item.img ? <img src={getCdnUrl(item.img)} alt="" loading="lazy" className="h-full w-full object-contain" /> : <span className="truncate px-1 text-[10px]">{name}</span>)}
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={8} className="block w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-bold">{name}</p>
            {typeof item.cost === "number" && item.cost > 0 && <p className="text-xs font-semibold text-amber-400">{item.cost.toLocaleString("en-US")} gold</p>}
          </div>
          <button type="button" aria-label="Close item tooltip" onClick={() => setOpen(false)} className="rounded p-0.5 text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        {detail.attributes.length > 0 && <ul className="mt-2 space-y-1 text-xs font-medium">{detail.attributes.map((attribute, i) => <li key={i}>{attribute}</li>)}</ul>}
        {costs.length > 0 && <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">{costs.map(({ label, value, suffix }) => <span key={label}>{label}: <strong className="text-foreground">{value}{suffix}</strong></span>)}</div>}
        {item.abilities?.filter((ability) => ability.description).map((ability, i) => <div key={i} className="mt-2 border-t border-border pt-2"><p className="text-xs font-semibold">{ability.title} <span className="font-normal capitalize text-muted-foreground">({ability.type})</span></p><p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">{ability.description}</p></div>)}
        {detail.parts.length > 0 && <div className="mt-2 border-t border-border pt-2"><p className="text-xs font-semibold">Builds from</p><ul className="mt-1 space-y-1">{detail.parts.map((part, index) => <li key={`${part.key}-${index}`} className="flex items-center gap-2 text-xs"><span className="grid size-5 shrink-0 place-items-center overflow-hidden rounded bg-muted">{part.img && <img src={getCdnUrl(part.img)} alt="" className="size-full object-contain" />}</span><span className="flex-1">{part.recipe ? "Recipe" : part.name}</span>{part.cost > 0 && <span className="text-amber-400">{part.cost.toLocaleString("en-US")}</span>}</li>)}</ul></div>}
        {to && <Link to={to} onClick={() => setOpen(false)} className="mt-3 inline-block text-xs font-semibold text-accent-foreground hover:underline">View item →</Link>}
      </TooltipContent>
    </Tooltip>
  );
};

export default ItemTooltip;

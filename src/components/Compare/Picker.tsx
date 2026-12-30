import { useRef, useState } from "react";
import { ChevronDown, Search, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useDebounced, usePlayerSearch } from "../Search/usePlayerSearch";
import { getCdnUrl } from "../../../utils";
import { accountId, type CompareKind, type CompareOption } from "../../../utils/compare";
import { CATEGORIES } from "../../../utils/items";
import { ATTRIBUTE_GROUPS } from "../AllHeroes/attributes";

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export const filterCompareOptions = (options: CompareOption[], query: string, filter = "") => {
  const search = normalize(query);
  return options.filter((option) => (!search || normalize(option.name).includes(search) || option.id.toLowerCase() === query.trim().toLowerCase()) && (!filter || option.roles?.includes(filter) || option.category === filter));
};

const Selector = ({ kind, side, value, options, onChange }: { kind: "heroes" | "items"; side: string; value: string; options: CompareOption[]; onChange: (value: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selected = options.find((option) => option.id === value);
  const label = kind === "heroes" ? "hero" : "item";
  const roles = [...new Set(options.flatMap((option) => option.roles ?? []))].sort();
  const matches = filterCompareOptions(options, query, filter);
  const groups: { id: string; title: string; color?: string; options: CompareOption[] }[] = kind === "heroes" ? ATTRIBUTE_GROUPS.map((group) => ({ id: group.attribute, title: group.title, color: group.color, options: matches.filter((option) => option.attribute === group.attribute) })) : CATEGORIES.map((group) => ({ id: group.value, title: group.label, color: undefined, options: matches.filter((option) => option.category === group.value) }));
  const ungrouped = matches.filter((option) => !(kind === "heroes" ? ATTRIBUTE_GROUPS.some((group) => group.attribute === option.attribute) : CATEGORIES.some((group) => group.value === option.category)));
  if (ungrouped.length) groups.push({ id: "other", title: kind === "heroes" ? "Other heroes" : "Other items", color: undefined, options: ungrouped });
  const pick = (id: string) => { onChange(id); setOpen(false); setQuery(""); setFilter(""); };
  return <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) { setQuery(""); setFilter(""); } }}>
    <button ref={triggerRef} type="button" id={`compare-${side}`} aria-haspopup="dialog" aria-expanded={open} aria-label={`${side === "a" ? "First" : "Second"} ${label}: ${selected?.name || "Choose"}`} onClick={() => setOpen(true)} className="group flex min-h-14 w-full items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-2 text-left transition-colors hover:border-primary/60 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {selected?.image ? <img src={getCdnUrl(selected.image)} alt="" className={`h-9 w-14 shrink-0 rounded bg-muted ${kind === "items" ? "object-contain" : "object-cover"}`} /> : <span className="flex size-9 shrink-0 items-center justify-center rounded border border-dashed border-border text-muted-foreground"><Search className="size-4" /></span>}
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{selected?.name || (value ? "Unavailable selection" : `Choose a ${label}`)}</span><span className="block text-xs text-muted-foreground">{selected ? `Change ${label}` : value || `Browse ${kind}`}</span></span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-accent-foreground" />
    </button>
    {value && <Button type="button" variant="ghost" size="sm" className="self-start text-muted-foreground" onClick={() => onChange("")}><X /> Clear {label}</Button>}
    <DialogContent className="flex h-[85dvh] flex-col gap-3 sm:max-w-3xl" initialFocus={searchRef} finalFocus={triggerRef}>
      <DialogTitle>Pick {side === "a" ? "first" : "second"} {label}</DialogTitle>
      <DialogDescription className="sr-only">Search or filter, then choose a {label}.</DialogDescription>
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (query.trim() && matches[0]) pick(matches[0].id); }}>
        <Input ref={searchRef} type="search" aria-label={`Search ${label}`} placeholder={`Search ${label}…`} value={query} onChange={(event) => setQuery(event.target.value)} />
        {kind === "heroes" ? <NativeSelect aria-label="Filter by role" value={filter} onChange={(event) => setFilter(event.target.value)}><NativeSelectOption value="">All roles</NativeSelectOption>{roles.map((role) => <NativeSelectOption key={role} value={role}>{role}</NativeSelectOption>)}</NativeSelect> : <NativeSelect aria-label="Filter by category" value={filter} onChange={(event) => setFilter(event.target.value)}><NativeSelectOption value="">All categories</NativeSelectOption>{CATEGORIES.map((category) => <NativeSelectOption key={category.value} value={category.value}>{category.label}</NativeSelectOption>)}</NativeSelect>}
      </form>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-1">
        {groups.filter((group) => group.options.length).map((group) => <section key={group.id} aria-label={group.title}><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground" style={group.color ? { color: group.color } : undefined}>{group.title}</h3><ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">{group.options.map((option) => <li key={option.id} className="min-w-0"><button type="button" aria-pressed={option.id === value} onClick={() => pick(option.id)} className="w-full rounded-md border border-transparent p-1 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent-foreground aria-pressed:bg-primary/10">
          {option.image && <img src={getCdnUrl(option.image)} alt="" loading="lazy" className={`aspect-video w-full rounded bg-muted ${kind === "items" ? "object-contain p-1" : "object-cover"}`} />}
          <span className="mt-1 block truncate text-xs" title={option.name}>{option.name}</span>
        </button></li>)}</ul></section>)}
        {!matches.length && <p className="py-8 text-center text-muted-foreground">No {kind} match.</p>}
      </div>
    </DialogContent>
  </Dialog>;
};

const PlayerSelector = ({ side, value, name, onChange }: { side: string; value: string; name?: string; onChange: (value: string) => void }) => {
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query);
  const id = query.trim() ? accountId(debounced) : null;
  const search = query.trim() && !id ? debounced : "";
  const { data, isFetching, error } = usePlayerSearch(search);
  return <>
    {value && <div className="flex min-h-12 items-center gap-2 rounded-lg border border-border bg-background/60 px-3"><UserRound className="size-5 shrink-0 text-accent-foreground" /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{name || value}</span><Button variant="ghost" size="sm" onClick={() => onChange("")}><X /> Clear</Button></div>}
    <Input id={`compare-${side}`} type="search" aria-label={`${side === "a" ? "First" : "Second"} player`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or account ID…" />
    {id && <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => { onChange(id); setQuery(""); }}>Use player ID {id}</Button>}
    {isFetching && <p className="text-xs text-muted-foreground" role="status">Searching players…</p>}
    {error && <p className="text-xs text-muted-foreground" role="status">Player search unavailable. Try an account ID.</p>}
    {!isFetching && search.length >= 2 && !error && data?.length === 0 && <p className="text-xs text-muted-foreground" role="status">No players found.</p>}
    {data?.slice(0, 5).map((player) => <Button key={player.account_id} variant="ghost" size="sm" className="w-full justify-start" onClick={() => { onChange(String(player.account_id)); setQuery(""); }}>{player.avatarfull && <img src={player.avatarfull} alt="" className="size-5 rounded" />}{player.personaname}</Button>)}
  </>;
};

const Picker = ({ kind, side, value, options, name, onChange }: { kind: CompareKind; side: "a" | "b"; value: string; options: CompareOption[]; name?: string; onChange: (value: string) => void }) => <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-4">
  <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor={`compare-${side}`}>{side === "a" ? "First" : "Second"} {kind === "heroes" ? "hero" : kind === "items" ? "item" : "player"}</label>
  {kind === "players" ? <PlayerSelector side={side} value={value} name={name} onChange={onChange} /> : <Selector kind={kind} side={side} value={value} options={options} onChange={onChange} />}
</div>;

export default Picker;

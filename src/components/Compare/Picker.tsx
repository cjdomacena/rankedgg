import { useState } from "react";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { useDebounced, usePlayerSearch } from "../Search/usePlayerSearch";
import { accountId, type CompareKind, type CompareOption } from "../../../utils/compare";

const Picker = ({ kind, side, value, options, name, onChange }: { kind: CompareKind; side: string; value: string; options: CompareOption[]; name?: string; onChange: (value: string) => void }) => {
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query);
  const id = query.trim() ? accountId(debounced) : null;
  const search = kind === "players" && query.trim() && !id ? debounced : "";
  const { data, isFetching, error } = usePlayerSearch(search);
  const list = options.filter((option) => option.name.toLowerCase().includes(query.toLowerCase()) || option.id === value);
  return <div className="min-w-0 space-y-2"><label className="text-xs font-semibold text-muted-foreground" htmlFor={`compare-${side}`}>{side === "a" ? "First" : "Second"} {kind === "heroes" ? "hero" : kind === "items" ? "item" : "player"}</label>
    <Input id={`compare-${side}`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={kind === "players" ? "Search name or account ID…" : "Filter choices…"} />
    {kind === "players" ? <div className="space-y-1">
      {value && <p className="text-xs text-muted-foreground">Selected: {name || value} <Button variant="ghost" size="sm" onClick={() => onChange("")}>Clear</Button></p>}
      {id && <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => { onChange(id); setQuery(""); }}>Use player ID {id}</Button>}
      {isFetching && <p className="text-xs text-muted-foreground">Searching players…</p>}
      {error && <p className="text-xs text-muted-foreground">Player search unavailable. Try an account ID.</p>}
      {!isFetching && search.length >= 2 && !error && data?.length === 0 && <p className="text-xs text-muted-foreground">No players found.</p>}
      {data?.slice(0, 5).map((player) => <Button key={player.account_id} variant="ghost" size="sm" className="w-full justify-start" onClick={() => { onChange(String(player.account_id)); setQuery(""); }}>{player.avatarfull && <img src={player.avatarfull} alt="" className="size-5 rounded" />}{player.personaname}</Button>)}
    </div> : <NativeSelect aria-label={`${side === "a" ? "First" : "Second"} ${kind === "heroes" ? "hero" : "item"}`} value={value} onChange={(event) => onChange(event.target.value)} className="w-full"><NativeSelectOption value="">Choose…</NativeSelectOption>{list.map((option) => <NativeSelectOption key={option.id} value={option.id}>{option.name}</NativeSelectOption>)}</NativeSelect>}
  </div>;
};

export default Picker;

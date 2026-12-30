import { useQuery } from "@tanstack/react-query";
import { BASE_URL, fetchJson } from "../../api/fetch";
import { getPlayerItems, hasPlayerItems, isNumber, type MatchItems, type MatchPlayer } from "./data";
import { Hero, PlayerName } from "./Overview";
import ItemTooltip from "./ItemTooltip";

const SLOT_LABELS = ["Inventory", "Backpack", "Neutral"];

function Item({ id, items }: { id?: number | null; items: MatchItems }) {
  if (!isNumber(id) || id <= 0) return <span className="grid h-8 w-10 shrink-0 place-items-center rounded-md border border-dashed border-border/70 text-xs text-muted-foreground sm:h-9 sm:w-12" aria-label="Empty slot">–</span>;
  const entry = Object.entries(items).find(([, item]) => item.id === id);
  if (entry) return <ItemTooltip itemKey={entry[0]} items={items} />;
  const name = `Item ${id}`;
  return <span title={name} aria-label={name} className="grid h-8 w-10 shrink-0 place-items-center overflow-hidden rounded-md border border-border bg-muted sm:h-9 sm:w-12"><span className="truncate px-1 text-[10px]">{name}</span></span>;
}

function PlayerItems({ player, items, heroes }: { player: MatchPlayer; items: MatchItems; heroes?: Record<string, { localized_name?: string; name: string }> }) {
  const { inventory, backpack, neutral } = getPlayerItems(player);
  return <li className="min-w-0 rounded-lg border border-border/70 bg-background/40 p-3">
    <div className="mb-3 flex min-w-0 items-center gap-2 text-sm"><Hero player={player} heroes={heroes} /><div className="min-w-0"><PlayerName player={player} /></div></div>
    {hasPlayerItems(player) ? <div className="flex flex-wrap gap-x-4 gap-y-2">
      {[inventory, backpack, [neutral]].map((slots, index) => <div key={SLOT_LABELS[index]}><p className="mb-1 text-[10px] text-muted-foreground">{SLOT_LABELS[index]}</p><div className="flex flex-wrap gap-1">{slots.map((id, slot) => <Item key={slot} id={id} items={items} />)}</div></div>)}
    </div> : <p className="text-xs text-muted-foreground">No inventory data available.</p>}
  </li>;
}

export default function Items({ radiant, dire, heroes }: { radiant: MatchPlayer[]; dire: MatchPlayer[]; heroes?: Record<string, { localized_name?: string; name: string }> }) {
  const { data, isError } = useQuery({ queryKey: ["match-item-constants"], queryFn: () => fetchJson<MatchItems>(`${BASE_URL}/constants/items`), staleTime: 60 * 60 * 1000 });
  const items = data ?? {};
  const players = [...radiant, ...dire];
  return <section aria-labelledby="match-items">
    <div className="mb-3"><h3 id="match-items" className="text-lg font-semibold">Player items</h3><p className="text-xs text-muted-foreground">Final inventory, backpack and neutral item.</p></div>
    {isError && <p className="mb-3 text-xs text-muted-foreground">Item names and images are unavailable; known item IDs are shown instead.</p>}
    {!players.some(hasPlayerItems) ? <p className="rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">No player inventory data is available for this match.</p> : <div className="grid min-w-0 gap-4 xl:grid-cols-2">{[{ title: "Radiant", players: radiant }, { title: "Dire", players: dire }].map(({ title, players: team }) => <section key={title} className="min-w-0 rounded-xl border border-border bg-card p-3 sm:p-4"><h4 className="mb-3 text-base font-semibold">{title}</h4>{team.length ? <ul className="space-y-2">{team.map((player, index) => <PlayerItems key={player.player_slot ?? player.account_id ?? index} player={player} items={items} heroes={heroes} />)}</ul> : <p className="text-sm text-muted-foreground">No {title.toLowerCase()} player data available.</p>}</section>)}</div>}
  </section>;
}

import { Link } from "react-router";
import { getImageUrl } from "../../../utils";
import { formatNumber, getHighlight, getPlayerName, hasPlayerStats, type MatchPlayer } from "./data";
import MatchStats from "./MatchStats";

const stats = [
  { title: "Most kills", field: "kills" },
  { title: "Most deaths", field: "deaths" },
  { title: "Most assists", field: "assists" },
  { title: "Hero damage", field: "hero_damage" },
  { title: "Net worth", field: "net_worth" },
  { title: "Gold per minute", field: "gold_per_min" },
  { title: "XP per minute", field: "xp_per_min" },
  { title: "Tower damage", field: "tower_damage" },
] as const;

export function Hero({ player, heroes }: { player: MatchPlayer; heroes?: Record<string, { localized_name?: string; name: string }> }) {
  const hero = player.hero_id ? heroes?.[player.hero_id] : undefined;
  const name = hero?.localized_name || hero?.name?.replace("npc_dota_hero_", "").replaceAll("_", " ") || "Unknown hero";
  const src = getImageUrl(player.hero_id ?? null);
  const image = src ? <img src={src} alt="" loading="lazy" className="size-8 shrink-0 rounded-md object-cover sm:size-9" /> : <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-muted text-xs text-muted-foreground sm:size-9">?</span>;
  return player.hero_id ? <Link to={`/heroes/${player.hero_id}`} title={name} aria-label={name} className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-ring">{image}</Link> : image;
}

export function PlayerName({ player }: { player: MatchPlayer }) {
  const name = getPlayerName(player);
  return player.account_id ? <Link to={`/players/${player.account_id}`} className="block truncate font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring" title={name}>{name}</Link> : <span className="block truncate font-medium" title={name}>{name}</span>;
}

function PlayerCard({ player, heroes }: { player: MatchPlayer; heroes?: Record<string, { localized_name?: string; name: string }> }) {
  return (
    <li className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border border-border/70 bg-background/40 px-2 py-2 sm:px-3">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Hero player={player} heroes={heroes} />
        <div className="min-w-0 text-sm"><PlayerName player={player} /><span className="block truncate text-xs text-muted-foreground">{player.hero_id ? heroes?.[player.hero_id]?.localized_name || "Hero" : "Unknown hero"}</span></div>
      </div>
      <div className="text-right"><span className="text-sm font-semibold tabular-nums" aria-label={`Kills ${formatNumber(player.kills)}, deaths ${formatNumber(player.deaths)}, assists ${formatNumber(player.assists)}`}>{formatNumber(player.kills)}<span className="px-0.5 text-muted-foreground">/</span>{formatNumber(player.deaths)}<span className="px-0.5 text-muted-foreground">/</span>{formatNumber(player.assists)}</span><span className="block text-xs text-muted-foreground">K / D / A</span></div>
      <dl className="col-span-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-border/50 pt-2 text-xs sm:grid-cols-4">
        <div className="flex justify-between gap-1"><dt className="text-muted-foreground">Hero dmg</dt><dd className="font-medium tabular-nums">{formatNumber(player.hero_damage)}</dd></div>
        <div className="flex justify-between gap-1"><dt className="text-muted-foreground">Net worth</dt><dd className="font-medium tabular-nums">{formatNumber(player.net_worth)}</dd></div>
        <div className="flex justify-between gap-1"><dt className="text-muted-foreground">GPM</dt><dd className="font-medium tabular-nums">{formatNumber(player.gold_per_min)}</dd></div>
        <div className="flex justify-between gap-1"><dt className="text-muted-foreground">XPM</dt><dd className="font-medium tabular-nums">{formatNumber(player.xp_per_min)}</dd></div>
      </dl>
    </li>
  );
}

export function TeamPlayers({ title, players, radiant, heroes }: { title: string; players: MatchPlayer[]; radiant: boolean; heroes?: Record<string, { localized_name?: string; name: string }> }) {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-card p-3 sm:p-4" aria-label={`${title} players`}>
      <div className="mb-3 flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-base font-semibold"><i className={`size-2.5 shrink-0 rounded-full ${radiant ? "bg-emerald-400" : "bg-red-400"}`} />{title}</h3><span className="text-xs text-muted-foreground">{players.length} {players.length === 1 ? "player" : "players"}</span></div>
      {players.length ? <ul className="space-y-2">{players.map((player, index) => <PlayerCard key={player.player_slot ?? player.account_id ?? index} player={player} heroes={heroes} />)}</ul> : <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">No {title.toLowerCase()} player data available.</p>}
    </section>
  );
}

export default function Overview({ radiant, dire, players, heroes }: { radiant: MatchPlayer[]; dire: MatchPlayer[]; players: MatchPlayer[]; heroes?: Record<string, { localized_name?: string; name: string }> }) {
  return (
    <div className="space-y-6">
      <MatchStats players={players} heroes={heroes} />
      <div className="grid min-w-0 gap-4 xl:grid-cols-2"><TeamPlayers title="Radiant" players={radiant} radiant heroes={heroes} /><TeamPlayers title="Dire" players={dire} radiant={false} heroes={heroes} /></div>
      <section aria-labelledby="match-highs">
        <div className="mb-3"><h3 id="match-highs" className="text-lg font-semibold">Match highs</h3><p className="text-xs text-muted-foreground">Standout performances across both teams.</p></div>
        {hasPlayerStats(players) ? <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">{stats.map(({ title, field }) => {
          const player = getHighlight(players, field);
          return <div key={field} className="min-w-0 rounded-xl border border-border bg-card p-3"><p className="mb-2 text-xs text-muted-foreground">{title}</p>{player ? <><div className="flex min-w-0 items-center gap-2"><Hero player={player} heroes={heroes} /><div className="min-w-0 text-xs"><PlayerName player={player} /><p className="font-semibold tabular-nums text-foreground">{formatNumber(player[field])}</p></div></div></> : <p className="text-xs text-muted-foreground">Data unavailable</p>}</div>;
        })}</div> : <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">Match highs are unavailable until player statistics are parsed.</p>}
      </section>
    </div>
  );
}

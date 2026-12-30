import { useState } from "react";
import { data, useSearchParams, type ShouldRevalidateFunctionArgs } from "react-router";
import { ArrowLeftRight, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cacheHeaders, getHeroes, getOpenDota, HOUR, loaderCacheHeaders } from "../api/opendota.server";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import Picker from "../components/Compare/Picker";
import Comparison from "../components/Compare/Comparison";
import { getComparePlayer } from "../components/Compare/players.server";
import { compareState, heroRows, itemRows, playerRows, type CompareKind } from "../../utils/compare";
import { getRankStats, toTrendingHero } from "../../utils/trending";
import { toShopItems, type RawItem } from "../../utils/items";
import type { THeroStats } from "../types";
import type { Route } from "./+types/Compare";

const KINDS = [{ id: "heroes", label: "Heroes" }, { id: "items", label: "Items" }, { id: "players", label: "Players" }] as const;

export const loader = async ({ request }: Route.LoaderArgs) => {
  const params = new URL(request.url).searchParams;
  const state = compareState(params);
  if (state.kind === "heroes") {
    const [heroes, stats] = await Promise.all([getHeroes(), getOpenDota<THeroStats[]>("/heroStats").catch(() => [])]);
    const win = new Map(getRankStats(stats.map(toTrendingHero), []).map((hero) => [String(hero.id), hero.matches ? hero.winRate : null]));
    return data({ state, options: Object.values(heroes).map((hero) => ({ id: String(hero.id), name: hero.localized_name || hero.name, image: hero.img, attribute: hero.primary_attr, roles: hero.roles })).sort((a,b) => a.name.localeCompare(b.name)), heroA: heroes[state.a], heroB: heroes[state.b], winA: win.get(state.a) ?? null, winB: win.get(state.b) ?? null }, { headers: cacheHeaders(HOUR) });
  }
  if (state.kind === "items") {
    const raw = await getOpenDota<Record<string, RawItem>>("/constants/items");
    const items = toShopItems(raw);
    return data({ state, options: items.map((item) => ({ id: item.key, name: item.name, image: item.img, category: item.category })).sort((a,b) => a.name.localeCompare(b.name)), itemA: items.find((item) => item.key === state.a), itemB: items.find((item) => item.key === state.b) }, { headers: cacheHeaders(HOUR) });
  }
  const [a, b] = await Promise.all([getComparePlayer(state.a), getComparePlayer(state.b)]);
  return data({ state, options: [], playerA: a.player, playerB: b.player, errorA: a.error, errorB: b.error }, { headers: a.error || b.error ? { "Cache-Control": "no-store" } : cacheHeaders(HOUR) });
};

export const headers = loaderCacheHeaders;

export const shouldRevalidate = ({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) => {
  const a = compareState(currentUrl.searchParams); const b = compareState(nextUrl.searchParams);
  return currentUrl.pathname !== nextUrl.pathname ? defaultShouldRevalidate : a.kind !== b.kind || a.a !== b.a || a.b !== b.b;
};

export const meta = () => [{ title: "Compare | RankedGG" }];

const Compare = ({ loaderData }: Route.ComponentProps) => {
  const [params, setParams] = useSearchParams();
  const [copyStatus, setCopyStatus] = useState("");
  const { state, options } = loaderData;
  const { kind, a, b } = state;
  // The loader skips level-only changes; the URL is the live source for the slider.
  const { level } = compareState(params);
  const heroA = "heroA" in loaderData ? loaderData.heroA : undefined;
  const heroB = "heroB" in loaderData ? loaderData.heroB : undefined;
  const itemA = "itemA" in loaderData ? loaderData.itemA : undefined;
  const itemB = "itemB" in loaderData ? loaderData.itemB : undefined;
  const playerA = "playerA" in loaderData ? loaderData.playerA : undefined;
  const playerB = "playerB" in loaderData ? loaderData.playerB : undefined;
  const errorA = "errorA" in loaderData ? loaderData.errorA : undefined;
  const errorB = "errorB" in loaderData ? loaderData.errorB : undefined;
  const winA = "winA" in loaderData ? loaderData.winA : null;
  const winB = "winB" in loaderData ? loaderData.winB : null;
  const change = (values: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value || key === "a" || key === "b") next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const changeKind = (value: CompareKind) => setParams({ kind: value }, { replace: true, preventScrollReset: true });
  const rows = kind === "heroes" ? heroRows(heroA, heroB, level, winA, winB) : kind === "items" ? itemRows(itemA, itemB) : playerRows(playerA, playerB);
  return <PrimaryLayout><div className="container mx-auto max-w-5xl space-y-6 px-4 py-8 sm:space-y-8 sm:py-10"><header className="space-y-2"><p className="text-xs font-semibold uppercase tracking-widest text-primary">Head to head</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Compare</h1><p className="text-sm text-muted-foreground">Compare heroes, items or players side by side. The URL saves your picks.</p></header>
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-1 rounded-lg border border-border bg-card p-1" role="group" aria-label="Compare type">{KINDS.map((option) => <Button key={option.id} variant={kind === option.id ? "secondary" : "ghost"} size="sm" aria-pressed={kind === option.id} onClick={() => changeKind(option.id)}>{option.label}</Button>)}</div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => change({ a: b, b: a })}><ArrowLeftRight /> Swap</Button><Button variant="outline" size="sm" onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); setCopyStatus("Copied"); } catch { setCopyStatus("Copy unavailable; copy the URL from your address bar."); } }}>{copyStatus === "Copied" ? <Check /> : <Copy />} {copyStatus === "Copied" ? "Copied" : "Copy link"}</Button></div></div>
    {copyStatus && copyStatus !== "Copied" && <p role="status" className="text-xs text-muted-foreground">{copyStatus}</p>}
    <div className="grid gap-4 sm:grid-cols-2"><Picker key={`${kind}-a`} kind={kind} side="a" value={a} options={options} name={playerA?.name} onChange={(value) => change({ a: value })} /><Picker key={`${kind}-b`} kind={kind} side="b" value={b} options={options} name={playerB?.name} onChange={(value) => change({ b: value })} /></div>
    {kind === "heroes" && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"><label htmlFor="compare-level" className="text-sm font-semibold">Hero level</label><Input id="compare-level" type="range" min="1" max="30" value={level} onChange={(e) => change({ level: e.target.value })} className="max-w-64 flex-1 accent-primary" /><output htmlFor="compare-level" className="min-w-8 rounded-md bg-primary/10 px-2 py-1 text-center text-sm font-semibold text-primary tabular-nums">{level}</output><span className="text-xs text-muted-foreground">Applied to both heroes</span></div>}
    {kind === "heroes" && (a && !heroA || b && !heroB) && <p className="text-sm text-muted-foreground">One of those hero IDs is unavailable.</p>}
    {kind === "items" && (a && !itemA || b && !itemB) && <p className="text-sm text-muted-foreground">One of those items is unavailable.</p>}
    {kind === "players" && (errorA || errorB) && <p role="status" className="text-sm text-muted-foreground">{[errorA, errorB].filter(Boolean).join(" ")}</p>}
    <Comparison kind={kind} rows={rows} heroA={heroA} heroB={heroB} itemA={itemA} itemB={itemB} playerA={playerA} playerB={playerB} />
  </div></PrimaryLayout>;
};

export default Compare;

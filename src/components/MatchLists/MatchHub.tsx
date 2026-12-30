import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { BiGlobe, BiTrophy } from "react-icons/bi";
import { FiArrowRight, FiRefreshCw, FiSearch } from "react-icons/fi";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import { Skeleton } from "../ui/skeleton";
import type { Sort } from "./data";

export const MatchHub = ({ kind, children }: { kind: "public" | "pro"; children: ReactNode }) => (
  <div className="mx-auto min-h-[calc(100vh-60px)] w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
    <header className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{kind === "public" ? "Public matches" : "Pro matches"}</h1>
        <nav aria-label="Match lists" className="flex w-fit gap-1 rounded-xl border border-border/70 bg-background/70 p-1">
          <NavLink to="/matches/public" className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            <BiGlobe aria-hidden="true" /> Public matches
          </NavLink>
          <NavLink to="/matches/professional" className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            <BiTrophy aria-hidden="true" /> Pro matches
          </NavLink>
        </nav>
    </header>
    <div className="mt-7 space-y-5 sm:mt-9">{children}</div>
  </div>
);

type FiltersProps = {
  kind: "public" | "pro";
  search: string;
  onSearch: (value: string) => void;
  sort: Sort;
  onSort: (value: Sort) => void;
  children?: ReactNode;
};

export const MatchFilters = ({ kind, search, onSearch, sort, onSort, children }: FiltersProps) => (
  <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-3 sm:p-4 lg:flex-row lg:items-end">
    <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
      Search matches
      <span className="relative">
        <FiSearch aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={kind === "public" ? "Search by match ID..." : "Search by match ID, team or league..."} type="search" className="h-9 pl-9" />
      </span>
    </label>
    {children}
    <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:w-40">
      Sort by
      <NativeSelect className="w-full" value={sort} onChange={(event) => onSort(event.target.value as Sort)}>
        <NativeSelectOption value="latest">Latest first</NativeSelectOption>
        <NativeSelectOption value="duration-desc">Longest duration</NativeSelectOption>
        <NativeSelectOption value="duration-asc">Shortest duration</NativeSelectOption>
      </NativeSelect>
    </label>
  </div>
);

export const FilterSelect = ({ label, value, onChange, options }: {
  label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[];
}) => (
  <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted-foreground lg:w-44">
    {label}
    <NativeSelect className="w-full" value={value} onChange={(event) => onChange(event.target.value)}>
      <NativeSelectOption value="">{label === "Rank medal" ? "All rank medals" : label === "Game mode" ? "All game modes" : "All leagues"}</NativeSelectOption>
      {options.map((option) => <NativeSelectOption key={option.value} value={option.value}>{option.label}</NativeSelectOption>)}
    </NativeSelect>
  </label>
);

export const MatchResults = ({ title, count, total, filtered, loading, onClear, children }: {
  title: string; count?: number; total?: number; filtered: boolean; loading: boolean; onClear: () => void; children: ReactNode;
}) => (
  <section aria-label={title} className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <p role="status" className="text-xs text-muted-foreground">
          {count === undefined ? loading ? "Fetching matches from OpenDota…" : "Matches unavailable" : `Showing ${count} of ${total ?? count} matches`}
          {" · 100-result API cap"}
        </p>
      </div>
      {filtered && <Button variant="ghost" size="sm" onClick={onClear}>Clear filters</Button>}
    </div>
    {children}
  </section>
);

export const MatchLoading = () => (
  <div role="status" aria-label="Loading matches" className="grid gap-4 md:grid-cols-2">
    <span className="sr-only">Loading matches…</span>
    {Array.from({ length: 6 }, (_, index) => (
      <Card key={index} className="min-h-52">
        <CardContent className="space-y-4">
          <div className="flex justify-between"><Skeleton className="h-5 w-28" /><Skeleton className="h-5 w-16" /></div>
          <Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" />
          <div className="flex justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-20" /></div>
        </CardContent>
      </Card>
    ))}
  </div>
);

export const MatchState = ({ kind, onAction }: { kind: "error" | "empty" | "filtered"; onAction: () => void }) => (
  <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 p-6 text-center">
    <div className="grid size-12 place-items-center rounded-full bg-primary/10 text-accent-foreground">
      {kind === "error" ? <FiRefreshCw aria-hidden="true" className="size-5" /> : <FiSearch aria-hidden="true" className="size-5" />}
    </div>
    <h3 className="text-lg font-semibold">{kind === "error" ? "Couldn’t load matches" : kind === "filtered" ? "No matches found" : "No matches available"}</h3>
    <p className="max-w-sm text-sm text-muted-foreground">
      {kind === "error" ? "OpenDota is unavailable right now. Please try again." : kind === "filtered" ? "Try a different search or clear your filters to see more matches." : "There are no recent matches to show right now. Check back soon."}
    </p>
    {kind !== "empty" && <Button variant="outline" onClick={onAction}>{kind === "error" ? "Try again" : "Clear filters"}<FiArrowRight aria-hidden="true" /></Button>}
  </div>
);

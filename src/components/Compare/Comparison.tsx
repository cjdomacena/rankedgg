import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import type { CompareKind, CompareOption, ComparePlayer, CompareRow } from "../../../utils/compare";
import type { Item } from "../../../utils/items";
import type { THero } from "../../types";
import HeroTooltip from "../Heroes/HeroTooltip";

const format = (value: string | number | null, suffix = "") => {
  if (value === null) return "—";
  if (typeof value === "number") return `${Number.isInteger(value) ? value.toLocaleString("en-US") : value.toLocaleString("en-US", { maximumFractionDigits: 1 })}${suffix}`;
  return `${value.replaceAll("_", " ")}${suffix}`;
};

const Side = ({ title, image, kind, id, name }: { title: string; image?: string | null; kind: CompareKind; id?: string; name?: string }) => <div className="flex min-w-0 items-center gap-3">
  {image ? (kind === "heroes" ? <HeroTooltip heroId={id}><img src={getCdnUrl(image)} alt="" className="h-12 w-16 shrink-0 rounded-lg bg-muted object-cover sm:h-14 sm:w-20" /></HeroTooltip> : <img src={kind === "players" ? image : getCdnUrl(image)} alt="" className={`size-12 shrink-0 rounded-lg bg-muted object-cover sm:size-14 ${kind === "items" ? "object-contain p-1" : ""}`} />) : <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-lg text-muted-foreground sm:size-14">?</span>}
  <div className="min-w-0"><p className="text-xs font-medium text-muted-foreground">{title}</p><p className="truncate text-base font-bold sm:text-lg">{name || "Not selected"}</p>{id && name && <Link to={kind === "heroes" ? `/heroes/${id}` : kind === "items" ? `/items?item=${id}` : `/players/${id}`} className="text-xs font-medium text-accent-foreground hover:underline">View {kind === "heroes" ? "hero" : kind === "items" ? "item" : "player"}</Link>}</div>
</div>;

const wins = (row: CompareRow, side: "a" | "b") => {
  const own = row[side];
  const other = row[side === "a" ? "b" : "a"];
  if (typeof own !== "number" || typeof other !== "number" || !row.better) return false;
  return row.better === "higher" ? own > other : own < other;
};

const Comparison = ({ kind, rows, heroA, heroB, itemA, itemB, playerA, playerB }: { kind: CompareKind; rows: CompareRow[]; heroA?: THero; heroB?: THero; itemA?: Item; itemB?: Item; playerA?: ComparePlayer; playerB?: ComparePlayer }) => {
  const left = kind === "heroes" ? heroA : kind === "items" ? itemA : playerA;
  const right = kind === "heroes" ? heroB : kind === "items" ? itemB : playerB;
  const option = (value: THero | Item | ComparePlayer | undefined): CompareOption | undefined => !value ? undefined : "primary_attr" in value ? { id: String(value.id), name: value.localized_name || value.name, image: value.img } : "key" in value ? { id: value.key, name: value.name, image: value.img } : { id: value.id, name: value.name, image: value.image };
  const a = option(left); const b = option(right);
  return <section aria-label="Comparison" className="space-y-5">
    <div className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-card p-4 sm:gap-6 sm:p-5"><Side title="First" kind={kind} {...a} /><Side title="Second" kind={kind} {...b} /></div>
    <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full min-w-[28rem] table-fixed text-left text-sm"><thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground"><tr><th scope="col" className="w-1/3 px-4 py-3 font-semibold">Stat</th><th scope="col" className="w-1/3 px-4 py-3 font-semibold">{a?.name || "First"}</th><th scope="col" className="w-1/3 px-4 py-3 font-semibold">{b?.name || "Second"}</th></tr></thead><tbody>{rows.map((row) => <tr key={row.label} className="border-b border-border/50 last:border-0 hover:bg-muted/25"><th scope="row" className="break-words px-4 py-3 font-medium text-muted-foreground">{row.label}</th>{(["a", "b"] as const).map((side) => <td key={side} className={`break-words px-4 py-3 tabular-nums ${wins(row, side) ? "font-bold text-emerald-400" : "text-foreground"}`}>{format(row[side], row.suffix)}</td>)}</tr>)}</tbody></table></div>
    {kind === "heroes" && <div className="grid gap-4 sm:grid-cols-2">{[heroA, heroB].map((hero, i) => <div key={i} className="rounded-xl border border-border bg-card p-4"><h3 className="text-sm font-semibold">{hero?.localized_name || (i ? "Second" : "First")}: roles</h3><div className="mt-2 flex flex-wrap gap-1.5">{hero?.roles.length ? hero.roles.map((role) => <span key={role} className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{role}</span>) : <p className="text-sm text-muted-foreground">—</p>}</div></div>)}</div>}
    {kind === "items" && <div className="grid gap-4 sm:grid-cols-2">{[itemA, itemB].map((item, i) => <div key={i} className="rounded-xl border border-border bg-card p-4"><h3 className="font-semibold">{item?.name || (i ? "Second" : "First")}</h3>{item?.attributes.length ? <ul className="mt-2 space-y-1 text-sm">{item.attributes.map((attribute, index) => <li key={index}>{attribute}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">No passive stats.</p>}{item?.abilities.map((ability, index) => <div key={index} className="mt-3 border-t border-border pt-2"><p className="text-sm font-semibold">{ability.title} <span className="font-normal capitalize text-muted-foreground">({ability.type})</span></p><p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{ability.description}</p></div>)}</div>)}</div>}
  </section>;
};

export default Comparison;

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

const Side = ({ title, image, kind, id, name }: { title: string; image?: string | null; kind: CompareKind; id?: string; name?: string }) => <div className="min-w-0"><p className="text-xs font-semibold text-muted-foreground">{title}</p><div className="mt-2 flex min-h-16 items-center gap-3">{image && (kind === "heroes" ? <HeroTooltip heroId={id}><img src={getCdnUrl(image)} alt="" className="size-12 shrink-0 rounded-lg object-cover" /></HeroTooltip> : <img src={kind === "players" ? image : getCdnUrl(image)} alt="" className={`size-12 shrink-0 rounded-lg object-cover ${kind === "items" ? "bg-muted object-contain" : ""}`} />)}<div className="min-w-0"><p className="truncate text-lg font-bold">{name || "Not selected"}</p>{id && name && <Link to={kind === "heroes" ? `/heroes/${id}` : kind === "items" ? `/items?item=${id}` : `/players/${id}`} className="text-xs text-primary hover:underline">View {kind === "heroes" ? "hero" : kind === "items" ? "item" : "player"}</Link>}</div></div></div>;

const Comparison = ({ kind, rows, heroA, heroB, itemA, itemB, playerA, playerB }: { kind: CompareKind; rows: CompareRow[]; heroA?: THero; heroB?: THero; itemA?: Item; itemB?: Item; playerA?: ComparePlayer; playerB?: ComparePlayer }) => {
  const left = kind === "heroes" ? heroA : kind === "items" ? itemA : playerA;
  const right = kind === "heroes" ? heroB : kind === "items" ? itemB : playerB;
  const option = (value: THero | Item | ComparePlayer | undefined): CompareOption | undefined => !value ? undefined : "primary_attr" in value ? { id: String(value.id), name: value.localized_name || value.name, image: value.img } : "key" in value ? { id: value.key, name: value.name, image: value.img } : { id: value.id, name: value.name, image: value.image };
  const a = option(left); const b = option(right);
  return <div className="space-y-5"><div className="grid grid-cols-2 gap-3 rounded-xl border bg-card p-4"><Side title="First" kind={kind} {...a} /><Side title="Second" kind={kind} {...b} /></div>
    <div className="overflow-x-auto rounded-xl border bg-card"><table className="w-full text-left text-sm"><thead className="border-b text-xs text-muted-foreground"><tr><th className="p-3">Stat</th><th className="p-3">{a?.name || "First"}</th><th className="p-3">{b?.name || "Second"}</th></tr></thead><tbody>{rows.map((row) => { const both = typeof row.a === "number" && typeof row.b === "number"; const aWins = both && row.better && (row.better === "higher" ? row.a! > row.b! : row.a! < row.b!); const bWins = both && row.better && (row.better === "higher" ? row.b! > row.a! : row.b! < row.a!); return <tr key={row.label} className="border-b border-border/50 last:border-0"><th className="p-3 font-medium text-muted-foreground">{row.label}</th><td className={`p-3 tabular-nums ${aWins ? "font-bold text-emerald-400" : ""}`}>{format(row.a, row.suffix)}</td><td className={`p-3 tabular-nums ${bWins ? "font-bold text-emerald-400" : ""}`}>{format(row.b, row.suffix)}</td></tr>; })}</tbody></table></div>
    {kind === "heroes" && <div className="grid gap-3 sm:grid-cols-2">{[heroA, heroB].map((hero, i) => <div key={i} className="rounded-xl border bg-card p-4"><h3 className="font-semibold">{hero?.localized_name || (i ? "Second" : "First")}: roles</h3><p className="mt-2 text-sm text-muted-foreground">{hero?.roles.join(", ") || "—"}</p></div>)}</div>}
    {kind === "items" && <div className="grid gap-3 sm:grid-cols-2">{[itemA, itemB].map((item, i) => <div key={i} className="rounded-xl border bg-card p-4"><h3 className="font-semibold">{item?.name || (i ? "Second" : "First")}</h3>{item?.attributes.length ? <ul className="mt-2 space-y-1 text-sm">{item.attributes.map((attribute, index) => <li key={index}>{attribute}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">No passive stats.</p>}{item?.abilities.map((ability, index) => <div key={index} className="mt-3 border-t pt-2"><p className="text-sm font-semibold">{ability.title} <span className="font-normal capitalize text-muted-foreground">({ability.type})</span></p><p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{ability.description}</p></div>)}</div>)}</div>}
  </div>;
};

export default Comparison;

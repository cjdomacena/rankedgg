import { Link } from "react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES, type Item } from "../../../utils/items";
import Cost from "./Cost";
import ItemIcon from "./ItemIcon";
import RecipeTree from "./RecipeTree";

type Props = {
  item: Item;
  items: Map<string, Item>;
  search: (key: string) => string;
  /** the item name, as a heading or the sheet's title */
  title: ReactNode;
};

const ItemDetail = ({ item, items, search, title }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const shownKey = useRef(item.key);

  useEffect(() => {
    if (shownKey.current === item.key) return;
    shownKey.current = item.key;
    const panel = ref.current!;
    panel.scrollTop = 0;
    // a followed recipe link may be gone, which would drop focus to the page
    const active = document.activeElement;
    if (active === document.body || panel.contains(active)) panel.focus();
  }, [item.key]);

  const costs = [
    { label: "Cooldown", value: item.cooldown, unit: "s" },
    { label: "Mana cost", value: item.manaCost, unit: "" },
    { label: "Health cost", value: item.healthCost, unit: "" },
  ].filter((cost) => cost.value !== null);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="min-h-0 space-y-4 overflow-y-auto p-4 text-sm wrap-break-word outline-none"
    >
      <header className="flex items-center gap-3 pr-8">
        <ItemIcon img={item.img} className="w-20 shrink-0" />
        <div className="min-w-0 space-y-1">
          {title}
          <div className="flex flex-wrap items-center gap-2">
            <Cost cost={item.cost} />
            <Badge variant="outline">
              {CATEGORIES.find(({ value }) => value === item.category)!.label}
            </Badge>
          </div>
        </div>
      </header>

      <Link to={`/compare?kind=items&a=${item.key}`} className="inline-block text-xs text-accent-foreground hover:underline">Compare item</Link>
      {costs.length > 0 ? (
        <dl className="flex flex-wrap gap-x-4 gap-y-1">
          {costs.map(({ label, value, unit }) => (
            <div key={label} className="flex gap-1">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold">
                {value}
                {unit}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {item.attributes.length > 0 ? (
        <ul aria-label="Stats" className="space-y-0.5 font-medium">
          {item.attributes.map((attribute, index) => (
            <li key={index}>{attribute}</li>
          ))}
        </ul>
      ) : null}

      {item.abilities.map((ability, index) => (
        <section key={index} className="space-y-1 rounded-lg bg-muted/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold">{ability.title}</h3>
            <Badge variant="secondary" className="capitalize">
              {ability.type}
            </Badge>
          </div>
          <p className="whitespace-pre-line text-muted-foreground">
            {ability.description}
          </p>
        </section>
      ))}

      <RecipeTree item={item} items={items} search={search} />

      {item.notes ? (
        <section className="space-y-1">
          <h3 className="font-bold">Notes</h3>
          <p className="whitespace-pre-line text-muted-foreground">{item.notes}</p>
        </section>
      ) : null}

      {item.lore ? (
        <p className="border-l-2 pl-3 whitespace-pre-line text-muted-foreground italic">
          {item.lore}
        </p>
      ) : null}
    </div>
  );
};

export default ItemDetail;

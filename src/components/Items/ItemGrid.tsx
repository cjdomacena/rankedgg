import { Link } from "react-router";
import type { Item } from "../../../utils/items";
import Cost from "./Cost";
import ItemIcon from "./ItemIcon";

type Props = {
  items: Item[];
  selected?: string;
  search: (key: string) => string;
};

const ItemGrid = ({ items, selected, search }: Props) => (
  <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
    {items.map((item) => (
      <li key={item.key} className="min-w-0">
        <Link
          to={{ search: search(item.key) }}
          replace
          preventScrollReset
          aria-current={item.key === selected ? "true" : undefined}
          className="flex h-full flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center text-xs outline-none hover:border-border hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/70 aria-[current]:border-accent-foreground aria-[current]:bg-primary/15 aria-[current]:text-accent-foreground"
        >
          <ItemIcon img={item.img} className="w-full" />
          <span className="line-clamp-2 leading-tight wrap-break-word">
            {item.name}
          </span>
          <span className="mt-auto">
            <Cost cost={item.cost} />
          </span>
        </Link>
      </li>
    ))}
  </ul>
);

export default ItemGrid;

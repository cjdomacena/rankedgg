import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  CATEGORIES,
  SORTS,
  STATS,
  type Category,
  type Sort,
  type Stat,
} from "../../../utils/items";

export type TItemFilters = {
  query: string;
  category: Category | null;
  stat: Stat | null;
  sort: Sort;
};

type Props = {
  filters: TItemFilters;
  onChange: (filters: Partial<TItemFilters>) => void;
  /** matches per category, ignoring the category filter */
  counts: Partial<Record<Category, number>>;
};

const ItemFilters = ({ filters, onChange, counts }: Props) => (
  <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <Input
        type="search"
        aria-label="Search items"
        placeholder="Search items…"
        value={filters.query}
        onChange={(event) => onChange({ query: event.target.value })}
        className="min-w-0 basis-full sm:flex-1 sm:basis-48"
      />
      <NativeSelect
        aria-label="Filter by stat"
        value={filters.stat ?? ""}
        onChange={(event) =>
          onChange({ stat: (event.target.value || null) as Stat | null })
        }
        className="flex-1 sm:flex-none"
      >
        <NativeSelectOption value="">Any stat</NativeSelectOption>
        {STATS.map((stat) => (
          <NativeSelectOption key={stat.value} value={stat.value}>
            {stat.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label="Sort items"
        value={filters.sort}
        onChange={(event) => onChange({ sort: event.target.value as Sort })}
        className="flex-1 sm:flex-none"
      >
        {SORTS.map((sort) => (
          <NativeSelectOption key={sort.value} value={sort.value}>
            {sort.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>

    <div role="group" aria-label="Category" className="flex flex-wrap gap-1.5">
      {CATEGORIES.map(({ value, label }) => {
        const active = filters.category === value;
        return (
          <Button
            key={value}
            size="sm"
            variant={active ? "default" : "outline"}
            aria-pressed={active}
            onClick={() => onChange({ category: active ? null : value })}
          >
            {label}
            <span className="tabular-nums opacity-60">{counts[value] ?? 0}</span>
          </Button>
        );
      })}
    </div>
  </div>
);

export default ItemFilters;

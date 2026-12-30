import { useState } from "react";
import {
  data,
  Link,
  useLocation,
  useNavigationType,
  useSearchParams,
  type ShouldRevalidateFunctionArgs,
} from "react-router";
import { FiPackage, FiX } from "react-icons/fi";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  CATEGORIES,
  filterItems,
  SORTS,
  STATS,
  toShopItems,
  type Category,
  type Item,
  type RawItem,
} from "../../utils/items";
import {
  cacheHeaders,
  DAY,
  getOpenDota,
  loaderCacheHeaders,
} from "../api/opendota.server";
import PageHeader from "../components/Header/PageHeader";
import ItemDetail from "../components/Items/ItemDetail";
import ItemFilters, {
  type TItemFilters,
} from "../components/Items/ItemFilters";
import ItemGrid from "../components/Items/ItemGrid";
import { useIsDesktop } from "../components/Items/useIsDesktop";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import type { Route } from "./+types/Items";

export const loader = async () => {
  const items = toShopItems(
    await getOpenDota<Record<string, RawItem>>("/constants/items")
  );
  return data({ items }, { headers: cacheHeaders(DAY) });
};

export const headers = loaderCacheHeaders;

// filters and the selected item live in the URL but don't change the data
export const shouldRevalidate = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) =>
  currentUrl.pathname === nextUrl.pathname &&
  currentUrl.search !== nextUrl.search
    ? false
    : defaultShouldRevalidate;

export const meta = () => [{ title: "Items | RankedGG" }];

// URL param name for each filter
const PARAMS = { query: "q", category: "cat", stat: "stat", sort: "sort" };

const Items = ({ loaderData }: Route.ComponentProps) => {
  const { items } = loaderData;
  const [searchParams, setSearchParams] = useSearchParams();
  const isDesktop = useIsDesktop();
  const byKey = new Map(items.map((item) => [item.key, item]));

  // typed text is kept locally: a URL update lands too late to drive an input
  const urlQuery = searchParams.get(PARAMS.query) ?? "";
  const [query, setQuery] = useState(urlQuery);
  const location = useLocation();
  const navigationType = useNavigationType();
  const [seenKey, setSeenKey] = useState(location.key);
  if (seenKey !== location.key) {
    setSeenKey(location.key);
    // follow links and back/forward, but never our own late writes
    if (!location.state?.ownWrite || navigationType === "POP") {
      setQuery(urlQuery);
    }
  }

  const find = <T extends { value: string }>(list: readonly T[], name: string) =>
    list.find(({ value }) => value === searchParams.get(name))?.value as
      | T["value"]
      | undefined;
  const filters: TItemFilters = {
    query,
    category: find(CATEGORIES, PARAMS.category) ?? null,
    stat: find(STATS, PARAMS.stat) ?? null,
    sort: find(SORTS, PARAMS.sort) ?? "cost",
  };
  const selected = byKey.get(searchParams.get("item") ?? "");

  // keeps the sheet's content in place while it animates closed
  const [lastSelected, setLastSelected] = useState<Item | undefined>(selected);
  if (selected && selected !== lastSelected) setLastSelected(selected);

  const withParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries({ [PARAMS.query]: query, ...changes }).forEach(
      ([name, value]) =>
        value ? next.set(name, value) : next.delete(name)
    );
    return next.size ? `?${next}` : "";
  };
  const itemSearch = (key: string) => withParams({ item: key });
  const navigate = (changes: Record<string, string | null>) =>
    setSearchParams(new URLSearchParams(withParams(changes)), {
      replace: true,
      preventScrollReset: true,
      state: { ownWrite: true },
    });

  const changeFilters = (changes: Partial<TItemFilters>) => {
    if (changes.query !== undefined) setQuery(changes.query);
    navigate(
      Object.fromEntries(
        Object.entries(changes).map(([name, value]) => [
          PARAMS[name as keyof TItemFilters],
          value === "cost" ? null : value,
        ])
      )
    );
  };

  const candidates = filterItems(items, { ...filters, category: null });
  const counts: Partial<Record<Category, number>> = {};
  candidates.forEach(({ category }) => {
    counts[category] = (counts[category] ?? 0) + 1;
  });
  const visible = filters.category
    ? candidates.filter((item) => item.category === filters.category)
    : candidates;

  return (
    <PrimaryLayout className="min-h-screen min-w-0 text-foreground">
      <div className="container mx-auto space-y-5 px-4 pt-8 pb-10 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PageHeader
            icon={<FiPackage className="mr-2 h-6 w-6" />}
            title="Items"
          />
          <p role="status" className="text-sm text-muted-foreground">
            Showing {visible.length} of {items.length} items
          </p>
        </div>

        <ItemFilters filters={filters} onChange={changeFilters} counts={counts} />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {visible.length > 0 ? (
            <ItemGrid
              items={visible}
              selected={selected?.key}
              search={itemSearch}
            />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-16 text-center">
              <p className="text-lg font-bold">No items match these filters</p>
              <Button
                variant="outline"
                onClick={() =>
                  changeFilters({ query: "", category: null, stat: null })
                }
              >
                Clear filters
              </Button>
            </div>
          )}

          <aside
            aria-label="Item details"
            className="sticky top-18 hidden max-h-[calc(100dvh-5.5rem)] flex-col rounded-xl border bg-card lg:flex"
          >
            {selected ? (
              <>
                <Link
                  to={{ search: withParams({ item: null }) }}
                  replace
                  preventScrollReset
                  aria-label="Close item details"
                  className={buttonVariants({
                    variant: "ghost",
                    size: "icon-sm",
                    className: "absolute top-3 right-3",
                  })}
                >
                  <FiX />
                </Link>
                <ItemDetail
                  item={selected}
                  items={byKey}
                  search={itemSearch}
                  title={<h2 className="text-lg font-bold">{selected.name}</h2>}
                />
              </>
            ) : (
              <p className="px-4 py-16 text-center text-sm text-muted-foreground">
                Select an item to see its stats and recipe.
              </p>
            )}
          </aside>
        </div>

        <Sheet
          open={!isDesktop && Boolean(selected)}
          onOpenChange={(open) => {
            if (!open) navigate({ item: null });
          }}
        >
          <SheetContent side="bottom" className="max-h-[85dvh] rounded-t-xl">
            {lastSelected ? (
              <ItemDetail
                item={lastSelected}
                items={byKey}
                search={itemSearch}
                title={
                  <SheetTitle className="text-lg font-bold">
                    {lastSelected.name}
                  </SheetTitle>
                }
              />
            ) : null}
          </SheetContent>
        </Sheet>
      </div>
    </PrimaryLayout>
  );
};

export default Items;

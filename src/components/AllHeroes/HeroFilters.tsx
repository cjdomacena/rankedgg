import type { CSSProperties } from "react";
import { getAbilityImage } from "../../../utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ATTRIBUTE_GROUPS, type TAttribute } from "./attributes";

export type TFilters = {
  search: string;
  attribute: TAttribute | null;
  roles: string[];
  attackType: string | null;
};

export const EMPTY_FILTERS: TFilters = {
  search: "",
  attribute: null,
  roles: [],
  attackType: null,
};

type Props = {
  filters: TFilters;
  onChange: (filters: TFilters) => void;
  roles: string[];
  /** matches per attribute, ignoring the attribute filter itself */
  counts: Record<TAttribute, number>;
  isFiltered: boolean;
};

const CHIP_CLASS =
  "h-8 rounded-md px-3 text-xs text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-[color-mix(in_oklch,var(--primary),white_8%)]";

const ATTRIBUTE_CLASS =
  "h-9 gap-1.5 rounded-md border border-transparent px-2 text-xs text-muted-foreground sm:px-3 aria-pressed:border-(--attr)/60 aria-pressed:bg-(--attr)/15 aria-pressed:text-foreground aria-pressed:hover:bg-(--attr)/25";

const HeroFilters = ({
  filters,
  onChange,
  roles,
  counts,
  isFiltered,
}: Props) => {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <div className="space-y-4 border-b border-border pb-5">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <Input
          type="search"
          className="h-10 w-full rounded-md bg-card/60 px-3 sm:w-64"
          placeholder="Search hero"
          aria-label="Search hero"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
        <ToggleGroup
          aria-label="Attribute"
          spacing={1}
          className="max-w-full flex-wrap"
          value={[filters.attribute ?? "any"]}
          onValueChange={([value]) =>
            onChange({
              ...filters,
              attribute:
                ATTRIBUTE_GROUPS.find((group) => group.attribute === value)
                  ?.attribute ?? null,
            })
          }
        >
          <ToggleGroupItem
            value="any"
            className={ATTRIBUTE_CLASS}
            style={{ "--attr": "var(--primary)" } as CSSProperties}
          >
            All
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{total}</span>
          </ToggleGroupItem>
          {ATTRIBUTE_GROUPS.map(({ attribute, title, color }) => (
            <ToggleGroupItem
              key={attribute}
              value={attribute}
              className={ATTRIBUTE_CLASS}
              style={{ "--attr": color } as CSSProperties}
            >
              <img src={getAbilityImage(title)} alt="" className="size-5" />
              <span className="sr-only md:not-sr-only">{title}</span>
              <span className="font-mono text-[10px] text-(--attr) tabular-nums">{counts[attribute]}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <ToggleGroup
          aria-label="Roles (heroes must match all selected)"
          multiple
          spacing={1}
          className="max-w-full flex-wrap"
          value={filters.roles}
          onValueChange={(value) => onChange({ ...filters, roles: value })}
        >
          {roles.map((role) => (
            <ToggleGroupItem key={role} value={role} className={CHIP_CLASS}>
              {role}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2 sm:justify-end">
          <ToggleGroup
            aria-label="Attack type"
            spacing={1}
            value={filters.attackType ? [filters.attackType] : []}
            onValueChange={([value]) =>
              onChange({ ...filters, attackType: value ?? null })
            }
          >
            {["Melee", "Ranged"].map((type) => (
              <ToggleGroupItem key={type} value={type} className={CHIP_CLASS}>
                {type}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button
            variant="ghost"
            disabled={!isFiltered}
            onClick={() => onChange(EMPTY_FILTERS)}
            className="text-xs text-muted-foreground"
          >
            Clear filters
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HeroFilters;

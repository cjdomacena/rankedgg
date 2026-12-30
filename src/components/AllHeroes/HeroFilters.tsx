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
  "px-3 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90 aria-pressed:hover:text-background";

const ATTRIBUTE_CLASS =
  "h-10 gap-1.5 px-2 sm:px-3 aria-pressed:border-(--attr) aria-pressed:bg-(--attr)/20 aria-pressed:hover:bg-(--attr)/25";

const HeroFilters = ({
  filters,
  onChange,
  roles,
  counts,
  isFiltered,
}: Props) => {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          className="h-10 w-full px-3 lg:w-64"
          placeholder="Search hero"
          aria-label="Search hero"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
        <ToggleGroup
          aria-label="Attribute"
          variant="outline"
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
            style={{ "--attr": "var(--foreground)" } as CSSProperties}
          >
            All
            <span className="text-xs text-muted-foreground">{total}</span>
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
              <span className="text-xs text-(--attr)">{counts[attribute]}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ToggleGroup
        aria-label="Roles (heroes must match all selected)"
        multiple
        variant="outline"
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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <ToggleGroup
          aria-label="Attack type"
          variant="outline"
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
        >
          Clear filters
        </Button>
      </div>
    </div>
  );
};

export default HeroFilters;

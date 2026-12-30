import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { TDraftHero } from "./types";

type Props = {
  heroes: TDraftHero[];
  value: string;
  onChange: (role: string) => void;
};

const RoleSelect = ({ heroes, value, onChange }: Props) => (
  <NativeSelect
    aria-label="Filter by role"
    value={value}
    onChange={(event) => onChange(event.target.value)}
  >
    <NativeSelectOption value="">All roles</NativeSelectOption>
    {[...new Set(heroes.flatMap((hero) => hero.roles))].sort().map((role) => (
      <NativeSelectOption key={role} value={role}>
        {role}
      </NativeSelectOption>
    ))}
  </NativeSelect>
);

export default RoleSelect;

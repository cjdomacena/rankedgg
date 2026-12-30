import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getCdnUrl } from "../../../utils";
import HeroTooltip from "../Heroes/HeroTooltip";
import { TEAM_SIZE, type TTeamKey } from "../../../utils/draft";
import { ATTRIBUTE_GROUPS } from "../AllHeroes/attributes";
import RoleSelect from "./RoleSelect";
import { TEAM_NAMES, type TDraftHero } from "./types";

const normalize = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]/g, "");

type Props = {
  /** the team being picked for; null keeps the dialog closed */
  team: TTeamKey | null;
  count: number;
  heroes: TDraftHero[];
  picked: ReadonlySet<number>;
  onPick: (id: number) => void;
  onClose: () => void;
};

const HeroPicker = ({
  team,
  count,
  heroes,
  picked,
  onPick,
  onClose,
}: Props) => {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const query = normalize(search);
  const matches = heroes.filter(
    (hero) =>
      normalize(hero.localized_name).includes(query) &&
      (!role || hero.roles.includes(role))
  );

  const pick = (id: number) => {
    onPick(id);
    setSearch("");
    if (count + 1 >= TEAM_SIZE) onClose();
    // the picked button becomes disabled, which would drop focus to the page
    else searchRef.current?.focus();
  };

  return (
    <Dialog
      open={team !== null}
      onOpenChange={(open) => {
        if (open) return;
        setSearch("");
        setRole("");
        onClose();
      }}
    >
      <DialogContent className="flex h-[85dvh] flex-col sm:max-w-3xl">
        <DialogTitle>
          Pick for {team ? TEAM_NAMES[team].toLowerCase() : null} ({count}/
          {TEAM_SIZE})
        </DialogTitle>
        <DialogDescription className="sr-only">
          Search or filter, then choose a hero.
        </DialogDescription>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const first = matches.find((hero) => !picked.has(hero.id));
            if (query && first) pick(first.id);
          }}
        >
          <Input
            ref={searchRef}
            type="search"
            aria-label="Search hero"
            placeholder="Search hero"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <RoleSelect heroes={heroes} value={role} onChange={setRole} />
        </form>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-1">
          {ATTRIBUTE_GROUPS.map(({ attribute, title, color }) => {
            const group = matches.filter(
              (hero) => hero.primary_attr === attribute
            );
            if (!group.length) return null;
            return (
              <section key={attribute} aria-label={title}>
                <h3
                  className="mb-1.5 text-xs font-bold uppercase"
                  style={{ color }}
                >
                  {title}
                </h3>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] gap-1.5">
                  {group.map((hero) => (
                    <li key={hero.id} className="min-w-0">
                      <button
                        type="button"
                        disabled={picked.has(hero.id)}
                        onClick={() => pick(hero.id)}
                        className="w-full rounded-md p-0.5 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-30 disabled:grayscale"
                      >
                        <HeroTooltip heroId={hero.id} hero={hero} focusable={false} className="w-full">
                          <img src={getCdnUrl(hero.img)} alt="" loading="lazy" className="aspect-video w-full rounded bg-muted object-cover" />
                        </HeroTooltip>
                        <span className="block truncate text-xs">
                          {hero.localized_name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {matches.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No heroes match.
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HeroPicker;

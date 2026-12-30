import { lazy, Suspense, useId, useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { getHeroAbilityImage } from "../../../utils";
import type { TAbility } from "./data";
import Section from "./Section";

// the player is sizeable, so it loads after the rest of the page
const AbilityVideo = lazy(() => import("./AbilityVideo"));

const videoPlaceholder = (
  <div className="aspect-video w-full rounded-xl bg-muted/50" />
);
const subscribeNever = () => () => {};

const AbilityIcon = ({ ability }: { ability: TAbility }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !ability.img) {
    return (
      <span
        aria-hidden
        className="grid size-full place-items-center bg-muted text-lg font-bold"
      >
        {ability.name.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      src={getHeroAbilityImage(ability.img)}
      alt=""
      className="size-full object-cover"
      onError={() => setFailed(true)}
      // an image that broke before hydration never fires onError
      ref={(img) => {
        if (img?.complete && !img.naturalWidth) setFailed(true);
      }}
    />
  );
};

const AghanimNote = ({
  title,
  note,
}: {
  title: string;
  note: NonNullable<TAbility["scepter"]>;
}) => (
  <div className="rounded-lg border border-sky-500/40 bg-sky-500/10 p-3">
    <h4 className="text-xs font-semibold text-sky-300">
      {title} {note.granted ? "(grants this ability)" : "upgrade"}
    </h4>
    <p className="mt-1 whitespace-pre-line">{note.text}</p>
  </div>
);

const AbilityPanel = ({
  heroName,
  abilities,
  selectedKey,
  onSelect,
}: {
  heroName: string;
  abilities: TAbility[];
  selectedKey?: string;
  onSelect?: (key: string) => void;
}) => {
  const [localKey, setLocalKey] = useState(abilities[0]?.key);
  const activeKey = selectedKey ?? localKey;
  const panelId = useId();
  // false on the server and during hydration: the player is browser only
  const inBrowser = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  const selected = abilities.find((a) => a.key === activeKey);
  if (!selected) return null;

  const facts = [
    ["Cooldown", selected.cooldown],
    ["Mana cost", selected.manaCost],
    ["Damage type", selected.damageType],
    ["Pierces spell immunity", selected.pierces],
    ["Dispellable", selected.dispellable],
    ["Targeting", selected.behavior],
  ].filter(([, value]) => value);

  return (
    <Section title="Abilities">
      <div className="mb-4">
        {inBrowser ? (
          <Suspense key={selected.key} fallback={videoPlaceholder}>
            <AbilityVideo heroName={heroName} abilityKey={selected.key} title={selected.name} />
          </Suspense>
        ) : videoPlaceholder}
      </div>
      <ul className="flex flex-wrap gap-2">
        {abilities.map((ability) => (
          <li key={ability.key} className="w-16 sm:w-20">
            <button
              type="button"
              aria-pressed={ability.key === selected.key}
              aria-controls={panelId}
              onClick={() => { setLocalKey(ability.key); onSelect?.(ability.key); }}
              className="group flex w-full flex-col items-center gap-1 rounded-lg outline-none"
            >
              <span className="relative size-14 overflow-hidden rounded-lg opacity-60 ring-2 ring-transparent transition group-hover:opacity-100 group-focus-visible:ring-ring group-aria-pressed:opacity-100 group-aria-pressed:ring-foreground sm:size-16">
                <AbilityIcon ability={ability} />
              </span>
              <span className="line-clamp-2 text-center text-[11px] leading-tight break-words text-muted-foreground group-aria-pressed:text-foreground">
                {ability.name}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div id={panelId} className="mt-4 grid min-w-0 gap-4 border-t pt-4">
        <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-bold">{selected.name}</h3>
          {selected.innate && <Badge variant="outline">Innate</Badge>}
          {selected.scepter && <Badge variant="secondary">Scepter</Badge>}
          {selected.shard && <Badge variant="secondary">Shard</Badge>}
        </div>
        </div>
        <div className="min-w-0 space-y-3">
        {selected.desc && (
          <p className="text-sm leading-relaxed whitespace-pre-line">{selected.desc}</p>
        )}
        {facts.length > 0 && (
          <dl className="grid grid-cols-2 gap-2">
            {facts.map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-lg bg-muted/50 p-2">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-semibold break-words tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {selected.attributes.length > 0 && (
          <dl className="grid gap-x-6 text-xs">
            {selected.attributes.map(({ label, value }, index) => (
              <div
                key={`${label}-${index}`}
                className="flex justify-between gap-3 border-b py-1.5"
              >
                <dt className="min-w-0 text-muted-foreground first-letter:uppercase">
                  {label}
                </dt>
                <dd className="min-w-0 text-right font-semibold break-words tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {selected.scepter && (
          <AghanimNote title="Aghanim's Scepter" note={selected.scepter} />
        )}
        {selected.shard && (
          <AghanimNote title="Aghanim's Shard" note={selected.shard} />
        )}
        </div>
      </div>
    </Section>
  );
};

export default AbilityPanel;

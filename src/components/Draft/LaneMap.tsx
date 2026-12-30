import { useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getCdnUrl } from "../../../utils";
import {
  getHeadToHead,
  LANES,
  type TDraft,
  type TLane,
  type TSide,
  type TTeamKey,
} from "../../../utils/draft";
import {
  formatRate,
  getSide,
  LANE_NAMES,
  TEAM_NAMES,
  type TDraftHero,
} from "./types";
import type { TEnemyMatchupState } from "./useEnemyMatchups";
import HeroTooltip from "../Heroes/HeroTooltip";

type TPoint = [left: number, top: number];

// percentages of the minimap; Radiant is bottom-left, Dire top-right
const SPOTS: Record<TLane, Record<TSide, TPoint>> = {
  top: { radiant: [15, 34], dire: [34, 12] },
  mid: { radiant: [34, 62], dire: [63, 37] },
  bot: { radiant: [63, 88], dire: [84, 64] },
  roam: { radiant: [27, 83], dire: [73, 17] },
};

const LABELS: Record<TLane, Record<TSide, TPoint>> = {
  top: { radiant: [12, 17], dire: [12, 17] },
  mid: { radiant: [48, 50], dire: [48, 50] },
  bot: { radiant: [84, 84], dire: [84, 84] },
  roam: { radiant: [21, 74], dire: [79, 26] },
};

const at = ([left, top]: TPoint) => ({ left: `${left}%`, top: `${top}%` });

// the top lane is Radiant's offlane and Dire's safelane; bottom is the reverse
const getLaneRole = (lane: TLane, side: TSide) => {
  if (lane !== "top" && lane !== "bot") return null;
  return (lane === "bot") === (side === "radiant")
    ? "your safelane"
    : "your offlane";
};

type Props = {
  draft: TDraft;
  heroes: Map<number, TDraftHero>;
  matchups: TEnemyMatchupState;
  onAssign: (id: number, lane: TLane | null) => void;
};

const LaneMap = ({ draft, heroes, matchups, onAssign }: Props) => {
  const [selection, setSelection] = useState<number | null>(null);
  const picked = [...draft.allies, ...draft.enemies];
  // the selected hero can be removed elsewhere on the page
  const selected =
    selection !== null && picked.includes(selection) ? selection : null;

  const getTeam = (id: number): TTeamKey =>
    draft.allies.includes(id) ? "allies" : "enemies";

  const assign = (id: number, lane: TLane | null) => {
    onAssign(id, lane);
    setSelection(null);
  };

  const dropZone = (lane: TLane | null) => ({
    onDragOver: (event: DragEvent) => event.preventDefault(),
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      const id = Number(event.dataTransfer.getData("text/plain"));
      if (picked.includes(id)) assign(id, lane);
    },
  });

  const renderHero = (id: number, showName = false) => {
    const hero = heroes.get(id)!;
    const team = getTeam(id);
    const lane = draft.lanes[id];
    return (
      <button
        key={id}
        type="button"
        draggable
        aria-pressed={selected === id}
        aria-label={`${hero.localized_name}, ${TEAM_NAMES[team].toLowerCase()}, ${lane ? LANE_NAMES[lane] : "unassigned"}`}
        title={hero.localized_name}
        onClick={() => setSelection(selected === id ? null : id)}
        onDragStart={(event) =>
          event.dataTransfer.setData("text/plain", String(id))
        }
        className={cn(
          "flex min-w-0 shrink-0 cursor-grab items-center gap-1.5 rounded-full border-2 bg-black/80 p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-white aria-pressed:ring-3 aria-pressed:ring-amber-300",
          getSide(team, draft.side) === "radiant"
            ? "border-emerald-500"
            : "border-red-500"
        )}
      >
        <HeroTooltip heroId={id} hero={hero} focusable={false}>
          <img src={getCdnUrl(hero.icon)} alt="" draggable={false} className="size-6 sm:size-8" />
        </HeroTooltip>
        {showName ? (
          <span className="pr-2 text-xs font-medium text-white">
            {hero.localized_name}
          </span>
        ) : null}
      </button>
    );
  };

  const unassigned = picked.filter((id) => !draft.lanes[id]);

  return (
    <section
      aria-labelledby="draft-lanes"
      className="min-w-0 space-y-3 rounded-xl border bg-card p-3"
      onKeyDown={(event) => {
        if (event.key === "Escape") setSelection(null);
      }}
    >
      <h2 id="draft-lanes" className="font-bold">
        Lanes
      </h2>
      <p role="status" className="text-xs text-muted-foreground">
        {selected !== null
          ? `${heroes.get(selected)!.localized_name} selected. Choose a lane (Esc cancels).`
          : "Drag a hero onto a lane, or select a hero and then a lane."}
      </p>

      <div className="relative mx-auto aspect-square w-full max-w-xl overflow-hidden rounded-lg">
        <img
          src="/images/dota_map.webp"
          alt="Dota 2 minimap, Radiant bottom left and Dire top right"
          width={900}
          height={900}
          draggable={false}
          className="size-full"
        />
        {LANES.map((lane) => (
          <div key={lane}>
            <button
              type="button"
              aria-label={
                selected !== null
                  ? `Move selected hero to ${LANE_NAMES[lane]}`
                  : LANE_NAMES[lane]
              }
              onClick={() => {
                if (selected !== null) assign(selected, lane);
              }}
              {...dropZone(lane)}
              style={at(LABELS[lane][draft.side])}
              className={cn(
                "absolute min-h-8 min-w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-black/70 px-2 text-xs font-bold text-white outline-none focus-visible:ring-3 focus-visible:ring-white",
                selected !== null && "border-amber-300 bg-black/90"
              )}
            >
              {lane === "roam" ? "Roam" : LANE_NAMES[lane]}
            </button>
            {(["radiant", "dire"] as const).map((side) => (
              <div
                key={side}
                {...dropZone(lane)}
                style={at(SPOTS[lane][side])}
                className="absolute flex w-max max-w-[30%] -translate-x-1/2 -translate-y-1/2 flex-wrap justify-center gap-0.5"
              >
                {picked
                  .filter(
                    (id) =>
                      draft.lanes[id] === lane &&
                      getSide(getTeam(id), draft.side) === side
                  )
                  .map((id) => renderHero(id))}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div
        {...dropZone(null)}
        className="rounded-lg border border-dashed p-2"
        aria-label="Unassigned heroes"
        role="group"
      >
        <div className="mb-1 flex min-h-7 items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-muted-foreground uppercase">
            Unassigned
          </h3>
          {selected !== null && draft.lanes[selected] ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => assign(selected, null)}
            >
              Unassign
            </Button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {unassigned.map((id) => renderHero(id, true))}
          {picked.length === 0 ? (
            <p className="text-xs text-muted-foreground">Pick heroes first.</p>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Records count pro matches from the past year with the two heroes on
        opposing teams, in any lane.
      </p>
      <ul className="space-y-2">
        {LANES.map((lane) => {
          const inLane = picked.filter((id) => draft.lanes[id] === lane);
          const allies = inLane.filter((id) => getTeam(id) === "allies");
          const enemies = inLane.filter((id) => getTeam(id) === "enemies");
          const record = getHeadToHead(
            allies,
            matchups.loaded.filter(({ id }) => enemies.includes(id))
          );
          const isPending = enemies.some((id) => matchups.pending.has(id));
          const isFailed = enemies.some((id) => matchups.failed.has(id));
          const laneRole = getLaneRole(lane, draft.side);

          return (
            <li
              key={lane}
              {...dropZone(lane)}
              className="rounded-lg bg-muted/40 p-2"
            >
              <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold">
                  {LANE_NAMES[lane]}
                  {laneRole ? (
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                      {laneRole}
                    </span>
                  ) : null}
                </h3>
                {selected !== null && draft.lanes[selected] !== lane ? (
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Place in ${LANE_NAMES[lane]}`}
                    onClick={() => assign(selected, lane)}
                  >
                    Place here
                  </Button>
                ) : null}
              </div>
              {inLane.length ? (
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {allies.map((id) => renderHero(id))}
                  <span className="text-xs text-muted-foreground">vs</span>
                  {enemies.map((id) => renderHero(id))}
                </div>
              ) : null}
              {lane !== "roam" && allies.length && enemies.length ? (
                <div className="mt-1 text-xs">
                  {isPending ? (
                    <p className="text-muted-foreground">Loading record…</p>
                  ) : (
                    <>
                      {isFailed ? (
                        <p className="text-destructive">
                          Some matchup data is unavailable; retry under
                          Suggestions.
                        </p>
                      ) : null}
                      {record.games ? (
                        <p className="font-semibold">
                          Your heroes: {record.wins}–
                          {record.games - record.wins} (
                          {formatRate(record.wins / record.games)},{" "}
                          {record.games} games)
                        </p>
                      ) : record.pairs.length ? (
                        <p className="text-muted-foreground">
                          No pro games between these heroes.
                        </p>
                      ) : null}
                      <ul className="text-muted-foreground">
                        {record.pairs.map((pair) => (
                          <li key={`${pair.allyId}-${pair.enemyId}`}>
                            {heroes.get(pair.allyId)!.localized_name} vs{" "}
                            {heroes.get(pair.enemyId)!.localized_name}:{" "}
                            {pair.wins}–{pair.games - pair.wins} ({pair.games}{" "}
                            games)
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default LaneMap;

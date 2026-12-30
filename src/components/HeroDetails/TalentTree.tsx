import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import type { TTalentTier } from "./data";
import Section from "./Section";

const TalentTree = ({
  tiers,
  level,
  embedded = false,
}: {
  tiers: TTalentTier[];
  level: number;
  embedded?: boolean;
}) => {
  const content = (
    <div className="overflow-x-auto pb-1">
    <ol className="grid min-w-[42rem] grid-cols-4 gap-2 sm:min-w-0">
      {tiers.map((tier) => {
        const reached = level >= tier.level;
        const choice = (name: string | undefined, className: string) => (
          <p
            className={cn(
              "flex min-w-0 items-center rounded-md border px-2 py-1.5 text-[11px] leading-snug break-words",
              reached
                ? "border-amber-400/60 bg-amber-400/10"
                : "text-muted-foreground",
              className
            )}
          >
            <span className="min-w-0">{name ?? "—"}</span>
          </p>
        );
        return (
          <li
            key={tier.level}
            className="flex min-w-0 flex-col gap-1.5"
          >
            <span
              className={cn(
                "grid size-7 place-items-center self-start rounded-full border text-xs font-bold",
                reached
                  ? "border-amber-400 bg-amber-400 text-black"
                  : "text-muted-foreground"
              )}
            >
              <span className="sr-only">Level </span>
              {tier.level}
              <span className="sr-only">
                {reached ? " (reached)" : " (not reached)"}
              </span>
            </span>
            {tier.choices.map((name, index) => <div key={`${name}-${index}`}>{choice(name, "h-full")}</div>)}
          </li>
        );
      })}
    </ol>
    </div>
  );
  const wrap = (children: ReactNode) => embedded ? <section aria-labelledby="hero-talents" className="min-w-0 border-t pt-3 sm:col-span-2 sm:row-start-3 xl:col-span-4 xl:row-start-2"><h3 id="hero-talents" className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Talents</h3>{children}</section> : <Section title="Talents" className="h-fit">{children}</Section>;
  return wrap(content);
};

export default TalentTree;

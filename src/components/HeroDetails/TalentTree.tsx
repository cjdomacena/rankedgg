import { cn } from "@/lib/utils";
import type { TTalentTier } from "./data";
import Section from "./Section";

const TalentTree = ({
  tiers,
  level,
}: {
  tiers: TTalentTier[];
  level: number;
}) => (
  <Section title="Talents">
    <ol className="relative space-y-2">
      {[...tiers].reverse().map((tier) => {
        const reached = level >= tier.level;
        const choice = (name: string | undefined, className: string) => (
          <p
            className={cn(
              "flex min-w-0 items-center rounded-lg border p-2 text-xs break-words sm:p-3 sm:text-sm",
              reached
                ? "border-amber-400/60 bg-amber-400/10"
                : "text-muted-foreground",
              className
            )}
          >
            <span className="min-w-0">{name ?? "—"}</span>
          </p>
        );
        // the game puts the first talent of each pair on the right
        const [right, left] = tier.choices;

        return (
          <li
            key={tier.level}
            className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2 sm:gap-4"
          >
            {choice(left, "justify-end text-right")}
            <span
              className={cn(
                "grid size-10 place-items-center self-center rounded-full border-2 text-sm font-bold sm:size-12",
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
            {choice(right, "justify-start")}
          </li>
        );
      })}
    </ol>
  </Section>
);

export default TalentTree;

import type { ReactNode } from "react";
import { cn } from "cn";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
  className?: string;
};

const PageIntro = ({ eyebrow, title, description, aside, className }: Props) => (
  <header className={cn("flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:gap-8 sm:pb-8", className)}>
    <div className="min-w-0">
      <p className="mb-3 flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.16em] text-accent-foreground uppercase sm:mb-4">
        <span aria-hidden="true" className="h-px w-4 shrink-0 bg-primary" />
        {eyebrow}
      </p>
      <h1 className="text-3xl leading-[1.05] font-semibold tracking-[-0.045em] sm:text-4xl lg:text-5xl">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">{description}</p>
    </div>
    {aside && <div className="shrink-0 text-xs text-muted-foreground sm:text-right">{aside}</div>}
  </header>
);

export default PageIntro;

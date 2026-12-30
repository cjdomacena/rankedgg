import type { ReactNode } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router";

type Props = {
  title: string;
  description: string;
  icon: ReactNode;
  to: string;
  linkLabel: string;
  children: ReactNode;
};

const Widget = ({ title, description, icon, to, linkLabel, children }: Props) => (
  <section className="min-w-0 border-t border-border pt-5">
    <header className="flex items-start justify-between gap-4 border-b border-border pb-4">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-[-0.025em]">
          <span className="shrink-0" aria-hidden="true">{icon}</span>{title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {to.startsWith("https://") ? <a href={to} target="_blank" rel="noopener noreferrer" aria-label={linkLabel} className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:text-accent-foreground">View all <FiArrowRight aria-hidden="true" /></a> : <Link to={to} aria-label={linkLabel} className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:text-accent-foreground">View all <FiArrowRight aria-hidden="true" /></Link>}
    </header>
    <div className="-mx-2 pt-2">{children}</div>
  </section>
);

export const WidgetFallback = ({ children }: { children: ReactNode }) => (
  <p className="px-2 py-10 text-center text-muted-foreground">{children}</p>
);

export default Widget;

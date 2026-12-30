import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import SearchTrigger from "../Search/SearchTrigger";

const QUICK_LINKS = [
  { to: "/heroes/all", label: "Heroes" },
  { to: "/matches/public", label: "Public Matches" },
  { to: "/matches/professional", label: "Pro Matches" },
  { to: "/teams", label: "Pro Teams" },
];

const HeroSection = () => (
  <div className="border-b bg-linear-to-b from-red-950/50 via-card to-background">
    <div className="container mx-auto flex flex-col items-center px-4 py-16 text-center sm:py-24">
      <p className="text-sm font-semibold tracking-widest text-red-400 uppercase">
        RankedGG · Dota 2 stats
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
        Know the meta before you queue
      </h1>
      <p className="mt-4 max-w-xl text-lg text-balance text-muted-foreground">
        See which heroes are winning, follow the pro scene and break down any
        match.
      </p>
      <div className="mt-8 w-full max-w-md">
        <SearchTrigger variant="hero" />
        <Link to="/search" className="mt-3 inline-block text-sm text-primary hover:underline">Open search page</Link>
      </div>
      <nav
        aria-label="Quick links"
        className="mt-6 flex flex-wrap justify-center gap-2"
      >
        {QUICK_LINKS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  </div>
);

export default HeroSection;

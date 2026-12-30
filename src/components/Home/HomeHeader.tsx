import { Link } from "react-router";

const QUICK_LINKS = [
  { to: "/search", label: "Search" },
  { to: "/heroes/all", label: "Heroes" },
  { to: "/guides", label: "Hero guides" },
  { to: "/matches/public", label: "Public matches" },
  { to: "/matches/professional", label: "Pro matches" },
  { to: "/teams", label: "Teams" },
];

const HomeHeader = () => (
  <header className="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dota 2 overview</h1>
      <p className="mt-1 text-sm text-muted-foreground">Heroes, pro matches, and the latest from Valve.</p>
    </div>
    <nav aria-label="Quick links" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {QUICK_LINKS.map(({ to, label }) => <Link key={to} to={to} className="text-muted-foreground hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring">{label}</Link>)}
    </nav>
  </header>
);

export default HomeHeader;

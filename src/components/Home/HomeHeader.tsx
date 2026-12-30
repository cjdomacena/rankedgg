import { Link } from "react-router";
import PageIntro from "../Header/PageIntro";

const QUICK_LINKS = [
  { to: "/search", label: "Search" },
  { to: "/heroes/all", label: "Heroes" },
  { to: "/matches/public", label: "Public matches" },
  { to: "/matches/professional", label: "Pro matches" },
  { to: "/teams", label: "Teams" },
];

const HomeHeader = () => (
  <PageIntro
    eyebrow="Dota 2 / The overview"
    title="Dota 2 overview"
    description="GamerGG brings together Dota 2 stats: hero win rates, professional matches, player profiles, and match breakdowns."
    aside={<nav aria-label="Quick links" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {QUICK_LINKS.map(({ to, label }) => <Link key={to} to={to} className="text-muted-foreground underline-offset-4 hover:text-accent-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">{label}</Link>)}
    </nav>}
  />
);

export default HomeHeader;

import { Link } from "react-router";

const NavLogo = () => (
  <Link
    to="/"
    aria-label="GamerGG home"
    className="flex h-9 shrink-0 items-center rounded-md px-2 text-lg leading-none font-bold tracking-[-0.06em] whitespace-nowrap outline-none after:ml-1 after:size-1 after:rounded-full after:bg-primary hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/70 sm:text-xl"
  >
    GamerGG
  </Link>
);

export default NavLogo;

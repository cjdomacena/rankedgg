import { Link } from "react-router";

const NavLogo = () => (
  <Link
    to="/"
    aria-label="GamerGG home"
    className="flex h-9 shrink-0 items-center rounded-lg px-2 text-base font-extrabold tracking-tight whitespace-nowrap outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-lg"
  >
    GamerGG
  </Link>
);

export default NavLogo;

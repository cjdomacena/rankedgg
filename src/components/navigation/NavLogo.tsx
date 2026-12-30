import { Link } from "react-router";
import logo from "../../assets/LOGO.png";

const NavLogo = () => (
  <Link
    to="/"
    className="flex h-9 shrink-0 items-center rounded-lg px-2 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
  >
    <img src={logo} alt="RankedGG" width={77} height={16} />
  </Link>
);

export default NavLogo;

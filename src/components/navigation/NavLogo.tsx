import { Link } from "react-router";
import logo from "../../assets/LOGO.png";
import { buttonVariants } from "@/components/ui/button";
type Props = {};

const NavLogo = (props: Props) => {
  return (
    <div className=" w-[381px]">
      <div className="w-fit">
        <Link to="/" className={buttonVariants({ variant: "ghost", className: "h-auto w-fit p-3 bg-muted/50" })}>
          <img src={logo} alt="RankedGG" />
        </Link>
      </div>
    </div>
  );
};

export default NavLogo;

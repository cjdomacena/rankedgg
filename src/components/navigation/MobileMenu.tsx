import { BiMenuAltRight } from "react-icons/bi";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {};

const links = [
  { text: "Home", path: "/" },
  { text: "Heroes", path: "/heroes/all" },
  { text: "Public Matches", path: "/matches/public" },
  { text: "Pro Matches", path: "/matches/professional" },
  { text: "Teams", path: "/teams" },
];

const MobileMenu = (props: Props) => {
  return (
    <div className="relative z-50 2xl:hidden xl:hidden lg:hidden block">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary" size="lg" className="h-10" />}>
          <BiMenuAltRight className="size-6" />
          Menu
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 p-2">
          {links.map((link) => (
            <DropdownMenuItem
              key={link.path}
              className="justify-end py-2 text-lg"
              render={<Link to={link.path} />}
            >
              {link.text}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default MobileMenu;

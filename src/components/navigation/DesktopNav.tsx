import { ChevronDown } from "lucide-react";
import { NavLink, useLocation } from "react-router";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NAV_GROUPS, SINGLE_LINKS } from "./links";

const ITEM = "px-2 text-muted-foreground lg:px-3";
const ACTIVE = "bg-muted text-foreground";

const DesktopNav = () => {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Main" className="hidden items-center gap-0 md:flex lg:gap-1">
      {NAV_GROUPS.map((group) => (
        <DropdownMenu key={group.path}>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="lg"
                className={cn(
                  ITEM,
                  pathname.startsWith(`${group.path}/`) && ACTIVE
                )}
              />
            }
          >
            {group.text}
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="bottom" sideOffset={10} className="w-40">
            {group.links.map((link) => (
              <DropdownMenuItem
                key={link.path}
                className="p-2 aria-[current=page]:bg-muted aria-[current=page]:font-semibold"
                render={<NavLink to={link.path} />}
              >
                {link.text}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
      {SINGLE_LINKS.map((link) => (
        <NavLink
          key={link.path}
          to={link.path}
          className={({ isActive }) =>
            cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              ITEM,
              isActive && ACTIVE
            )
          }
        >
          {link.text}
        </NavLink>
      ))}
    </nav>
  );
};

export default DesktopNav;

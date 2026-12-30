import React, { useId, type JSX } from "react";
import { FiChevronDown } from "react-icons/fi";
import PillItem from "./PillItem";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
type Props = {
  text: string;
  pills?: { text: string; icon: JSX.Element, path:string }[];
  link?:string
};

const NavPill: React.FC<Props> = ({ text, pills, link }) => {
  const id = useId();
  if (pills) {
    return (
      <li>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="lg" className="px-3 font-semibold text-muted-foreground" />}
          >
            {text}
            <FiChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 space-y-1">
            {pills.map((pill, index) => (
              <PillItem key={`${text}-${id}-${index}`} icon={pill.icon} text={pill.text} path={pill.path} />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    );
  }

return (
  <li>
    <Link
      to={link ?? ''}
      className={buttonVariants({ variant: "ghost", size: "lg", className: "px-3 font-semibold text-muted-foreground" })}
    >
      {text}
    </Link>
  </li>
);
};

export default NavPill;

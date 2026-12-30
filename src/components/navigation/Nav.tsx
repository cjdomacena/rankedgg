import { FaGithub } from "react-icons/fa";
import { buttonVariants } from "@/components/ui/button";
import SearchTrigger from "../Search/SearchTrigger";
import DesktopNav from "./DesktopNav";
import { GITHUB_URL } from "./links";
import MobileMenu from "./MobileMenu";
import NavLogo from "./NavLogo";

const Nav = () => (
  <header className="sticky top-0 z-40 w-full border-b bg-background/80 text-foreground backdrop-blur">
    <div className="mx-auto flex h-14 items-center gap-2 px-3 md:gap-4 lg:px-8">
      <NavLogo />
      <DesktopNav />
      <div className="ml-auto flex items-center gap-2">
        <SearchTrigger variant="header" />
        <a
          href={GITHUB_URL}
          aria-label="GitHub"
          className={buttonVariants({
            variant: "ghost",
            size: "icon-lg",
            className: "hidden md:inline-flex",
          })}
        >
          <FaGithub className="size-5" />
        </a>
        <MobileMenu />
      </div>
    </div>
  </header>
);

export default Nav;

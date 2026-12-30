import { FaGithub } from "react-icons/fa";
import { buttonVariants } from "@/components/ui/button";
import DesktopNav from "./DesktopNav";
import { GITHUB_URL } from "./links";
import MobileMenu from "./MobileMenu";
import NavLogo from "./NavLogo";

const Nav = () => (
  <header className="pointer-events-none fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-40 px-3">
    <div className="pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/95 px-2 text-foreground shadow-sm backdrop-blur sm:px-4 lg:gap-6">
      <NavLogo />
      <DesktopNav />
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <a
          href={GITHUB_URL}
          aria-label="GitHub"
          className={buttonVariants({
            variant: "ghost",
            size: "lg",
            className: "gap-1.5 px-2 text-muted-foreground",
          })}
        >
          <FaGithub className="size-5" aria-hidden="true" />
          <span>GitHub</span>
        </a>
        <MobileMenu />
      </div>
    </div>
  </header>
);

export default Nav;

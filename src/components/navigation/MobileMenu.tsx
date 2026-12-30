import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_GROUPS, SINGLE_LINKS } from "./links";

const LINK =
  "flex items-center gap-2 rounded-lg px-3 py-2.5 text-base text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/70 aria-[current=page]:bg-primary/15 aria-[current=page]:font-semibold aria-[current=page]:text-accent-foreground";

const MobileMenu = () => {
  const [open, setOpen] = useState(false);
  const { key } = useLocation();
  // also covers back/forward; the click handler covers the current page's link
  useEffect(() => setOpen(false), [key]);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon-lg" className="md:hidden" />
        }
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="top"
        className="max-h-[85dvh] overflow-y-auto p-4 pt-[calc(1rem+env(safe-area-inset-top))]"
      >
        <SheetTitle>Menu</SheetTitle>
        <nav aria-label="Main" className="flex flex-col gap-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.path} className="flex flex-col gap-1">
              <p className="px-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                {group.text}
              </p>
              {group.links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={close}
                  className={LINK}
                >
                  {link.text}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="flex flex-col gap-1 border-t pt-4">
            {SINGLE_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={close}
                className={LINK}
              >
                {link.text}
              </NavLink>
            ))}
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;

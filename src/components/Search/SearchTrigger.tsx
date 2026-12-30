import { Search } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useOpenSearch } from "./searchContext";

const subscribe = () => () => {};

const getShortcut = () =>
  /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";

type Props = {
  /** `header` collapses to an icon button on small screens. */
  variant: "header" | "hero";
};

const SearchTrigger = ({ variant }: Props) => {
  const openSearch = useOpenSearch();
  // the server cannot know the platform
  const shortcut = useSyncExternalStore(
    subscribe,
    getShortcut,
    () => "Ctrl K"
  );
  const isHeader = variant === "header";

  return (
    <Button
      variant="outline"
      aria-label="Search players and matches"
      aria-keyshortcuts="Meta+K Control+K"
      onClick={openSearch}
      className={cn(
        "justify-start gap-2 text-muted-foreground",
        isHeader
          ? "size-9 justify-center px-0 md:w-56 md:justify-start md:px-2.5"
          : "h-12 w-full px-4 text-base"
      )}
    >
      <Search />
      <span className={cn("truncate", isHeader && "hidden md:inline")}>
        {isHeader ? "Search…" : "Search players or match ID"}
      </span>
      <kbd
        className={cn(
          "ml-auto hidden rounded border bg-muted px-1.5 py-0.5 font-sans text-xs",
          isHeader ? "md:inline" : "sm:inline"
        )}
      >
        {shortcut}
      </kbd>
    </Button>
  );
};

export default SearchTrigger;

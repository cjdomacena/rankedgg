import { createContext, useContext } from "react";

// kept apart from the provider so hot reloading it doesn't create a second context
export const SearchContext = createContext<(() => void) | null>(null);

/** Returns a function that opens the shared search palette. */
export const useOpenSearch = () => {
  const openSearch = useContext(SearchContext);
  if (!openSearch) {
    throw new Error("useOpenSearch must be used inside SearchProvider");
  }
  return openSearch;
};

import { useSyncExternalStore } from "react";

// matches Tailwind's `lg`
const QUERY = "(min-width: 64rem)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/** `true` on the server and during hydration, so both render the same markup. */
export const useIsDesktop = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true
  );

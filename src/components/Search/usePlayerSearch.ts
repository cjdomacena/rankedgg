import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { TSearchResult } from "../../../utils/player";
import { ApiError, BASE_URL } from "../../api/fetch";

export const MIN_NAME_LENGTH = 2;

export const useDebounced = (value: string, delay = 350) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);
  return debounced;
};

const subscribe = () => () => {};

/** False on the server and during hydration, so both render the same markup. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

export const usePlayerSearch = (query: string) =>
  useQuery({
    queryKey: ["player-search", query],
    // consuming the signal cancels the request once the query changes
    queryFn: async ({ signal }) => {
      const res = await fetch(
        `${BASE_URL}/search?q=${encodeURIComponent(query)}`,
        { signal }
      );
      if (!res.ok) throw new ApiError(res.status);
      return (await res.json()) as TSearchResult[];
    },
    enabled: query.length >= MIN_NAME_LENGTH,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    // retrying a 429 only worsens the rate limiting
    retry: false,
  });

export const getSearchErrorMessage = (error: Error) =>
  error instanceof ApiError && error.status === 429
    ? "OpenDota rate limit reached. Wait a minute, then try again."
    : "Player search failed. Try again.";

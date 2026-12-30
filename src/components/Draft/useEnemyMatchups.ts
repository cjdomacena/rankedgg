import { useQueries } from "@tanstack/react-query";
import type { TEnemyMatchups } from "../../../utils/draft";
import { ApiError, BASE_URL, fetchJson } from "../../api/fetch";
import type { TMatchup } from "../../types";

// a year of pro matches barely moves within a day
const CACHE_MS = 24 * 60 * 60 * 1000;

export const useEnemyMatchups = (enemyIds: number[]) => {
  const results = useQueries({
    queries: enemyIds.map((id) => ({
      queryKey: ["heroMatchups", id],
      queryFn: () =>
        fetchJson<TMatchup[]>(`${BASE_URL}/heroes/${id}/matchups`),
      staleTime: CACHE_MS,
      gcTime: CACHE_MS,
      refetchOnWindowFocus: false,
      // retrying a 429 only makes the rate limit worse
      retry: (failureCount: number, error: Error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < 2,
    })),
  });

  const loaded: TEnemyMatchups[] = [];
  const pending = new Set<number>();
  const failed = new Set<number>();
  results.forEach((result, index) => {
    const id = enemyIds[index];
    if (result.data) loaded.push({ id, matchups: result.data });
    else if (result.isError) failed.add(id);
    else pending.add(id);
  });
  const isRateLimited = results.some(
    ({ error }) => error instanceof ApiError && error.status === 429
  );

  return {
    loaded,
    pending,
    failed,
    isRateLimited,
    retry: () =>
      results.forEach((result) => {
        if (result.isError) void result.refetch();
      }),
  };
};

export type TEnemyMatchupState = ReturnType<typeof useEnemyMatchups>;

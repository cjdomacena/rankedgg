import { getProfile } from "../Player/profile.server";
import { getOpenDota } from "../../api/opendota.server";
import type { TWinLoss } from "../Player/data";
import { accountId, playerData, type ComparePlayer } from "../../../utils/compare";
import type { TRecentPlayerMatch } from "../../../utils/player";

export const getComparePlayer = async (value: string): Promise<{ player?: ComparePlayer; error?: string }> => {
  if (!value) return {};
  const id = accountId(value);
  if (!id) return { error: "Enter a valid account ID or SteamID64." };
  try {
    const [profile, wl, recent] = await Promise.all([
      getProfile(id),
      getOpenDota<TWinLoss>(`/players/${id}/wl`),
      getOpenDota<TRecentPlayerMatch[]>(`/players/${id}/recentMatches`),
    ]);
    return { player: playerData(profile, wl, recent) };
  } catch (error) {
    const status = typeof error === "object" && error !== null && "init" in error && typeof error.init === "object" && error.init !== null && "status" in error.init ? error.init.status : undefined;
    return { error: status === 404 ? "Player not found." : "Player data unavailable. Try again." };
  }
};

import { data } from "react-router";
import { ApiError, BASE_URL, fetchJson } from "../../api/fetch";

export type TProfileResponse = {
  profile?: {
    account_id: number;
    personaname: string | null;
    name: string | null;
    avatarfull: string | null;
    profileurl: string | null;
    steamid: string;
  };
  rank_tier: number | null;
  leaderboard_rank: number | null;
};

const fail = (message: string, status: number) =>
  data(message, { status, headers: { "Cache-Control": "no-store" } });

const notFound = () => fail("Player not found", 404);

/** Not getOpenDota: it reports every upstream error as a 503, and a 404 matters here. */
export const getProfile = async (id: string) => {
  // account ids are unsigned 32-bit
  if (!/^\d+$/.test(id) || Number(id) === 0 || Number(id) > 0xffffffff) {
    throw notFound();
  }

  const path = `/players/${Number(id)}`;
  const url = new URL(`${BASE_URL}${path}`);
  const apiKey = process.env.OPENDOTA_API_KEY;
  if (apiKey) url.searchParams.set("api_key", apiKey);

  const response = await fetchJson<TProfileResponse>(url.toString()).catch(
    (error) => {
      if (error instanceof ApiError && error.status === 404) throw notFound();
      console.error(`OpenDota ${path}:`, error.message);
      throw fail("OpenDota is unavailable", 503);
    }
  );

  const profile = response?.profile;
  if (!profile?.personaname) throw notFound();

  return {
    accountId: profile.account_id,
    proName: profile.name || null,
    persona: profile.personaname,
    avatar: profile.avatarfull,
    steamUrl:
      profile.profileurl ||
      `https://steamcommunity.com/profiles/${profile.steamid}`,
    rankTier: response.rank_tier,
    leaderboardRank: response.leaderboard_rank,
  };
};

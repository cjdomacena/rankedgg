import { data } from "react-router";
import { getCdnUrl, getGameModeName } from "../../utils";
import type { TRecentPlayerMatch } from "../../utils/player";
import {
  cacheHeaders,
  getHeroes,
  getOpenDota,
  loaderCacheHeaders,
} from "../api/opendota.server";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import Averages from "../components/Player/Averages";
import {
  toLaneSplit,
  toModeSplit,
  toRecentMatches,
  toTeammates,
  toTopHeroes,
  type THeroInfo,
  type TPeer,
  type TPlayerCounts,
  type TPlayerHero,
  type TWinLoss,
} from "../components/Player/data";
import FarmChart from "../components/Player/FarmChart";
import MatchList from "../components/Player/MatchList";
import PlayerHeader from "../components/Player/PlayerHeader";
import { getProfile } from "../components/Player/profile.server";
import RankedList from "../components/Player/RankedList";
import RecentForm from "../components/Player/RecentForm";
import SplitBar from "../components/Player/SplitBar";
import { Card, CardContent } from "@/components/ui/card";
import type { Route } from "./+types/Player";

const TTL = 10 * 60;

export const loader = async ({ params }: Route.LoaderArgs) => {
  // first, so an unknown id costs one request instead of six
  const player = await getProfile(params.id);
  const path = `/players/${player.accountId}`;
  const [wl, recent, playedHeroes, peers, counts, heroes] = await Promise.all([
    getOpenDota<TWinLoss>(`${path}/wl`),
    getOpenDota<TRecentPlayerMatch[]>(`${path}/recentMatches`),
    getOpenDota<TPlayerHero[]>(`${path}/heroes`),
    getOpenDota<TPeer[]>(`${path}/peers`),
    getOpenDota<TPlayerCounts>(`${path}/counts`),
    getHeroes(),
  ]);

  const matches = toRecentMatches(recent);
  const topHeroes = toTopHeroes(playedHeroes);
  const heroInfo: Record<number, THeroInfo> = {};
  for (const id of [
    ...matches.map((m) => m.hero_id),
    ...topHeroes.map((h) => h.heroId),
  ]) {
    const hero = heroes[id];
    if (hero) heroInfo[id] = { name: hero.localized_name, icon: hero.icon };
  }

  return data(
    {
      player,
      wl: { win: wl.win, lose: wl.lose },
      matches,
      heroes: heroInfo,
      topHeroes,
      teammates: toTeammates(peers),
      lanes: toLaneSplit(counts.lane_role),
      modes: toModeSplit(counts.game_mode, getGameModeName),
    },
    { headers: cacheHeaders(TTL) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = ({ loaderData }: Route.MetaArgs) => {
  const player = loaderData?.player;
  const name = player?.proName ?? player?.persona;
  return [
    { title: `${name ? `${name} - Player Stats` : "Player"} | RankedGG` },
  ];
};

const Player = ({ loaderData }: Route.ComponentProps) => {
  const {
    player,
    wl,
    matches,
    heroes,
    topHeroes,
    teammates,
    lanes,
    modes,
  } = loaderData;
  // private profiles come back as empty lists and a 0/0 record
  const hasData = matches.length > 0 || wl.win + wl.lose > 0;

  return (
    <PrimaryLayout className="min-w-0">
      <div className="mx-auto w-full max-w-6xl space-y-4 px-3 pt-4 pb-12 sm:px-4">
        <PlayerHeader player={player} wl={wl} />

        {!hasData ? (
          <Card role="status">
            <CardContent className="py-8 text-center">
              <h2 className="text-lg font-semibold">No match data available</h2>
              <p className="mx-auto mt-1 max-w-md text-muted-foreground">
                This profile may be private. The player can turn on “Expose
                Public Match Data” in Dota 2&apos;s settings to share their
                stats.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {matches.length > 0 && (
              <>
                <Averages matches={matches} />
                <RecentForm matches={matches} heroes={heroes} />
                <FarmChart
                  key={player.accountId}
                  matches={matches}
                  heroes={heroes}
                />
              </>
            )}

            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
              <SplitBar
                title="Lane roles"
                note="All-time, matches with a known lane"
                splits={lanes}
              />
              <SplitBar
                title="Game modes"
                note="All-time, as counted by OpenDota"
                splits={modes}
              />
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              {matches.length > 0 && (
                <MatchList matches={matches} heroes={heroes} />
              )}
              <div className="grid min-w-0 gap-4">
                <RankedList
                  title="Most played heroes"
                  note="All-time win rate"
                  rows={topHeroes.map(({ heroId, games, wins }) => {
                    const hero = heroes[heroId];
                    return {
                      id: heroId,
                      to: `/heroes/${heroId}`,
                      name: hero?.name ?? "Unknown hero",
                      image: hero ? getCdnUrl(hero.icon) : null,
                      games,
                      wins,
                    };
                  })}
                />
                <RankedList
                  title="Frequent teammates"
                  note="Win rate together"
                  rows={teammates.map(
                    ({ accountId, name, avatar, games, wins }) => ({
                      id: accountId,
                      to: `/players/${accountId}`,
                      name,
                      image: avatar,
                      games,
                      wins,
                    })
                  )}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </PrimaryLayout>
  );
};

export default Player;

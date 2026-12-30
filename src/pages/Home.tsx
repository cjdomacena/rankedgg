import { data } from "react-router";
import { getRankStats, toTrendingHero } from "../../utils/trending";
import {
  cacheHeaders,
  getOpenDota,
  loaderCacheHeaders,
} from "../api/opendota.server";
import HomeHeader from "../components/Home/HomeHeader";
import ProMatchesWidget, {
  type TRecentMatch,
} from "../components/Home/ProMatchesWidget";
import TrendingHeroesWidget, {
  type TTopHero,
} from "../components/Home/TrendingHeroesWidget";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import type { THeroStats, TProMatch, TTeam } from "../types";
import type { Route } from "./+types/Home";
import { getDotaNews } from "../api/news.server";
import NewsWidget from "../components/Home/NewsWidget";
import { homeMeta, homeStructuredData } from "../seo";
import { siteOrigin } from "../seo.server";

const TTL = 10 * 60;

const getTopHeroes = async (): Promise<TTopHero[]> => {
  const stats = await getOpenDota<THeroStats[]>("/heroStats");
  return getRankStats(stats.map(toTrendingHero), [])
    .sort((a, b) => b.winRate - a.winRate)
    .slice(0, 6)
    .map(({ id, name, img, winRate, matches }) => ({
      id,
      name,
      img,
      winRate,
      matches,
    }));
};

const getRecentMatches = async (): Promise<TRecentMatch[]> => {
  const matches = await getOpenDota<TProMatch[]>("/proMatches");
  const logos = await getOpenDota<TTeam[]>("/teams").catch(() => []);
  const logoById = new Map(logos.filter((team) => team.logo_url).map((team) => [team.team_id, team.logo_url]));
  return matches.slice(0, 5).map((match) => ({
    match_id: match.match_id,
    start_time: match.start_time,
    duration: match.duration,
    radiant_name: match.radiant_name,
    radiantLogo: logoById.get(match.radiant_team_id),
    direLogo: logoById.get(match.dire_team_id),
    dire_name: match.dire_name,
    radiant_score: match.radiant_score,
    dire_score: match.dire_score,
    radiant_win: match.radiant_win,
    league_name: match.league_name,
  }));
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // a failed widget shows a fallback instead of failing the whole page
  const [heroes, matches, news] = await Promise.all([
    getTopHeroes().catch(() => null),
    getRecentMatches().catch(() => null),
    getDotaNews().catch((error: unknown) => {
      console.warn("Dota 2 news unavailable:", error);
      return null;
    }),
  ]);
  const headers: HeadersInit =
    heroes && matches ? cacheHeaders(TTL) : { "Cache-Control": "no-store" };
  return data({ heroes, matches, news, siteUrl: siteOrigin(request) }, { headers });
};

export const headers = loaderCacheHeaders;

export const meta = ({ loaderData }: Route.MetaArgs) => homeMeta(loaderData?.siteUrl);

const Home = ({ loaderData }: Route.ComponentProps) => {
  return (
    <PrimaryLayout>
      <div className="container mx-auto space-y-8 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-12 lg:px-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData(loaderData.siteUrl)).replace(/</g, "\\u003c") }} />
        <HomeHeader />
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-x-10">
          <TrendingHeroesWidget heroes={loaderData.heroes} />
          <ProMatchesWidget matches={loaderData.matches} />
          <div className="min-w-0 lg:col-span-2"><NewsWidget news={loaderData.news} /></div>
        </div>
      </div>
    </PrimaryLayout>
  );
};

export default Home;

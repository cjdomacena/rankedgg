import { data } from "react-router";
import { getRankStats, toTrendingHero } from "../../utils/trending";
import {
  cacheHeaders,
  getOpenDota,
  loaderCacheHeaders,
} from "../api/opendota.server";
import HeroSection from "../components/Home/HeroSection";
import ProMatchesWidget, {
  type TRecentMatch,
} from "../components/Home/ProMatchesWidget";
import TrendingHeroesWidget, {
  type TTopHero,
} from "../components/Home/TrendingHeroesWidget";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import type { THeroStats, TProMatch, TTeam } from "../types";
import type { Route } from "./+types/Home";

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

export const loader = async () => {
  // a failed widget shows a fallback instead of failing the whole page
  const [heroes, matches] = await Promise.all([
    getTopHeroes().catch(() => null),
    getRecentMatches().catch(() => null),
  ]);
  const headers: HeadersInit =
    heroes && matches ? cacheHeaders(TTL) : { "Cache-Control": "no-store" };
  return data({ heroes, matches }, { headers });
};

export const headers = loaderCacheHeaders;

export const meta = () => [
  { title: "RankedGG | Dota 2 stats" },
  {
    name: "description",
    content:
      "Trending Dota 2 heroes, the latest pro matches and match breakdowns.",
  },
];

const Home = ({ loaderData }: Route.ComponentProps) => {
  return (
    <PrimaryLayout>
      <HeroSection />
      <div className="container mx-auto grid items-start gap-6 px-4 py-8 lg:grid-cols-2">
        <TrendingHeroesWidget heroes={loaderData.heroes} />
        <ProMatchesWidget matches={loaderData.matches} />
      </div>
    </PrimaryLayout>
  );
};

export default Home;

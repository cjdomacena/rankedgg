import { data } from "react-router";
import { FiTrendingUp } from "react-icons/fi";
import { toTrendingHero } from "../../utils/trending";
import {
  cacheHeaders,
  getOpenDota,
  HOUR,
  loaderCacheHeaders,
} from "../api/opendota.server";
import PageHeader from "../components/Header/PageHeader";
import PageHeaderBG from "../components/Header/PageHeaderBG";
import PrimaryLayout from "../components/Layouts/PrimaryLayout";
import TrendingBoard from "../components/Heroes/TrendingBoard";
import type { THeroStats } from "../types";
import type { Route } from "./+types/TrendingHeroes";

export const loader = async () => {
  const stats = await getOpenDota<THeroStats[]>("/heroStats");
  return data(
    { heroes: stats.map(toTrendingHero) },
    { headers: cacheHeaders(HOUR) }
  );
};

export const headers = loaderCacheHeaders;

export const meta = () => [{ title: "Trending Heroes | RankedGG" }];

const TrendingHeroes = ({ loaderData }: Route.ComponentProps) => {
  return (
    <PrimaryLayout>
      <div className="mx-auto h-full ">
        <PageHeaderBG>
          <div className="container mx-auto py-6 px-8">
            <div>
              <PageHeader
                icon={<FiTrendingUp className="w-6 h-6 mr-2" />}
                title="Trending Heroes"
              />
            </div>
          </div>
        </PageHeaderBG>
        <div className="container mx-auto p-4">
          <TrendingBoard heroes={loaderData.heroes} />
        </div>
      </div>
    </PrimaryLayout>
  );
};

export default TrendingHeroes;

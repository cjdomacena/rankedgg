export const DOTA_NEWS_URL = "https://www.dota2.com/news";
export const DOTA_NEWS_RSS = "https://store.steampowered.com/feeds/news/app/570/?l=english";

export type DotaNewsItem = {
  id: string;
  title: string;
  url: string;
  publishedAt: number | null;
  summary: string;
  image?: string;
};

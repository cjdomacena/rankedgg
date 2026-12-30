import { useState } from "react";
import { FiArrowUpRight, FiRss } from "react-icons/fi";
import { DOTA_NEWS_RSS, DOTA_NEWS_URL, type DotaNewsItem } from "../../api/news";
import RelativeTime from "./RelativeTime";
import Widget, { WidgetFallback } from "./Widget";

const NewsImage = ({ src }: { src: string }) => {
  const [failed, setFailed] = useState<string>();
  if (failed === src) return null;
  return <img src={src} alt="" loading="lazy" className="aspect-video w-full rounded-lg bg-muted object-cover" onError={() => setFailed(src)} />;
};

const NewsWidget = ({ news }: { news: DotaNewsItem[] | null }) => (
  <Widget title="Dota 2 News" description="Official updates and announcements from Valve" icon={<FiRss className="text-accent-foreground" />} to={DOTA_NEWS_URL} linkLabel="View all Dota 2 news">
    {news?.length ? <><ul className="grid gap-3 p-2 sm:grid-cols-2 xl:grid-cols-4">
      {news.map((item) => <li key={item.id} className="min-w-0">
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col gap-2 rounded-lg p-1 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">
          {item.image && <NewsImage src={item.image} />}
          <div className="flex min-w-0 items-start gap-2"><h3 className="min-w-0 flex-1 text-sm font-semibold leading-snug group-hover:text-accent-foreground">{item.title}</h3><FiArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground group-hover:text-accent-foreground" /></div>
          {item.summary && <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">{item.summary}</p>}
          <p className="mt-auto text-xs text-muted-foreground">{item.publishedAt !== null ? <RelativeTime time={item.publishedAt} /> : "Date unavailable"}</p>
        </a>
      </li>)}
    </ul><p className="px-3 pb-2 text-xs text-muted-foreground"><a href={DOTA_NEWS_RSS} target="_blank" rel="noopener noreferrer" className="hover:text-foreground hover:underline">Steam RSS feed</a></p></> : <WidgetFallback>Dota 2 news is unavailable right now. Please check back soon.</WidgetFallback>}
  </Widget>
);

export default NewsWidget;

import { XMLParser, XMLValidator } from "fast-xml-parser";
import { DOTA_NEWS_RSS, type DotaNewsItem } from "./news";

export type { DotaNewsItem } from "./news";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", parseTagValue: false, trimValues: false });

const safeUrl = (value: unknown, image = false): string | undefined => {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return undefined;
    const host = url.hostname;
    if (image ? host.endsWith(".steamstatic.com") || host === "steamcdn-a.akamaihd.net" || host === "www.dota2.com" : ["store.steampowered.com", "steamcommunity.com", "www.dota2.com"].includes(host)) return url.toString();
  } catch {
    return undefined;
  }
  return undefined;
};

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…" };

const decode = (value: string) => value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|ndash|mdash|hellip);/gi, (entity, key: string) => {
  if (key.startsWith("#")) {
    const hex = key[1]?.toLowerCase() === "x";
    const point = Number.parseInt(key.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
  }
  return entities[key.toLowerCase()] ?? entity;
});

const text = (value: unknown) => typeof value === "string" ? decode(value).replace(/\s+/g, " ").trim() : "";

export const getNewsSummary = (value: unknown, limit = 165) => {
  if (typeof value !== "string") return "";
  const plain = decode(value.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<img\b[^>]*>/gi, "").replace(/<\/(?:p|div|li|h[1-6])>|<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "));
  const cleaned = text(plain);
  if (cleaned.length <= limit) return cleaned;
  const shortened = cleaned.slice(0, limit).trimEnd();
  const end = shortened.lastIndexOf(" ");
  return `${end > limit * 0.5 ? shortened.slice(0, end) : shortened}…`;
};

type RawItem = { title?: unknown; link?: unknown; guid?: unknown; pubDate?: unknown; description?: unknown; enclosure?: { url?: unknown } };

export const parseDotaNews = (xml: string, limit = 4): DotaNewsItem[] => {
  if (XMLValidator.validate(xml) !== true) throw new Error("Invalid Steam news RSS");
  const raw = parser.parse(xml).rss?.channel?.item;
  const items: RawItem[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const news = items.flatMap((item): DotaNewsItem[] => {
    const title = text(item.title);
    const guid = typeof item.guid === "object" && item.guid !== null && "#text" in item.guid ? item.guid["#text"] : item.guid;
    const url = safeUrl(item.link) ?? safeUrl(guid);
    if (!title || !url) return [];
    const date = typeof item.pubDate === "string" ? Date.parse(item.pubDate) : NaN;
    const description = typeof item.description === "string" ? item.description : "";
    const imageMatch = decode(description).match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i);
    const image = safeUrl(item.enclosure?.url, true) ?? safeUrl(imageMatch?.[1], true);
    return [{ id: url, title, url, publishedAt: Number.isFinite(date) ? date / 1000 : null, summary: getNewsSummary(description), ...(image ? { image } : {}) }];
  }).slice(0, Math.max(0, limit));
  if (!news.length) throw new Error("Steam news RSS contained no valid articles");
  return news;
};

let cached: { expires: number; value: Promise<DotaNewsItem[]> } | undefined;

export const getDotaNews = (fetcher: typeof fetch = fetch): Promise<DotaNewsItem[]> => {
  if (cached && cached.expires > Date.now()) return cached.value;
  const value = fetcher(DOTA_NEWS_RSS, { headers: { Accept: "application/rss+xml" }, signal: AbortSignal.timeout(4000) })
    .then(async (response) => {
      if (!response.ok) throw new Error(`Steam news RSS returned ${response.status}`);
      return parseDotaNews(await response.text());
    })
    .catch((error: unknown) => {
      if (cached?.value === value) cached.expires = Date.now() + 60_000;
      throw error;
    });
  cached = { expires: Date.now() + 15 * 60_000, value };
  return value;
};

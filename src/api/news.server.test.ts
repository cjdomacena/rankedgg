import { describe, expect, it, vi } from "vitest";
import { getDotaNews, getNewsSummary, parseDotaNews } from "./news.server";

const feed = `<?xml version="1.0"?><rss><channel>
<item><title>Patch &amp; More</title><link>https://store.steampowered.com/news/app/570/view/123</link><pubDate>Wed, 09 Dec 2026 22:08:52 +0000</pubDate><description><![CDATA[<a href="https://example.com"><img src="https://clan.akamai.steamstatic.com/images/1/english.png"></a><br><b>Fixes</b> &amp; improvements.<script>alert(1)</script>]]></description><enclosure url="https://clan.akamai.steamstatic.com/images/1/base.png" /></item>
<item><title>Second</title><link>https://www.dota2.com/news</link><pubDate>invalid</pubDate><description>Text only</description></item>
<item><title>Unsafe</title><link>https://example.com/news</link></item>
</channel></rss>`;

describe("Dota 2 news RSS", () => {
  it("parses official articles, dates and images, and strips markup safely", () => {
    const [first, second] = parseDotaNews(feed);
    expect(first).toEqual({ id: "https://store.steampowered.com/news/app/570/view/123", title: "Patch & More", url: "https://store.steampowered.com/news/app/570/view/123", publishedAt: 1796854132, summary: "Fixes & improvements.", image: "https://clan.akamai.steamstatic.com/images/1/base.png" });
    expect(second).toMatchObject({ title: "Second", publishedAt: null, summary: "Text only" });
    expect(second.image).toBeUndefined();
    expect(parseDotaNews(feed, 1)).toHaveLength(1);
  });

  it("extracts a safe image from the description and handles a single item", () => {
    const result = parseDotaNews(`<rss><channel><item><title>Only</title><link>https://store.steampowered.com/news/app/570/view/1</link><description><![CDATA[<img src="https://clan.fastly.steamstatic.com/images/1.png">Hello]]></description></item></channel></rss>`);
    expect(result[0]).toMatchObject({ image: "https://clan.fastly.steamstatic.com/images/1.png", summary: "Hello" });
    expect(getNewsSummary("one two three four five", 12)).toBe("one two…");
  });

  it("reports invalid feeds and failed upstream requests explicitly", async () => {
    expect(() => parseDotaNews("<rss>")).toThrow("Invalid Steam news RSS");
    expect(() => parseDotaNews("<rss><channel></channel></rss>")).toThrow("no valid articles");
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(feed));
    expect(await getDotaNews(fetcher)).toHaveLength(2);
  });
});

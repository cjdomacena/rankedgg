import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NewsWidget from "./NewsWidget";

describe("homepage Dota 2 news", () => {
  it("renders official article links and an RSS link", () => {
    const html = renderToStaticMarkup(<NewsWidget news={[{ id: "1", title: "Gameplay patch", url: "https://store.steampowered.com/news/app/570/view/1", publishedAt: 1796854132, summary: "Changes to heroes.", image: "https://clan.akamai.steamstatic.com/images/1.png" }]} />);
    expect(html).toContain("Dota 2 News");
    expect(html).toContain('href="https://www.dota2.com/news"');
    expect(html).toContain('href="https://store.steampowered.com/news/app/570/view/1"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Changes to heroes.");
    expect(html).toContain("Steam RSS feed");
  });

  it("renders a fallback instead of inventing news", () => {
    expect(renderToStaticMarkup(<NewsWidget news={null} />)).toContain("Dota 2 news is unavailable");
  });
});

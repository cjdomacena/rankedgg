import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PageIntro from "./PageIntro";

describe("page introduction", () => {
  it("keeps the heading, description and optional metadata in one semantic header", () => {
    const html = renderToStaticMarkup(<PageIntro eyebrow="Hero index" title="All Heroes" description="Find your next pick." aside={<p role="status">128 heroes</p>} />);
    expect(html).toContain("<header");
    expect(html).toContain("Hero index");
    expect(html).toContain("<h1");
    expect(html).toContain("All Heroes</h1>");
    expect(html).toContain("Find your next pick.");
    expect(html).toContain('role="status"');
    expect(html).toContain("128 heroes");
  });

  it("does not render an empty metadata container when it is not supplied", () => {
    const html = renderToStaticMarkup(<PageIntro eyebrow="Overview" title="Dota 2" description="Explore the game." />);
    expect(html).not.toContain("sm:text-right");
    expect(html).toContain("Explore the game.");
  });
});

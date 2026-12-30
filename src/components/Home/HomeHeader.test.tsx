import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import HomeHeader from "./HomeHeader";

describe("homepage header", () => {
  it("keeps the page compact and exposes search and key widget destinations", () => {
    const html = renderToStaticMarkup(<MemoryRouter><HomeHeader /></MemoryRouter>);
    expect(html).toContain("Dota 2 overview");
    expect(html).toContain("GamerGG brings together Dota 2 stats");
    expect(html).toContain('href="/search"');
    expect(html).toContain('href="/heroes/all"');
    expect(html).toContain('href="/matches/public"');
    expect(html).toContain('href="/matches/professional"');
    expect(html).toContain('href="/teams"');
    expect(html).not.toContain("Know the meta before you queue");
  });
});

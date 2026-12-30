import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import Footer from "../Footer";
import Nav from "./Nav";
import { GITHUB_URL, NAV_GROUPS, SINGLE_LINKS } from "./links";

describe("site shell", () => {
  it("renders a floating top bar with the wordmark and accessible GitHub link", () => {
    const html = renderToStaticMarkup(<MemoryRouter><Nav /></MemoryRouter>);

    expect(html).toContain("fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))]");
    expect(html).toContain("justify-between");
    expect(html).toContain('aria-label="GamerGG home"');
    expect(html).toContain('href="/"');
    expect(html).toContain("GamerGG</a>");
    expect(html).not.toContain("<img");
    expect(html).toContain(`href="${GITHUB_URL}" aria-label="GitHub"`);
    expect(html).toContain("GitHub</span>");
    expect(html).toContain('aria-label="Open menu"');
    expect(html).not.toContain('href="/search"');
    expect(html).not.toContain("Search players and matches");
  });

  it("preserves desktop and mobile destinations without adding a search nav item", () => {
    const html = renderToStaticMarkup(<MemoryRouter><Nav /></MemoryRouter>);

    expect(NAV_GROUPS).toEqual([
      { text: "Heroes", path: "/heroes", links: [
        { text: "All", path: "/heroes/all" },
        { text: "Trending", path: "/heroes/trending" },
      ] },
      { text: "Matches", path: "/matches", links: [
        { text: "Public", path: "/matches/public" },
        { text: "Pro", path: "/matches/professional" },
      ] },
    ]);
    expect(SINGLE_LINKS).toEqual([
      { text: "Draft", path: "/draft" },
      { text: "Items", path: "/items" },
      { text: "Compare", path: "/compare" },
      { text: "Teams", path: "/teams" },
    ]);
    for (const group of NAV_GROUPS) expect(html).toContain(group.text);
    for (const link of SINGLE_LINKS) expect(html).toContain(`href="${link.path}"`);
    expect(html).not.toContain('href="/search"');
    expect(html).not.toContain('href="/guides"');
  });

  it("keeps footer content compact and spaced apart without bottom nav padding", () => {
    const html = renderToStaticMarkup(<Footer />);

    expect(html).toContain("justify-between");
    expect(html).toContain("sm:flex-row");
    expect(html).toContain("py-3");
    expect(html).not.toContain("pb-[calc(5.5rem+env(safe-area-inset-bottom))]");
    expect(html).toContain('href="https://www.valvesoftware.com/en/"');
    expect(html).toContain('href="https://www.opendota.com/"');
    expect(html).toContain(`href="${GITHUB_URL}/issues/new/choose"`);
    expect(html).toContain(`href="${GITHUB_URL}/blob/master/CONTRIBUTING.md"`);
  });
});

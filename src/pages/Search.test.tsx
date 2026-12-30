import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import PlayerSearch from "./PlayerSearch";
import Search from "./Search";

vi.mock("../components/Search/usePlayerSearch", async (importOriginal) => ({
  ...await importOriginal<typeof import("../components/Search/usePlayerSearch")>(),
  useHydrated: () => true,
  usePlayerSearch: () => ({ data: [], isFetching: false, error: null, refetch: vi.fn() }),
}));

const render = (path: string, global = true) => renderToStaticMarkup(
  <MemoryRouter initialEntries={[path]}>{global ? <Search /> : <PlayerSearch />}</MemoryRouter>
);

describe("search page", () => {
  it("shows hero results alongside player search on the dedicated page", () => {
    const html = render("/search?q=anti-mage");
    expect(html).toContain("Find Dota 2 players, heroes, and matches");
    expect(html).toContain('href="/heroes/1"');
    expect(html).toContain("Anti-Mage");
    expect(html).toContain("No players found");
  });

  it("offers match and player links for numeric IDs and preserves legacy player search", () => {
    const html = render("/search?q=123");
    expect(html).toContain('href="/matches/123"');
    expect(html).toContain('href="/players/123"');
    const legacy = render("/players?q=anti-mage", false);
    expect(legacy).toContain("Player search");
    expect(legacy).not.toContain('href="/heroes/1"');
  });
});

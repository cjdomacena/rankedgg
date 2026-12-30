import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { getHeroes } from "../api/opendota.server";
import Compare from "./Compare";
import type { CompareKind } from "../../utils/compare";

const renderCompare = async (level: number, kind: CompareKind = "heroes", a = "1", b = "2") => {
  const heroes = await getHeroes();
  const state = { kind, a, b, level: 1 };
  const loaderData = kind === "heroes" ? {
    state,
    options: [{ id: "1", name: "Anti-Mage", image: "/anti.png", attribute: "agi" as const, roles: ["Carry"] }],
    heroA: heroes[a],
    heroB: heroes[b],
    winA: null,
    winB: null,
  } : kind === "items" ? { state, options: [], itemA: undefined, itemB: undefined } : { state, options: [], playerA: undefined, playerB: undefined, errorA: undefined, errorB: undefined };
  const props: ComponentProps<typeof Compare> = {
    loaderData,
    params: {},
    matches: [
      { id: "root", params: {}, pathname: "/", loaderData: undefined, handle: undefined },
      { id: "pages/Compare", params: {}, pathname: "/compare", loaderData, handle: undefined },
    ],
  };
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[`/compare?kind=${kind}&a=${a}&b=${b}&level=${level}`]}>
      <QueryClientProvider client={new QueryClient()}>
        <Compare {...props} />
      </QueryClientProvider>
    </MemoryRouter>
  );
};

describe("hero comparison level", () => {
  it("uses the current URL level when the loader keeps the initial data", async () => {
    const initial = await renderCompare(1);
    const levelTen = await renderCompare(10);
    const levelThirty = await renderCompare(30);

    expect(initial).toMatch(/type="range"[^>]*value="1"/);
    expect(levelTen).toMatch(/type="range"[^>]*value="10"/);
    expect(levelThirty).toMatch(/type="range"[^>]*value="30"/);
    expect(initial).toContain(">620</td>");
    expect(levelTen).not.toContain(">620</td>");
    expect(levelThirty).not.toContain(">620</td>");
    expect(levelTen).not.toEqual(levelThirty);
  });

  it("shows accessible hero selectors and keeps the hero links", async () => {
    const html = await renderCompare(1);
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-label="First hero: Anti-Mage"');
    expect(html).toContain('aria-label="Second hero: Choose"');
    expect(html).toContain('href="/heroes/1"');
    expect(html).toContain('href="/heroes/2"');
    expect(html).toContain("Applied to both heroes");
  });

  it("renders distinct item and player controls without a hero slider", async () => {
    const items = await renderCompare(1, "items", "blink", "black_king_bar");
    const players = await renderCompare(1, "players", "", "");
    expect(items).toContain('aria-label="First item: Choose"');
    expect(items).not.toContain('type="range"');
    expect(players).toContain('aria-label="First player"');
    expect(players).toContain('aria-label="Second player"');
    expect(players).toContain("Search name or account ID");
    expect(players).not.toContain('type="range"');
  });
});

import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { getHeroes } from "../api/opendota.server";
import Compare from "./Compare";

const renderCompare = async (level: number) => {
  const heroes = await getHeroes();
  const loaderData = {
    state: { kind: "heroes" as const, a: "1", b: "2", level: 1 },
    options: [],
    heroA: heroes[1],
    heroB: heroes[2],
    winA: null,
    winB: null,
  };
  const props: ComponentProps<typeof Compare> = {
    loaderData,
    params: {},
    matches: [
      { id: "root", params: {}, pathname: "/", loaderData: undefined, handle: undefined },
      { id: "pages/Compare", params: {}, pathname: "/compare", loaderData, handle: undefined },
    ],
  };
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[`/compare?kind=heroes&a=1&b=2&level=${level}`]}>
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
});

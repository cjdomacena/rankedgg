import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { getHeroes } from "../../api/opendota.server";
import { TooltipProvider } from "../ui/tooltip";
import HeroBanner from "./HeroBanner";

describe("hero breakdown navigation", () => {
  it("makes the breakdown route explicit from the hero page", async () => {
    const hero = (await getHeroes())[1];
    const html = renderToStaticMarkup(<MemoryRouter><TooltipProvider><HeroBanner hero={hero} patch={{ patch: "7.42a", updatedAt: "2026-12-30T00:00:00Z" }} /></TooltipProvider></MemoryRouter>);
    expect(html).toContain('href="/heroes/1/breakdown"');
    expect(html).toContain("Hero breakdown");
    expect(html).toContain("blur-xl");
    expect(html).toContain("from-background/85");
  });

  it("uses enhanced tooltips for the hero header ability shortcuts", async () => {
    const hero = (await getHeroes())[1];
    const html = renderToStaticMarkup(<MemoryRouter><TooltipProvider><HeroBanner hero={hero} patch={{ patch: "7.42a", updatedAt: "2026-12-30T00:00:00Z" }} abilities={[{ key: "antimage_mana_break", name: "Mana Break", img: "/ability.png", innate: false, attributes: [] }]} selectedAbility="antimage_mana_break" /></TooltipProvider></MemoryRouter>);
    expect(html).toContain('aria-label="View Mana Break"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-slot="tooltip-trigger"');
    expect(html).not.toContain('title="Mana Break"');
  });
});

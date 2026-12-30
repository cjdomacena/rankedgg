import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getHeroes } from "../../api/opendota.server";
import { TooltipProvider } from "../ui/tooltip";
import HeroOverviewStrip from "./HeroOverviewStrip";
import { getHeroStats } from "./stats";

describe("hero overview strip", () => {
  it("surfaces vitals, attributes, roles and combat stats together", async () => {
    const hero = (await getHeroes())[1];
    const html = renderToStaticMarkup(<TooltipProvider><HeroOverviewStrip hero={hero} stats={getHeroStats(hero, 1)} level={1} talents={[{ level: 10, choices: ["Left", "Right"] }]} /></TooltipProvider>);
    expect(html).toContain("Vitals");
    expect(html).toContain("Attributes");
    expect(html).toContain("Roles");
    expect(html).toContain("Stats");
    expect(html).toContain("Health");
    expect(html).toContain("Mana");
    expect(html).toContain("Carry");
    expect(html).toContain("Move speed");
    expect(html).toContain("Attack speed");
    expect(html).toContain("Turn rate");
    expect(html).toContain("Primary");
    expect(html.indexOf("Talents")).toBeGreaterThan(html.indexOf("Vitals"));
    expect(html.indexOf("Talents")).toBeLessThan(html.indexOf("Attributes"));
    expect(html).toContain("Left");
    expect(html).toContain("grid-cols-4");
    expect(html).toContain("xl:col-span-4");
  });
});

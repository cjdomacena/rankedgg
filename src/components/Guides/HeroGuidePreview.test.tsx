import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { getHeroes } from "../../api/opendota.server";
import { TooltipProvider } from "../ui/tooltip";
import HeroGuidePreview from "./HeroGuidePreview";

describe("hero overview guide preview", () => {
  it("shows all late-game items and first six upgrades with a full guide link", async () => {
    const hero = (await getHeroes())[1];
    const guide = { source: "matches" as const, builds: [{ lane: "all", matches: 20, items: { start: [{ key: "tango", name: "Tango", count: 15 }], early: [{ key: "boots", name: "Boots", count: 10 }], late: [{ key: "scepter", name: "Aghanim's Scepter", count: 15 }, { key: "skadi", name: "Eye of Skadi", count: 10 }, { key: "bkb", name: "Black King Bar", count: 8 }] }, skills: Array.from({ length: 8 }, (_, index) => ({ id: index + 1, key: `skill_${index}`, name: `Skill ${index + 1}`, count: 10 })), talents: [] }], itemDetails: {} };
    const html = renderToStaticMarkup(<MemoryRouter><TooltipProvider><HeroGuidePreview hero={hero} guide={guide} abilities={[]} /></TooltipProvider></MemoryRouter>);
    expect(html).toContain("Recommended build");
    expect(html).toContain("Late-game items");
    expect(html).not.toContain("Tango");
    expect(html).not.toContain("Boots");
    expect(html).toContain("Aghanim&#x27;s Scepter");
    expect(html).toContain("Eye of Skadi");
    expect(html).toContain("Black King Bar");
    expect(html).toContain("Skill 6");
    expect(html).not.toContain("Skill 7");
    expect(html).toContain('href="/heroes/1?tab=guide"');
  });

  it("does not substitute earlier phases when late-game data is missing", async () => {
    const hero = (await getHeroes())[1];
    const guide = { source: "matches" as const, builds: [{ lane: "all", matches: 20, items: { start: [{ key: "tango", name: "Tango", count: 15 }] }, skills: [], talents: [] }], itemDetails: {} };
    const html = renderToStaticMarkup(<MemoryRouter><TooltipProvider><HeroGuidePreview hero={hero} guide={guide} abilities={[]} /></TooltipProvider></MemoryRouter>);
    expect(html).toContain("Late-game items unavailable");
    expect(html).not.toContain("Tango");
  });

  it("does not invent data when the guide is unavailable", async () => {
    const hero = (await getHeroes())[1];
    const html = renderToStaticMarkup(<HeroGuidePreview hero={hero} guide={null} abilities={[]} />);
    expect(html).toContain("unavailable");
  });
});

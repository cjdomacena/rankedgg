import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { getHeroes } from "../../api/opendota.server";
import HeroGuideContent from "./HeroGuideContent";
import type { GuideAbility, GuideTalent } from "./data";

const talent = (id: number, name: string, percent?: number, count = 0): GuideAbility => ({ id, name, percent, count });
const tier = (level: number, choices: GuideAbility[]): GuideTalent => ({ level, choices });

const render = async (talents: GuideTalent[]) => {
  const hero = (await getHeroes())[1];
  const guide = { source: "matches" as const, builds: [{ lane: "all", matches: 20, items: {}, skills: [], talents }], itemDetails: {} };
  return renderToStaticMarkup(<MemoryRouter><HeroGuideContent hero={hero} guide={guide} abilities={[]} /></MemoryRouter>);
};

const row = (html: string, name: string) => html.match(new RegExp(`<li[^>]*><span>${name}(?:<span[^>]*>[^<]*</span>)?</span><span[^>]*>[^<]*</span></li>`))?.[0] ?? "";

describe("hero guide talents", () => {
  it("strongly highlights only the higher percentage in each tier, regardless of order or count", async () => {
    const html = await render([
      tier(10, [talent(1, "Lower", 25, 99), talent(2, "Higher", 75, 1)]),
      tier(15, [talent(3, "First higher", 60), talent(4, "Second lower", 40)]),
      tier(20, [talent(5, "Zero", 0), talent(6, "Positive", 10)]),
    ]);
    for (const name of ["Higher", "First higher", "Positive"]) {
      expect(row(html, name)).toContain("bg-primary/15");
      expect(row(html, name)).toContain("font-semibold text-accent-foreground");
      expect(row(html, name)).toContain("font-bold");
      expect(row(html, name)).toContain("(most picked)");
    }
    for (const name of ["Lower", "Second lower", "Zero"]) {
      expect(row(html, name)).toContain("border-transparent");
      expect(row(html, name)).toContain("text-muted-foreground");
      expect(row(html, name)).not.toContain("bg-primary/15");
      expect(row(html, name)).not.toContain("(most picked)");
    }
    expect(row(html, "Higher")).toContain("75%");
    expect(row(html, "Lower")).toContain("25%");
    expect(row(html, "Positive")).toContain("10%");
  });

  it("does not highlight ties, all-zero tiers, incomplete percentages, or a lone choice", async () => {
    const html = await render([
      tier(10, [talent(1, "Tie left", 50), talent(2, "Tie right", 50)]),
      tier(15, [talent(3, "Zero left", 0), talent(4, "Zero right", 0)]),
      tier(20, [talent(5, "Missing left"), talent(6, "Missing right")]),
      tier(25, [talent(7, "Known", 80), talent(8, "Missing")]),
    ]);
    expect(html).not.toContain("bg-primary/15");
    expect(html).not.toContain("(most picked)");
    expect(row(html, "Tie left")).toContain("50%");
    expect(row(html, "Tie right")).toContain("50%");
    expect(row(html, "Zero left")).toContain("0%");
    expect(row(html, "Missing left")).toContain("0%");
    expect(row(html, "Known")).toContain("80%");
    const lone = await render([tier(10, [talent(9, "Lone choice", 100)])]);
    expect(lone).not.toContain("bg-primary/15");
    expect(row(lone, "Lone choice")).toContain("100%");
  });

  it("keeps the empty state when there are no talents", async () => {
    const html = await render([]);
    expect(html).toContain("Talent picks are unavailable for this lane.");
    expect(html).not.toContain("bg-primary/15");
  });
});

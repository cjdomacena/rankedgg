import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../ui/tooltip";
import Bar3D, { getBar3DHeight } from "./Bar3D";

describe("3D bars", () => {
  it("scales values, preserves zeros, and never renders negative or missing heights", () => {
    expect(getBar3DHeight(25, 100)).toBe(26.25);
    expect(getBar3DHeight(150, 100)).toBe(105);
    expect(getBar3DHeight(0, 100)).toBe(0);
    expect(getBar3DHeight(-5, 100)).toBe(0);
    expect(getBar3DHeight(null, 100)).toBe(0);
    expect(getBar3DHeight(25, 0)).toBe(0);
  });

  it("renders a server-visible chart and exact accessible labels", () => {
    const html = renderToStaticMarkup(<Bar3D title="Stats" items={[
      { id: "a", label: "Strength", value: 12_500 },
      { id: "b", label: "Agility", value: 0 },
      { id: "c", label: "Intelligence", value: null },
    ]} />);
    expect(html).toContain("<svg");
    expect(html).toContain("Strength: 12,500");
    expect(html).toContain("Agility: 0");
    expect(html).toContain("Intelligence: Unavailable");
    expect(html).toMatch(/height="105(?:px)?"/);
    expect(html).toMatch(/height="0(?:px)?"/);
    expect(html).toContain("motion-reduce:animate-none");
  });

  it("uses a hero logo instead of text when the bar belongs to a hero", () => {
    const html = renderToStaticMarkup(<MemoryRouter><TooltipProvider><Bar3D title="Stats" items={[{ id: "a", label: "Anti-Mage", heroId: 1, value: 30 }]} /></TooltipProvider></MemoryRouter>);
    expect(html).toContain('href="/heroes/1"');
    expect(html).toContain("antimage.png");
    expect(html).toContain('aria-label="Anti-Mage"');
    expect(html).not.toMatch(/<text[^>]*>Anti-Mage<\/text>/);
  });
});

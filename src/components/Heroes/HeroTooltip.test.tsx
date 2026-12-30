import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../ui/tooltip";
import HeroTooltip, { getHeroTooltipData } from "./HeroTooltip";

describe("hero tooltips", () => {
  it("enriches known heroes from the local index and keeps explicit fallback data", () => {
    expect(getHeroTooltipData(1)).toMatchObject({ id: 1, name: "Anti-Mage", primary_attr: "agi", attack_type: "Melee", roles: ["Carry", "Escape", "Nuker"] });
    expect(getHeroTooltipData(9999, { name: "npc_dota_hero_example", icon: "/example.png" })).toMatchObject({ id: 9999, name: "example", icon: "/example.png" });
    expect(getHeroTooltipData(9999)).toBeUndefined();
  });

  it("provides a named keyboard-accessible trigger for a hero icon", () => {
    const html = renderToStaticMarkup(<TooltipProvider><HeroTooltip heroId={1}><img src="/hero.png" alt="" /></HeroTooltip></TooltipProvider>);
    expect(html).toContain('aria-label="Anti-Mage"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('src="/hero.png"');
  });
});

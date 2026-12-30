import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "../ui/tooltip";
import SkillTooltip from "./SkillTooltip";

describe("hero guide skill tooltips", () => {
  it("renders a named icon trigger without loading a video while closed", () => {
    const html = renderToStaticMarkup(<TooltipProvider><SkillTooltip heroName="npc_dota_hero_antimage" skill={{ id: 5003, key: "antimage_mana_break", name: "Mana Break", img: "/ability.png", count: 10, percent: 100 }} /></TooltipProvider>);
    expect(html).toContain('aria-label="Mana Break"');
    expect(html).toContain('src="https://cdn.cloudflare.steamstatic.com/ability.png"');
    expect(html).not.toContain("<video");
  });
});

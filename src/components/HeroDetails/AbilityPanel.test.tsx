import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AbilityPanel from "./AbilityPanel";

describe("ability details layout", () => {
  it("puts the full-width video before ability selectors and retains the facts", () => {
    const html = renderToStaticMarkup(<AbilityPanel heroName="npc_dota_hero_antimage" abilities={[{ key: "antimage_mana_break", name: "Mana Break", desc: "Burns mana.", innate: false, cooldown: "8", attributes: [{ label: "damage", value: "10" }] }]} />);
    expect(html).toContain("aspect-video w-full rounded-xl");
    expect(html.indexOf("aspect-video w-full")).toBeLessThan(html.indexOf("<ul"));
    expect(html).toContain("Burns mana.");
    expect(html).toContain("Cooldown");
    expect(html).toContain("damage");
  });
});

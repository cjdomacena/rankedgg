import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AbilityVideo from "./AbilityVideo";

describe("ability videos", () => {
  it("autoplays muted and looping without exposing playback controls", () => {
    const html = renderToStaticMarkup(<AbilityVideo heroName="npc_dota_hero_antimage" abilityKey="antimage_mana_break" title="Mana Break" />);
    expect(html).toContain("<video");
    expect(html).toContain('aria-label="Mana Break demonstration"');
    expect(html.toLowerCase()).toContain("autoplay");
    expect(html).toContain("muted");
    expect(html).toContain("loop");
    expect(html.toLowerCase()).toContain("playsinline");
    expect(html).not.toContain("controls");
    expect(html).not.toContain("<button");
    expect(html).toContain("antimage_mana_break.webm");
    expect(html).toContain("antimage_mana_break.mp4");
  });
});

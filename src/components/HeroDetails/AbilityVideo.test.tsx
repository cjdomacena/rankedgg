import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AbilityVideo, { AbilityVideoPlayer, getAbilityVideoSources } from "./AbilityVideo";

describe("ability videos", () => {
  it("autoplays muted and looping without exposing playback controls", () => {
    const html = renderToStaticMarkup(<AbilityVideoPlayer base="https://example.com/ability" title="Mana Break" />);
    expect(html).toContain("<video");
    expect(html).toContain('aria-label="Mana Break demonstration"');
    expect(html.toLowerCase()).toContain("autoplay");
    expect(html).toContain("muted");
    expect(html).toContain("loop");
    expect(html.toLowerCase()).toContain("playsinline");
    expect(html).not.toContain("controls");
    expect(html).not.toContain("<button");
    expect(html).toContain('preload="none"');
    expect(html).toContain("ability.webm");
    expect(html).toContain("ability.mp4");
  });

  it("does not request a video or a large poster until the player is near the viewport", () => {
    const html = renderToStaticMarkup(<AbilityVideo heroName="npc_dota_hero_antimage" abilityKey="antimage_mana_break" title="Mana Break" />);
    expect(html).not.toContain("<video");
    expect(html).not.toContain(".jpg");
    expect(html).toContain("antimage_mana_break.png");
    expect(getAbilityVideoSources("https://example.com/ability")).toEqual([
      { src: "https://example.com/ability.mp4", type: "video/mp4" },
      { src: "https://example.com/ability.webm", type: "video/webm" },
    ]);
  });
});

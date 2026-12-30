import { describe, expect, it, vi } from "vitest";
import { RouterContextProvider } from "react-router";
import { getHeroTab, loader } from "./HeroDetails";
import { loader as redirect } from "../routes/guide-redirect";
import { getHeroGuideData } from "../api/hero-guides.server";

vi.mock("../api/hero-guides.server", () => ({ getHeroGuideData: vi.fn() }));

describe("hero page tabs and guide redirects", () => {
  it("defaults to overview and recognizes the shareable guide tab", () => {
    expect(getHeroTab(new URLSearchParams())).toBe("overview");
    expect(getHeroTab(new URLSearchParams("tab=invalid"))).toBe("overview");
    expect(getHeroTab(new URLSearchParams("tab=guide"))).toBe("guide");
  });

  it("redirects legacy guide links to the hero tab and list links to heroes", () => {
    expect(redirect({ params: { id: "1" } }).headers.get("Location")).toBe("/heroes/1?tab=guide");
    expect(redirect({ params: {} }).headers.get("Location")).toBe("/heroes/all");
  });

  it("streams guide data on overview and does not cache guide failures", async () => {
    vi.mocked(getHeroGuideData).mockReset();
    const args = (tab: string): Parameters<typeof loader>[0] => {
      const request = new Request(`http://localhost/heroes/1${tab}`);
      return { params: { id: "1" }, request, url: new URL(request.url), context: new RouterContextProvider(), pattern: "/heroes/:id" };
    };
    vi.mocked(getHeroGuideData).mockResolvedValueOnce(null);
    const overview = await loader(args(""));
    expect(overview.data.guide).toBeInstanceOf(Promise);
    expect(await overview.data.guide).toBeNull();
    expect(getHeroGuideData).toHaveBeenCalledWith(1, "npc_dota_hero_antimage");
    vi.mocked(getHeroGuideData).mockRejectedValueOnce(new Error("unavailable"));
    const failed = await loader(args("?tab=guide"));
    expect(await failed.data.guide).toBeNull();
    expect(failed.init?.headers).toMatchObject({ "Cache-Control": "no-store" });
  });
});

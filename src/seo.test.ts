import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getSiteOrigin, homeMeta, homeStructuredData, robotsTxt, SITEMAP_PATHS, sitemapXml } from "./seo";

const origin = "https://gamer.example";

describe("landing page SEO", () => {
  it("normalizes the canonical origin and rejects non-web schemes", () => {
    expect(getSiteOrigin("https://gamer.example:443/somewhere?x=1#top")).toBe(origin);
    expect(getSiteOrigin("http://localhost:5173/heroes/all")).toBe("http://localhost:5173");
    expect(() => getSiteOrigin("javascript:alert(1)")).toThrow("HTTP or HTTPS");
  });

  it("provides canonical, social, and crawler metadata without duplicating tags", () => {
    const tags = homeMeta(origin);
    expect(tags).toContainEqual({ tagName: "link", rel: "canonical", href: `${origin}/` });
    expect(tags).toContainEqual({ property: "og:url", content: `${origin}/` });
    expect(tags).toContainEqual({ property: "og:image", content: `${origin}/social-card.png` });
    expect(tags).toContainEqual({ property: "og:site_name", content: "GamerGG" });
    expect(tags).toContainEqual({ property: "og:image:alt", content: "GamerGG: Dota 2 stats, heroes, and pro matches" });
    expect(tags).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
    expect(tags).toContainEqual({ name: "robots", content: "index,follow,max-image-preview:large" });
    expect(tags.filter(({ title }) => title).length).toBe(1);
    expect(tags.filter(({ name, property }) => name === "description" || property === "og:description").length).toBe(2);
    expect(homeMeta().some(({ rel }) => rel === "canonical")).toBe(false);
    const png = readFileSync(new URL("../public/social-card.png", import.meta.url));
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });

  it("links website and page entities without publishing FAQ schema", () => {
    const graph = homeStructuredData(origin)["@graph"];
    expect(graph.map(({ "@type": type }) => type)).toEqual(["WebSite", "WebPage"]);
    expect(graph[0]).toMatchObject({ "@id": `${origin}/#website`, name: "GamerGG", potentialAction: { target: { urlTemplate: `${origin}/search?q={search_term_string}` } } });
    expect(graph[0]).not.toHaveProperty("alternateName");
    expect(graph[1]).toMatchObject({ "@id": `${origin}/#webpage`, isPartOf: { "@id": `${origin}/#website` } });
    expect(graph[1]).not.toHaveProperty("mainEntity");
  });

  it("publishes only stable sitemap URLs and an absolute sitemap in robots", () => {
    const xml = sitemapXml(origin);
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml.match(/<loc>/g)).toHaveLength(SITEMAP_PATHS.length);
    expect(xml).toContain(`<loc>${origin}/</loc>`);
    expect(xml).toContain(`<loc>${origin}/heroes/all</loc>`);
    expect(xml).not.toContain("/api/");
    expect(xml.match(/<loc>[^<]*\?/)).toBeNull();
    expect(robotsTxt(origin)).toContain("Disallow: /api/");
    expect(robotsTxt(origin)).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });
});

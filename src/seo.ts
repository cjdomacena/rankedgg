export const SITE_NAME = "GamerGG";
export const SITE_DESCRIPTION = "Explore Dota 2 stats on GamerGG: hero win rates, professional matches, player profiles, match breakdowns, and hero builds from OpenDota data.";
export const HOME_TITLE = `Dota 2 Stats, Heroes & Pro Matches | ${SITE_NAME}`;
export const SOCIAL_IMAGE = "/social-card.png";

export const SITEMAP_PATHS = [
  "/", "/heroes/all", "/heroes/trending", "/matches/public", "/matches/professional",
  "/draft", "/items", "/compare", "/teams",
] as const;

export function getSiteOrigin(value: string) {
  const url = new URL(value);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("The site URL must use HTTP or HTTPS.");
  }
  return url.origin;
}

export function homeMeta(origin?: string) {
  const root = origin ? `${origin}/` : undefined;
  const image = origin ? `${origin}${SOCIAL_IMAGE}` : undefined;
  return [
    { title: HOME_TITLE },
    { name: "description", content: SITE_DESCRIPTION },
    { name: "robots", content: "index,follow,max-image-preview:large" },
    { name: "application-name", content: SITE_NAME },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:title", content: HOME_TITLE },
    { property: "og:description", content: SITE_DESCRIPTION },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:alt", content: "GamerGG: Dota 2 stats, heroes, and pro matches" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: HOME_TITLE },
    { name: "twitter:description", content: SITE_DESCRIPTION },
    { name: "twitter:image:alt", content: "GamerGG: Dota 2 stats, heroes, and pro matches" },
    ...(root ? [
      { tagName: "link" as const, rel: "canonical", href: root },
      { property: "og:url", content: root },
    ] : []),
    ...(image ? [
      { property: "og:image", content: image },
      { name: "twitter:image", content: image },
    ] : []),
  ];
}

export function homeStructuredData(origin: string) {
  const root = `${origin}/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${root}#website`,
        url: root,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${origin}/search?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${root}#webpage`,
        url: root,
        name: HOME_TITLE,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": `${root}#website` },
        about: { "@type": "VideoGame", name: "Dota 2", sameAs: "https://www.dota2.com/" },
      },
    ],
  };
}

export function sitemapXml(origin: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITEMAP_PATHS.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}\n</urlset>\n`;
}

export function robotsTxt(origin: string) {
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /error/\n\nSitemap: ${origin}/sitemap.xml\n`;
}

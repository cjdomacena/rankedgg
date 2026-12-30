import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes";

const matchBreakdown = "components/Matches/MatchBreakdown/index.tsx";

export default [
  // server rendered and cached by the CDN
  index("pages/Home.tsx"),
  route("players/:id", "pages/Player.tsx"),
  route("draft", "pages/Draft.tsx"),
  route("items", "pages/Items.tsx"),
  route("compare", "pages/Compare.tsx"),
  route("search", "pages/Search.tsx"),
  route("robots.txt", "routes/robots.ts"),
  route("sitemap.xml", "routes/sitemap.ts"),
  route("api/team-search", "routes/team-search.ts"),
  route("guides", "routes/guide-redirect.ts", { id: "guides-redirect" }),
  ...prefix("heroes", [
    index("routes/heroes-redirect.ts"),
    route("all", "pages/AllHeroes.tsx"),
    route("trending", "pages/TrendingHeroes.tsx"),
    route(":id", "pages/HeroDetails.tsx"),
    route(":id/breakdown", "pages/HeroStat.tsx"),
    route(":id/guides", "routes/guide-redirect.ts", { id: "hero-guide-redirect" }),
  ]),
  // data is fetched in the browser
  layout("routes/client-layout.tsx", [
    route("players", "pages/PlayerSearch.tsx"),
    route("matches/public", "pages/PublicMatches.tsx"),
    route("matches/professional", "pages/ProMatches.tsx"),
    route("matches", "pages/Match.tsx", [
      route("professional/:id", matchBreakdown, { id: "professional-match" }),
      route("public/:id", matchBreakdown, { id: "public-match" }),
      route(":id", matchBreakdown, { id: "match" }),
      route("*", "routes/match-not-found.tsx"),
    ]),
    route("teams", "pages/Teams.tsx"),
    route("teams/:id", "pages/Team.tsx"),
    route("error/:message", "pages/404.tsx", { id: "error" }),
    route("*", "pages/404.tsx", { id: "not-found" }),
  ]),
] satisfies RouteConfig;

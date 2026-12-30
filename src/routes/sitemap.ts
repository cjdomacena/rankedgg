import { sitemapXml } from "../seo";
import { siteOrigin } from "../seo.server";
import type { Route } from "./+types/sitemap";

export const loader = ({ request }: Route.LoaderArgs) => new Response(sitemapXml(siteOrigin(request)), {
  headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
});

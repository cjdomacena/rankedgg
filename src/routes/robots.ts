import { robotsTxt } from "../seo";
import { siteOrigin } from "../seo.server";
import type { Route } from "./+types/robots";

export const loader = ({ request }: Route.LoaderArgs) => new Response(robotsTxt(siteOrigin(request)), {
  headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
});

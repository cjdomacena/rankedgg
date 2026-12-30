import { getSiteOrigin } from "./seo";

export const siteOrigin = (request: Request) => getSiteOrigin(process.env.SITE_URL || process.env.URL || request.url);

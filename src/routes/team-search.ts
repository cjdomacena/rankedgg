import { searchTeams } from "../api/team-search.server";
import type { Route } from "./+types/team-search";

export const loader = async ({ request }: Route.LoaderArgs) => {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 && !/^\d$/.test(query)) return Response.json([], { headers: { "Cache-Control": "no-store" } });
  try {
    const teams = await searchTeams(query);
    return Response.json(teams, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch (error) {
    console.warn("OpenDota team search unavailable:", error);
    return Response.json({ error: "Team search is unavailable right now." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
};

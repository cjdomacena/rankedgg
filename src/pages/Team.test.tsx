import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, useGetTeamMatches } from "../api";
import type { TPlayers, TTeam, TTeamMatches } from "../types";
import { TeamDetail } from "./Team";
import TeamMatches from "./TeamMatches";

vi.mock("../api", async (importOriginal) => ({ ...await importOriginal<typeof import("../api")>(), useGetTeamMatches: vi.fn() }));
vi.mock("react-router", async (importOriginal) => ({ ...await importOriginal<typeof import("react-router")>(), Navigate: ({ to }: { to: string }) => <div data-redirect={to} /> }));

const team: TTeam = { team_id: 42, name: "Team Example", tag: "EX", rating: 1234.6, wins: 3, losses: 1, last_match_time: 0, logo_url: "" };
const player = (account_id: number | null, name: string | null, is_current_team_member: boolean): TPlayers => ({ account_id, name, is_current_team_member, wins: 2, games_played: 4 });
const match = (match_id: number, start_time: number, radiant = true, radiant_win = true): TTeamMatches => ({ match_id, start_time, radiant, radiant_win, duration: 1200, leagueid: 1, league_name: "Example League", cluster: 1, opposing_team_id: 99, opposing_team_name: "Opponent", opposing_team_logo: "" });
const query = (data: unknown = []) => ({ data, status: "success", error: null });
const render = (element: React.ReactNode) => renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>);
const detail = (overrides: Partial<React.ComponentProps<typeof TeamDetail>> = {}) => render(<TeamDetail id={42} team={query(team)} players={query([])} heroes={query([])} {...overrides} />);

beforeEach(() => vi.mocked(useGetTeamMatches).mockReturnValue({ data: [], status: "success", error: null } as unknown as ReturnType<typeof useGetTeamMatches>));

describe("team detail", () => {
  it("renders a responsive header, stats, roster and working detail routes", () => {
    const html = detail({ players: query([player(1, "Active", true), player(2, "Former", false), player(null, null, true)]), heroes: query([{ hero_id: 1, wins: 3, games_played: 5 }]) });
    expect(html).toContain("Team Example");
    expect(html).toContain("1,235");
    expect(html).toContain("75.0%");
    expect(html).toContain("No recent match recorded");
    expect(html).toContain('href="/teams"');
    expect(html).toContain('href="/players/1"');
    expect(html).toContain('href="/players/2"');
    expect(html).toContain("Name not available");
    expect(html).toContain("Anti-Mage");
    expect(html).toContain("60.0%");
    expect(html).toContain("Minimum wins");
    expect(html).toContain("Minimum games");
    expect(html).toContain("No matches found in the last 1 month.");
  });

  it("does not redirect for empty auxiliary data or auxiliary 404s", () => {
    const html = detail({ players: query(null), heroes: query({ error: "Not found" }) });
    expect(html).not.toContain("data-redirect");
    expect(html).toContain("No active players are listed");
    expect(html).toContain("No former players are listed");
    expect(html).toContain("No hero stats are available");
    const missing = detail({ players: { error: new ApiError(404), status: "error" }, heroes: { error: new ApiError(404), status: "error" } });
    expect(missing).not.toContain("data-redirect");
    expect(missing).toContain("No hero stats are available");
  });

  it("redirects only when the main team is missing", () => {
    for (const value of [null, [], {}, { error: "Not found" }]) {
      expect(detail({ team: query(value) })).toContain('data-redirect="/error/team-not-found"');
    }
    expect(detail({ team: { error: new ApiError(404), status: "error" } })).toContain('data-redirect="/error/team-not-found"');
  });

  it("shows distinct loading and error states and permits retry", () => {
    const pending = detail({ team: { status: "pending" }, players: { status: "pending" }, heroes: { status: "pending" } });
    expect(pending).toContain('aria-label="Loading team"');
    expect(pending).not.toContain("data-redirect");
    const mainError = detail({ team: { error: new Error("offline"), status: "error", refetch: vi.fn() } });
    expect(mainError).toContain("Couldn’t load this team");
    expect(mainError).toContain("Try again");
    expect(mainError).not.toContain("data-redirect");
    const auxLoading = detail({ players: { status: "pending" }, heroes: { status: "pending" } });
    expect(auxLoading).toContain('aria-label="Loading roster"');
    expect(auxLoading).toContain('aria-label="Loading hero stats"');
    const auxError = detail({ players: { error: new Error("offline"), status: "error", refetch: vi.fn() }, heroes: { error: new Error("offline"), status: "error", refetch: vi.fn() } });
    expect(auxError).toContain("Couldn’t load the roster");
    expect(auxError).toContain("Couldn’t load hero stats");
    expect(auxError).not.toContain("data-redirect");
  });
});

describe("team matches", () => {
  it("filters by interval and preserves match and opponent routes", () => {
    const now = Math.floor(Date.now() / 1000);
    vi.mocked(useGetTeamMatches).mockReturnValue({ data: [match(1, now - 20 * 86400), match(2, now - 45 * 86400, false, true)], status: "success", error: null } as unknown as ReturnType<typeof useGetTeamMatches>);
    const recent = render(<TeamMatches id={42} interval={1} />);
    expect(recent).toContain('href="/matches/professional/1"');
    expect(recent).toContain('href="/teams/99"');
    expect(recent).toContain("Victory");
    expect(recent).not.toContain("/matches/professional/2");
    const older = render(<TeamMatches id={42} interval={2} />);
    expect(older).toContain('href="/matches/professional/2"');
    expect(older).toContain("Defeat");
  });

  it("distinguishes empty, pending and failed matches", () => {
    vi.mocked(useGetTeamMatches).mockReturnValue({ data: null, status: "success", error: null } as unknown as ReturnType<typeof useGetTeamMatches>);
    expect(render(<TeamMatches id={42} interval={2} />)).toContain("No matches found in the last 2 months.");
    vi.mocked(useGetTeamMatches).mockReturnValue({ data: undefined, status: "pending" } as unknown as ReturnType<typeof useGetTeamMatches>);
    expect(render(<TeamMatches id={42} interval={1} />)).toContain('aria-label="Loading matches"');
    vi.mocked(useGetTeamMatches).mockReturnValue({ data: undefined, error: new ApiError(404), status: "error" } as unknown as ReturnType<typeof useGetTeamMatches>);
    expect(render(<TeamMatches id={42} interval={1} />)).toContain("No matches found");
    vi.mocked(useGetTeamMatches).mockReturnValue({ data: undefined, error: new Error("offline"), status: "error", refetch: vi.fn() } as unknown as ReturnType<typeof useGetTeamMatches>);
    expect(render(<TeamMatches id={42} interval={1} />)).toContain("Couldn’t load matches");
  });
});

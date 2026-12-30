import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import TeamCard from "./TeamCard";

const team = { team_id: 1, name: "Team Yandex", tag: "TY", rating: 1604.52, wins: 3, losses: 1, last_match_time: 0, logo_url: "" };

describe("team cards", () => {
  it("renders a ranked row with formatted stats and a team link", () => {
    const html = renderToStaticMarkup(<MemoryRouter><TeamCard team={team} index={1} variant="row" /></MemoryRouter>);
    expect(html).toContain('href="/teams/1"');
    expect(html).toContain("#1");
    expect(html).toContain("Team Yandex");
    expect(html).toContain("1,605");
    expect(html).toContain("75.0%");
  });

  it("supports the detail page card without a ranking badge", () => {
    const html = renderToStaticMarkup(<MemoryRouter><TeamCard team={team} /></MemoryRouter>);
    expect(html).toContain("Win rate");
    expect(html).not.toContain("#1");
  });
});

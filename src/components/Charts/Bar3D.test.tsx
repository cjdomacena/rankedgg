import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Bar3D, { getBar3DHeight } from "./Bar3D";

describe("3D bars", () => {
  it("scales values, preserves zeros, and never renders negative or missing heights", () => {
    expect(getBar3DHeight(25, 100)).toBe(26.25);
    expect(getBar3DHeight(150, 100)).toBe(105);
    expect(getBar3DHeight(0, 100)).toBe(0);
    expect(getBar3DHeight(-5, 100)).toBe(0);
    expect(getBar3DHeight(null, 100)).toBe(0);
    expect(getBar3DHeight(25, 0)).toBe(0);
  });

  it("renders a server-visible chart and exact accessible labels", () => {
    const html = renderToStaticMarkup(<Bar3D title="Stats" items={[
      { id: "a", label: "Strength", value: 12_500 },
      { id: "b", label: "Agility", value: 0 },
      { id: "c", label: "Intelligence", value: null },
    ]} />);
    expect(html).toContain("<svg");
    expect(html).toContain("Strength: 12,500");
    expect(html).toContain("Agility: 0");
    expect(html).toContain("Intelligence: Unavailable");
  });
});

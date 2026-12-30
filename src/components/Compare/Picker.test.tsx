import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CompareOption } from "../../../utils/compare";
import Picker, { filterCompareOptions } from "./Picker";

const options: CompareOption[] = [
  { id: "1", name: "Anti-Mage", attribute: "agi", roles: ["Carry", "Escape"] },
  { id: "2", name: "Axe", attribute: "str", roles: ["Initiator"] },
  { id: "blink", name: "Blink Dagger", category: "artifact" },
  { id: "ward_observer", name: "Observer Ward", category: "consumable" },
];

describe("compare selector", () => {
  it("matches draft-style punctuation-insensitive names and exact IDs", () => {
    expect(filterCompareOptions(options, "anti mage")).toEqual([options[0]]);
    expect(filterCompareOptions(options, " 1 ")).toEqual([options[0]]);
    expect(filterCompareOptions(options, "not found")).toEqual([]);
  });

  it("combines search with hero roles or item categories", () => {
    expect(filterCompareOptions(options, "", "Carry")).toEqual([options[0]]);
    expect(filterCompareOptions(options, "axe", "Carry")).toEqual([]);
    expect(filterCompareOptions(options, "ward", "consumable")).toEqual([options[3]]);
    expect(filterCompareOptions(options, "ward", "artifact")).toEqual([]);
  });

  it("shows the selected option, clear action and an accessible dialog trigger", () => {
    const html = renderToStaticMarkup(<Picker kind="heroes" side="a" value="1" options={options} onChange={() => {}} />);
    expect(html).toContain('aria-label="First hero: Anti-Mage"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain("Clear hero");
    expect(html).not.toContain("Clear item");
  });
});

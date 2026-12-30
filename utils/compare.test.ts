import { describe, expect, it } from "vitest";
import { accountId, compareState, itemRows, playerRows } from "./compare";

describe("compare", () => {
  it("reads defaults and keeps an explicitly empty side", () => {
    expect(compareState(new URLSearchParams())).toMatchObject({ kind: "heroes", a: "1", b: "2", level: 1 });
    expect(compareState(new URLSearchParams("kind=players&a=&b=105248644&level=99"))).toMatchObject({ kind: "players", a: "", b: "105248644", level: 30 });
  });
  it("accepts only valid account ids", () => {
    expect(accountId("76561198065514372")).toBe("105248644");
    expect(accountId("9178889034")).toBeNull();
  });
  it("keeps unavailable data distinct from a zero value", () => {
    expect(playerRows(undefined, undefined)[0]).toMatchObject({ a: null, b: null });
    expect(itemRows({ cost: 0 } as never, undefined)[0]).toMatchObject({ a: 0, b: null });
  });
});

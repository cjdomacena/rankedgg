import { describe, expect, it } from "vitest";
import {
  calculateArmor,
  calculateAttackSpeed,
  calculateAttackSpeedInSec,
  calculateAttributeLevel,
  calculateHealth,
  calculateMana,
  calculateMinMaxDamage,
  getPrimaryGain,
} from "./index";

describe("attack speed", () => {
  it("uses the hero's base attack time", () => {
    expect(calculateAttackSpeed(105, 18)).toBe(123);
    expect(calculateAttackSpeedInSec(1.7, 18, 105)).toBe(1.38);
    expect(calculateAttackSpeedInSec(1.7, 18, 100)).toBe(1.44);
  });
});

describe("level scaling", () => {
  it("adds per-level gains and attribute bonus levels", () => {
    expect(calculateAttributeLevel(20, 1, 3)).toBe(20);
    expect(calculateAttributeLevel(20, 15, 3)).toBe(64);
    expect(calculateHealth(120, 20, 3, 15, "str")).toBe(1400);
    expect(calculateMana(75, 15, 2, 15, "int")).toBe(615);
    expect(calculateArmor(1, 18, 2, 15)).toBe("9.0");
  });
});

describe("damage", () => {
  it("adds the primary attribute", () => {
    expect(calculateMinMaxDamage(10, 10, 20, 30, 34, "str", 15, 3)).toEqual({
      min: 94,
      max: 98,
    });
  });

  it("adds 45% of all attributes for universal heroes", () => {
    const gain = getPrimaryGain("all", 2, 2, 2);
    expect(calculateMinMaxDamage(20, 20, 20, 30, 34, "all", 1, gain)).toEqual({
      min: 57,
      max: 61,
    });
  });
});

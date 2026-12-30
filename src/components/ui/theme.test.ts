import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buttonVariants } from "./button";

const css = readFileSync(new URL("../../index.css", import.meta.url), "utf8");
const root = css.slice(css.indexOf(":root {"));
const theme = css.slice(css.indexOf("@theme inline {"), css.indexOf(":root {"));
const token = (name: string) => root.match(new RegExp(`--${name}:\\s*(#[\\da-f]{6});`))?.[1] ?? "";
const rgb = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
const mix = (first: string, second: string, amount: number) => rgb(first).map((channel, index) => Math.round(channel * amount + rgb(second)[index] * (1 - amount)));
const luminance = (channels: number[]) => channels.map((channel) => channel / 255).map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4).reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
const contrast = (first: string | number[], second: string | number[]) => {
  const a = luminance(typeof first === "string" ? rgb(first) : first);
  const b = luminance(typeof second === "string" ? rgb(second) : second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

describe("Dark Green theme", () => {
  it("defines the palette as dark-first and maps semantic tokens to Tailwind", () => {
    expect(root).toContain("color-scheme: dark");
    expect(root).not.toContain(".dark");
    const expected = {
      background: "#101512", foreground: "#edf2ec", card: "#171f19", popover: "#202b23",
      primary: "#3f7957", "primary-foreground": "#f5f8f5", "accent-foreground": "#89b99b", "muted-foreground": "#929d96",
      border: "#2e3e33", input: "#6f8a79", ring: "#89b99b",
    };
    for (const [name, value] of Object.entries(expected)) expect(token(name)).toBe(value);
    for (const name of ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "destructive-foreground", "border", "input", "ring"]) {
      expect(token(name), name).not.toBe("");
      expect(theme, name).toContain(`--color-${name}: var(--${name});`);
    }
    expect(token("sidebar-primary")).toBe(token("primary"));
    expect(token("sidebar-accent-foreground")).toBe(token("accent-foreground"));
  });

  it("keeps text, selected states, and keyboard focus above WCAG thresholds", () => {
    for (const surface of ["background", "card", "popover", "secondary", "muted", "accent"]) {
      expect(contrast(token("foreground"), token(surface)), surface).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token("muted-foreground"), token(surface)), surface).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token("accent-foreground"), token(surface)), surface).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token("input"), token(surface)), surface).toBeGreaterThanOrEqual(3);
      expect(contrast(mix(token("ring"), token(surface), 0.7), token(surface)), surface).toBeGreaterThanOrEqual(3);
      expect(contrast(token("accent-foreground"), mix(token("primary"), token(surface), 0.15)), surface).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token("primary-foreground"), token("primary"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("primary-foreground"), mix(token("primary"), "#000000", 0.92))).toBeGreaterThanOrEqual(4.5);
    expect(buttonVariants()).toContain("hover:bg-[color-mix(in_oklch,var(--primary),black_8%)]");
    expect(contrast(token("destructive-foreground"), token("destructive"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("destructive"), token("popover"))).toBeGreaterThanOrEqual(4.5);
  });
});

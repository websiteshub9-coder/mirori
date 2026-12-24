import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");
const color = (name: string) => new RegExp(`--color-${name}: (#[0-9a-f]{6})`).exec(css)![1]!;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(first: string, second: string) {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

describe("small coloured text", () => {
  it.each(["turquoise-deep", "neon-deep", "secondary-text"])("%s is readable on every light background", (name) => {
    for (const background of ["white", "soft-white", "pale-blue"]) {
      expect(contrast(color(name), color(background))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("champagne is readable on cream and on navy", () => {
    expect(contrast(color("champagne-deep"), color("cream"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color("secondary-text"), color("cream"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color("champagne"), color("navy-950"))).toBeGreaterThanOrEqual(4.5);
  });
});

it("never puts white text on the turquoise button gradient", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
  const white = files.filter((file) =>
    /bg-cta-gradient[^"]*text-white/.test(readFileSync(`src/${file}`, "utf8")),
  );
  expect(white.filter((file) => !file.includes("__tests__"))).toEqual([]);
});

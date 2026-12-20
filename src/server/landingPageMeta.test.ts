import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import { fillLandingPageMeta } from "./landingPageMeta";

const template = readFileSync(resolve(__dirname, "../index.html"), "utf-8");
const pageUrl = "https://www.johnsy.com/progression/";
const imageUrl = "https://www.johnsy.com/progression/assets/screenshot.png";

function metaContent(html: string, attribute: string, name: string): string {
  const pattern = new RegExp(
    `<meta\\s+${attribute}="${name}"\\s+content="([^"]*)"`,
    "s"
  );
  return pattern.exec(html)?.[1] ?? "";
}

describe("fillLandingPageMeta", () => {
  const html = fillLandingPageMeta(template, pageUrl, imageUrl);

  it("points the canonical link at the landing page", () => {
    expect(html).toContain(`<link rel="canonical" href="${pageUrl}" />`);
  });

  it("fills the Open Graph and Twitter URLs and images", () => {
    expect(metaContent(html, "property", "og:url")).toBe(pageUrl);
    expect(metaContent(html, "property", "og:image")).toBe(imageUrl);
    expect(metaContent(html, "name", "twitter:image")).toBe(imageUrl);
  });

  it("reuses the meta description for og:description", () => {
    const description = metaContent(html, "name", "description");

    expect(description.length).toBeGreaterThan(0);
    expect(metaContent(html, "property", "og:description")).toBe(description);
  });

  it("fills the structured data URLs", () => {
    expect(html).not.toMatch(/"url":\s*""/);
    expect(html).not.toMatch(/"item":\s*""/);
    expect(html).toContain(`"url": "${pageUrl}"`);
  });

  it("leaves no empty canonical or Open Graph placeholders", () => {
    expect(html).not.toMatch(/<link rel="canonical" href=""/);
    expect(html).not.toMatch(/content=""/);
  });
});

describe("landing page meta description", () => {
  it("is 120 to 160 characters so search engines do not flag it", () => {
    const description = metaContent(template, "name", "description");

    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(160);
  });
});

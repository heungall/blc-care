import { describe, expect, it } from "vitest";
import { planWallpaper } from "./wallpaper.js";

// Approximate glyph widths; layout still measures the actual font in the browser.
const ctx = { font: "", measureText(text) { return { width: [...text].length * Number.parseFloat(this.font.split(" ")[1]) }; } };

describe("wallpaper text layout", () => {
  it("uses larger text for a short verse than a longer one", () => {
    const short = planWallpaper(ctx, { verse: "짧은 말씀", reference: "시편 1:1" });
    const long = planWallpaper(ctx, { verse: "말씀 ".repeat(100), reference: "시편 1:1" });
    expect(short.size).toBeGreaterThan(long.size);
  });
  it("keeps all text across pages for very long verses", () => {
    const verse = "말씀 ".repeat(1200);
    const reference = "시편 1:1";
    const plan = planWallpaper(ctx, { verse, reference });
    const rows = plan.pages.flat();
    expect(plan.pages.length).toBeGreaterThan(1);
    expect(rows.filter(row => row.kind === "body").map(row => row.text).join("")).toBe(verse);
    expect(rows.filter(row => row.kind === "reference").map(row => row.text).join("")).toBe(reference);
    expect(plan.pages.every(page => page.reduce((sum, row) => sum + row.height, 0) <= plan.template.height)).toBe(true);
  });
});

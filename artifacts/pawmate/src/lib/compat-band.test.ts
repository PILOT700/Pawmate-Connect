import { describe, expect, it } from "vitest";
import { compatBand } from "./compat-band";

/**
 * §2.2 rests on one promise: the same score is the same colour on every screen.
 * That holds only while every screen asks this function, and while the
 * boundaries stay where the spec put them — an off-by-one here would recolour a
 * band silently, which is exactly the kind of drift nobody notices.
 */
describe("the compatibility band", () => {
  it("puts each boundary on the side the spec says", () => {
    // 90+ shares sage with 78–89; the label is what separates them.
    expect(compatBand(90).color).toBe("var(--sage)");
    expect(compatBand(89).color).toBe("var(--sage)");
    expect(compatBand(78).color).toBe("var(--sage)");
    expect(compatBand(77).color).toBe("var(--honey)");
    expect(compatBand(65).color).toBe("var(--honey)");
    expect(compatBand(64).color).toBe("var(--stone)");
  });

  it("names every band, including the two that share a colour", () => {
    for (const score of [95, 84, 71, 40]) {
      expect(compatBand(score).labelKey).toMatch(/^compat\./);
    }
    expect(compatBand(95).labelKey).not.toBe(compatBand(84).labelKey);
  });

  it("has an answer for a score outside the range the app produces", () => {
    // The score is capped at 99 today. If that ever changes, or a stored
    // value arrives from elsewhere, neither end should fall through to
    // undefined and paint nothing.
    expect(compatBand(0).color).toBe("var(--stone)");
    expect(compatBand(100).color).toBe("var(--sage)");
    expect(compatBand(-5).color).toBe("var(--stone)");
  });

  it("uses only palette tokens, never a literal colour", () => {
    for (const score of [99, 84, 71, 40]) {
      expect(compatBand(score).color).toMatch(/^var\(--[a-z]+\)$/);
    }
  });
});

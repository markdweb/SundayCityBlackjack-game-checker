import { describe, expect, it } from "vitest";
import { recommendAction } from "./strategy";

const fullOptions = { canDouble: true, canSplit: true };

describe("recommendAction — hard totals", () => {
  it("hits hard 16 vs dealer 10", () => {
    expect(recommendAction(["10", "6"], "10", fullOptions).action).toBe("hit");
  });
  it("stands hard 16 vs dealer 6", () => {
    expect(recommendAction(["10", "6"], "6", fullOptions).action).toBe("stand");
  });
  it("doubles hard 11 vs dealer 5", () => {
    expect(recommendAction(["6", "5"], "5", fullOptions).action).toBe("double");
  });
  it("stands hard 17+", () => {
    expect(recommendAction(["10", "7"], "A", fullOptions).action).toBe("stand");
  });
});

describe("recommendAction — soft totals", () => {
  it("doubles soft 18 vs dealer 4", () => {
    expect(recommendAction(["A", "7"], "4", fullOptions).action).toBe("double");
  });
  it("stands soft 18 vs dealer 8", () => {
    expect(recommendAction(["A", "7"], "8", fullOptions).action).toBe("stand");
  });
  it("hits soft 18 vs dealer 9", () => {
    expect(recommendAction(["A", "7"], "9", fullOptions).action).toBe("hit");
  });
});

describe("recommendAction — pairs", () => {
  it("always splits Aces", () => {
    expect(recommendAction(["A", "A"], "6", fullOptions).action).toBe("split");
  });
  it("always splits 8s", () => {
    expect(recommendAction(["8", "8"], "10", fullOptions).action).toBe("split");
  });
  it("never splits 10s", () => {
    expect(recommendAction(["K", "Q"], "6", fullOptions).action).toBe("stand");
  });
  it("splits 9s vs 6 but stands vs 7", () => {
    expect(recommendAction(["9", "9"], "6", fullOptions).action).toBe("split");
    expect(recommendAction(["9", "9"], "7", fullOptions).action).toBe("stand");
  });
  it("falls back to hit when split unavailable and double unavailable", () => {
    const r = recommendAction(["8", "8"], "10", { canDouble: false, canSplit: false });
    expect(r.action).toBe("hit");
  });
});

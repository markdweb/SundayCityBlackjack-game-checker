import { describe, expect, it } from "vitest";
import { Card } from "./types";
import {
  calculateHandValue,
  canDouble,
  canSplit,
  dealerShouldHit,
  explainResult,
  isBlackjack,
  isBust,
  payoutForResult,
  resolveHand,
} from "./engine";

function card(rank: Card["rank"], suit: Card["suit"] = "spades"): Card {
  return { id: `${rank}-${suit}-${Math.random()}`, rank, suit };
}

describe("calculateHandValue", () => {
  it("sums simple hands", () => {
    expect(calculateHandValue([card("9"), card("7")]).total).toBe(16);
  });

  it("counts a single Ace as 11 when possible", () => {
    const v = calculateHandValue([card("A"), card("6")]);
    expect(v.total).toBe(17);
    expect(v.soft).toBe(true);
  });

  it("downgrades Aces to avoid busting", () => {
    const v = calculateHandValue([card("A"), card("6"), card("K")]);
    expect(v.total).toBe(17);
    expect(v.soft).toBe(false);
  });

  it("handles multiple Aces", () => {
    const v = calculateHandValue([card("A"), card("A"), card("9")]);
    expect(v.total).toBe(21);
    expect(v.soft).toBe(true);
  });
});

describe("isBust / isBlackjack", () => {
  it("detects bust", () => {
    expect(isBust(calculateHandValue([card("K"), card("Q"), card("5")]))).toBe(true);
  });

  it("detects a natural blackjack", () => {
    expect(isBlackjack([card("A"), card("K")])).toBe(true);
  });

  it("does not count 21 across 3 cards as blackjack", () => {
    expect(isBlackjack([card("7"), card("7"), card("7")])).toBe(false);
  });

  it("does not count a split 21 as a natural blackjack", () => {
    expect(isBlackjack([card("A"), card("K")], true)).toBe(false);
  });
});

describe("dealerShouldHit", () => {
  it("hits below 17", () => {
    expect(dealerShouldHit([card("9"), card("6")])).toBe(true);
  });

  it("hits soft 17", () => {
    expect(dealerShouldHit([card("A"), card("6")])).toBe(true);
  });

  it("stands on hard 17", () => {
    expect(dealerShouldHit([card("K"), card("7")])).toBe(false);
  });

  it("stands on 18+", () => {
    expect(dealerShouldHit([card("K"), card("8")])).toBe(false);
  });
});

describe("resolveHand", () => {
  const baseHand = {
    id: "h1",
    bet: 100,
    status: "stood" as const,
    isDoubled: false,
    isFromSplit: false,
    isSplitAces: false,
  };

  it("player busts -> lose", () => {
    const hand = { ...baseHand, cards: [card("K"), card("Q"), card("5")] };
    expect(resolveHand(hand, [card("9"), card("7")])).toBe("lose");
  });

  it("player blackjack beats dealer 20", () => {
    const hand = { ...baseHand, cards: [card("A"), card("K")] };
    expect(resolveHand(hand, [card("K"), card("Q")])).toBe("blackjack-win");
  });

  it("both blackjack -> push", () => {
    const hand = { ...baseHand, cards: [card("A"), card("K")] };
    expect(resolveHand(hand, [card("A"), card("Q")])).toBe("push");
  });

  it("dealer busts -> player wins", () => {
    const hand = { ...baseHand, cards: [card("9"), card("8")] };
    expect(resolveHand(hand, [card("K"), card("Q"), card("5")])).toBe("win");
  });

  it("higher total wins", () => {
    const hand = { ...baseHand, cards: [card("9"), card("9")] };
    expect(resolveHand(hand, [card("9"), card("7")])).toBe("win");
    expect(resolveHand({ ...hand, cards: [card("7"), card("8")] }, [card("9"), card("7")])).toBe(
      "lose"
    );
  });

  it("equal totals push", () => {
    const hand = { ...baseHand, cards: [card("9"), card("9")] };
    expect(resolveHand(hand, [card("K"), card("8")])).toBe("push");
  });
});

describe("explainResult", () => {
  it("explains a blackjack win", () => {
    const text = explainResult([card("A"), card("K")], [card("9"), card("7")], "blackjack-win");
    expect(text).toMatch(/Blackjack/i);
  });

  it("explains a bust loss", () => {
    const text = explainResult(
      [card("K"), card("Q"), card("5")],
      [card("9"), card("7")],
      "lose"
    );
    expect(text).toMatch(/busted/i);
  });

  it("explains a dealer-busts win", () => {
    const text = explainResult([card("9"), card("8")], [card("K"), card("Q"), card("5")], "win");
    expect(text).toMatch(/busted/i);
  });

  it("explains a push on equal totals", () => {
    const text = explainResult([card("9"), card("9")], [card("K"), card("8")], "push");
    expect(text).toMatch(/Push/i);
  });
});

describe("payoutForResult", () => {
  it("pays 3:2 on blackjack", () => {
    expect(payoutForResult("blackjack-win", 100)).toBe(150);
  });
  it("pays 1:1 on win", () => {
    expect(payoutForResult("win", 100)).toBe(100);
  });
  it("returns 0 on push", () => {
    expect(payoutForResult("push", 100)).toBe(0);
  });
  it("loses the full bet", () => {
    expect(payoutForResult("lose", 100)).toBe(-100);
  });
});

describe("canSplit / canDouble", () => {
  const baseHand = {
    id: "h1",
    bet: 100,
    status: "playing" as const,
    isDoubled: false,
    isFromSplit: false,
    isSplitAces: false,
  };

  it("allows splitting equal ranks with enough balance", () => {
    const hand = { ...baseHand, cards: [card("8"), card("8")] };
    expect(canSplit(hand, 200)).toBe(true);
    expect(canSplit(hand, 50)).toBe(false);
  });

  it("allows splitting any two 10-value cards", () => {
    const hand = { ...baseHand, cards: [card("K"), card("Q")] };
    expect(canSplit(hand, 200)).toBe(true);
  });

  it("disallows split on unequal ranks", () => {
    const hand = { ...baseHand, cards: [card("8"), card("9")] };
    expect(canSplit(hand, 200)).toBe(false);
  });

  it("allows double only on first two cards with enough balance", () => {
    const hand = { ...baseHand, cards: [card("6"), card("5")] };
    expect(canDouble(hand, 200)).toBe(true);
    expect(canDouble({ ...hand, cards: [card("6"), card("5"), card("2")] }, 200)).toBe(false);
  });
});

import { Rank } from "./types";
import { calculateHandValue, rankGroupValue, rankValue } from "./engine";

export type StrategyAction = "hit" | "stand" | "double" | "split";

export interface StrategyResult {
  action: StrategyAction;
  label: string;
  reason: string;
}

/** Dealer up-card "columns" used by standard basic strategy charts, 2-9 plus 10-group and Ace. */
function dealerColumn(rank: Rank): number {
  if (rank === "A") return 11;
  return rankGroupValue(rank) === 11 ? 11 : Math.min(rankGroupValue(rank), 10);
}

function inRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * Basic strategy for a pair (first two cards share the same rank group).
 * Assumes double-after-split is allowed, dealer hits soft 17 — standard
 * multi-deck rules, the same used by the auto-play dealer AI in this app.
 */
function pairStrategy(rank: Rank, dealerUp: number): StrategyResult | null {
  const group = rankGroupValue(rank);

  if (group === 11) {
    return { action: "split", label: "Split", reason: "Always split Aces." };
  }
  if (group === 10) {
    return { action: "stand", label: "Stand", reason: "Never split 10-value pairs — 20 is already strong." };
  }
  if (group === 9) {
    if (dealerUp === 7 || dealerUp === 10 || dealerUp === 11) {
      return { action: "stand", label: "Stand", reason: "19 stands against a strong dealer card." };
    }
    return { action: "split", label: "Split", reason: "Split 9s against weak-to-medium dealer cards." };
  }
  if (group === 8) {
    return { action: "split", label: "Split", reason: "Always split 8s — 16 is a weak hand to keep." };
  }
  if (group === 7) {
    return inRange(dealerUp, 2, 7)
      ? { action: "split", label: "Split", reason: "Split 7s against dealer 2-7." }
      : { action: "hit", label: "Hit", reason: "Dealer card too strong to split 7s." };
  }
  if (group === 6) {
    return inRange(dealerUp, 2, 6)
      ? { action: "split", label: "Split", reason: "Split 6s against dealer 2-6." }
      : { action: "hit", label: "Hit", reason: "Dealer card too strong to split 6s." };
  }
  if (group === 5) {
    // Treated as a hard 10 — never split.
    return inRange(dealerUp, 2, 9)
      ? { action: "double", label: "Double", reason: "Treat 5-5 as a hard 10 — double against 2-9." }
      : { action: "hit", label: "Hit", reason: "Treat 5-5 as a hard 10 — hit against a strong dealer card." };
  }
  if (group === 4) {
    return inRange(dealerUp, 5, 6)
      ? { action: "split", label: "Split", reason: "Split 4s only against dealer 5-6." }
      : { action: "hit", label: "Hit", reason: "Keep 4s together outside dealer 5-6." };
  }
  // 2s and 3s
  return inRange(dealerUp, 2, 7)
    ? { action: "split", label: "Split", reason: `Split ${rank}s against dealer 2-7.` }
    : { action: "hit", label: "Hit", reason: `Dealer card too strong to split ${rank}s.` };
}

function softStrategy(total: number, dealerUp: number): StrategyResult {
  // total is the soft total, e.g. Soft 18 = A + 7
  if (total >= 20) {
    return { action: "stand", label: "Stand", reason: "Soft 20+ always stands." };
  }
  if (total === 19) {
    return inRange(dealerUp, 6, 6)
      ? { action: "double", label: "Double", reason: "Soft 19 doubles only against dealer 6, otherwise stands." }
      : { action: "stand", label: "Stand", reason: "Soft 19 stands against most dealer cards." };
  }
  if (total === 18) {
    if (inRange(dealerUp, 3, 6)) {
      return { action: "double", label: "Double", reason: "Soft 18 doubles against dealer 3-6." };
    }
    if (dealerUp === 2 || dealerUp === 7 || dealerUp === 8) {
      return { action: "stand", label: "Stand", reason: "Soft 18 stands against dealer 2, 7, or 8." };
    }
    return { action: "hit", label: "Hit", reason: "Soft 18 hits against dealer 9, 10, or Ace." };
  }
  if (total === 17) {
    return inRange(dealerUp, 3, 6)
      ? { action: "double", label: "Double", reason: "Soft 17 doubles against dealer 3-6." }
      : { action: "hit", label: "Hit", reason: "Soft 17 hits outside dealer 3-6." };
  }
  if (total === 15 || total === 16) {
    return inRange(dealerUp, 4, 6)
      ? { action: "double", label: "Double", reason: `Soft ${total} doubles against dealer 4-6.` }
      : { action: "hit", label: "Hit", reason: `Soft ${total} hits outside dealer 4-6.` };
  }
  // 13, 14
  return inRange(dealerUp, 5, 6)
    ? { action: "double", label: "Double", reason: `Soft ${total} doubles against dealer 5-6.` }
    : { action: "hit", label: "Hit", reason: `Soft ${total} hits outside dealer 5-6.` };
}

function hardStrategy(total: number, dealerUp: number): StrategyResult {
  if (total >= 17) {
    return { action: "stand", label: "Stand", reason: "Hard 17+ always stands." };
  }
  if (inRange(total, 13, 16)) {
    return inRange(dealerUp, 2, 6)
      ? { action: "stand", label: "Stand", reason: `Hard ${total} stands against a weak dealer card (2-6).` }
      : { action: "hit", label: "Hit", reason: `Hard ${total} hits against dealer 7 or higher.` };
  }
  if (total === 12) {
    return inRange(dealerUp, 4, 6)
      ? { action: "stand", label: "Stand", reason: "Hard 12 stands only against dealer 4-6." }
      : { action: "hit", label: "Hit", reason: "Hard 12 hits outside dealer 4-6." };
  }
  if (total === 11) {
    return { action: "double", label: "Double", reason: "Hard 11 doubles against any dealer card." };
  }
  if (total === 10) {
    return inRange(dealerUp, 2, 9)
      ? { action: "double", label: "Double", reason: "Hard 10 doubles against dealer 2-9." }
      : { action: "hit", label: "Hit", reason: "Hard 10 hits against dealer 10 or Ace." };
  }
  if (total === 9) {
    return inRange(dealerUp, 3, 6)
      ? { action: "double", label: "Double", reason: "Hard 9 doubles against dealer 3-6." }
      : { action: "hit", label: "Hit", reason: "Hard 9 hits outside dealer 3-6." };
  }
  return { action: "hit", label: "Hit", reason: "Always hit hard 8 or below." };
}

/**
 * Recommends the basic-strategy action for any manually entered hand.
 * `ranks` is the player's current ranks (order doesn't matter), `dealerUpRank`
 * is the dealer's single visible card. `canDouble`/`canSplit` let the caller
 * restrict recommendations to what's actually legal at the table (e.g. only
 * on the first two cards).
 */
export function recommendAction(
  ranks: Rank[],
  dealerUpRank: Rank,
  options: { canDouble: boolean; canSplit: boolean }
): StrategyResult {
  const dealerUp = dealerColumn(dealerUpRank);
  const pseudoCards = ranks.map((rank) => ({ id: rank, rank, suit: "spades" as const }));
  const value = calculateHandValue(pseudoCards);

  if (ranks.length === 2 && rankGroupValue(ranks[0]!) === rankGroupValue(ranks[1]!)) {
    const pairResult = pairStrategy(ranks[0]!, dealerUp);
    if (pairResult) {
      if (pairResult.action === "split" && !options.canSplit) {
        return downgradeSplit(ranks, dealerUp, options);
      }
      if (pairResult.action === "double" && !options.canDouble) {
        return { action: "hit", label: "Hit", reason: pairResult.reason };
      }
      return pairResult;
    }
  }

  const result = value.soft ? softStrategy(value.total, dealerUp) : hardStrategy(value.total, dealerUp);

  if (result.action === "double" && !options.canDouble) {
    return { action: "hit", label: "Hit", reason: `${result.reason} (Double unavailable — treat as Hit.)` };
  }

  return result;
}

function downgradeSplit(
  ranks: Rank[],
  dealerUp: number,
  options: { canDouble: boolean }
): StrategyResult {
  const pseudoCards = ranks.map((rank) => ({ id: rank, rank, suit: "spades" as const }));
  const value = calculateHandValue(pseudoCards);
  const fallback = value.soft ? softStrategy(value.total, dealerUp) : hardStrategy(value.total, dealerUp);
  if (fallback.action === "double" && !options.canDouble) {
    return { action: "hit", label: "Hit", reason: "Split unavailable — treat as Hit." };
  }
  return { ...fallback, reason: `Split unavailable — ${fallback.reason}` };
}

export { rankValue };

import {
  BLACKJACK_PAYOUT,
  Card,
  DEALER_STANDS_ON,
  HandResult,
  HandValue,
  PlayerHand,
  Rank,
} from "./types";

/** Raw point value of a rank, treating Aces as 11 (adjusted for soft totals later). */
export function rankValue(rank: Rank): number {
  if (rank === "A") return 11;
  if (rank === "K" || rank === "Q" || rank === "J") return 10;
  return parseInt(rank, 10);
}

/**
 * Computes the best total for a set of cards, automatically counting Aces
 * as 1 or 11 to stay under/at 21 whenever possible.
 */
export function calculateHandValue(cards: Card[]): HandValue {
  let total = 0;
  let aceCount = 0;

  for (const card of cards) {
    total += rankValue(card.rank);
    if (card.rank === "A") aceCount += 1;
  }

  // Downgrade Aces from 11 to 1 as needed while over 21.
  while (total > 21 && aceCount > 0) {
    total -= 10;
    aceCount -= 1;
  }

  // "Soft" means at least one Ace is still being counted as 11.
  const soft = aceCount > 0;
  return { total, soft };
}

export function isBust(value: HandValue): boolean {
  return value.total > 21;
}

/** A "natural" blackjack: exactly two cards totaling 21, on a hand that did not come from a split. */
export function isBlackjack(cards: Card[], isFromSplit: boolean = false): boolean {
  if (isFromSplit) return false; // split hands can't make a "natural" blackjack
  if (cards.length !== 2) return false;
  return calculateHandValue(cards).total === 21;
}

export function canSplit(hand: PlayerHand, balance: number): boolean {
  if (hand.cards.length !== 2) return false;
  if (hand.status !== "playing") return false;
  const [a, b] = hand.cards;
  if (!a || !b) return false;
  const sameValue = rankGroupValue(a.rank) === rankGroupValue(b.rank);
  return sameValue && balance >= hand.bet;
}

/** Groups ranks so any two 10-value cards (10/J/Q/K) can be split together. */
export function rankGroupValue(rank: Rank): number {
  if (rank === "J" || rank === "Q" || rank === "K") return 10;
  if (rank === "A") return 11;
  return parseInt(rank, 10);
}

export function canDouble(hand: PlayerHand, balance: number): boolean {
  if (hand.cards.length !== 2) return false;
  if (hand.status !== "playing") return false;
  if (hand.isSplitAces) return false;
  return balance >= hand.bet;
}

export function canHit(hand: PlayerHand): boolean {
  if (hand.status !== "playing") return false;
  if (hand.isSplitAces && hand.cards.length >= 2) return false;
  return true;
}

export function canStand(hand: PlayerHand): boolean {
  return hand.status === "playing";
}

/** Standard casino rule: dealer hits on any total below 17, and hits on soft 17. */
export function dealerShouldHit(dealerCards: Card[]): boolean {
  const { total, soft } = calculateHandValue(dealerCards);
  if (total < DEALER_STANDS_ON) return true;
  if (total === DEALER_STANDS_ON && soft) return true; // hit soft 17
  return false;
}

/**
 * Determines the outcome of a single player hand against the final dealer hand.
 * Does not mutate anything — pure comparison.
 */
export function resolveHand(
  playerHand: PlayerHand,
  dealerCards: Card[]
): HandResult {
  const playerValue = calculateHandValue(playerHand.cards);

  if (isBust(playerValue)) return "lose";

  const playerHasBlackjack = isBlackjack(playerHand.cards, playerHand.isFromSplit);
  const dealerValue = calculateHandValue(dealerCards);
  const dealerHasBlackjack = isBlackjack(dealerCards);
  const dealerBusted = isBust(dealerValue);

  if (playerHasBlackjack && dealerHasBlackjack) return "push";
  if (playerHasBlackjack) return "blackjack-win";
  if (dealerHasBlackjack) return "lose";
  if (dealerBusted) return "win";
  if (playerValue.total > dealerValue.total) return "win";
  if (playerValue.total < dealerValue.total) return "lose";
  return "push";
}

/** Computes the net balance change (can be negative) for a resolved hand's result. */
export function payoutForResult(result: HandResult, bet: number): number {
  switch (result) {
    case "blackjack-win":
      return Math.round(bet * BLACKJACK_PAYOUT);
    case "win":
      return bet;
    case "push":
      return 0;
    case "lose":
      return -bet;
    default:
      return 0;
  }
}

export function formatHandLabel(value: HandValue): string {
  if (value.total > 21) return `${value.total} (Bust)`;
  return value.soft ? `Soft ${value.total}` : `${value.total}`;
}

/**
 * Plain-language explanation of why a resolved hand came out the way it did.
 * Pure and self-contained — takes the same inputs as resolveHand.
 */
export function explainResult(
  playerCards: Card[],
  dealerCards: Card[],
  result: HandResult,
  playerIsFromSplit: boolean = false
): string {
  const playerValue = calculateHandValue(playerCards);
  const dealerValue = calculateHandValue(dealerCards);
  const playerBJ = isBlackjack(playerCards, playerIsFromSplit);
  const dealerBJ = isBlackjack(dealerCards);
  const playerBusted = isBust(playerValue);
  const dealerBusted = isBust(dealerValue);

  switch (result) {
    case "blackjack-win":
      return `Correct — your first two cards made a natural Blackjack (Ace + 10-value = 21), which beats any dealer hand that isn't also a natural Blackjack. Blackjack pays 3:2.`;
    case "push":
      if (playerBJ && dealerBJ) {
        return `Push — both you and the dealer had a natural Blackjack, so it's a tie and your bet is simply returned.`;
      }
      return `Push — you finished with ${playerValue.total} and the dealer also finished with ${dealerValue.total}. Equal totals are a tie, so your bet is returned instead of won or lost.`;
    case "win":
      if (dealerBusted) {
        return `You win — the dealer drew to ${dealerValue.total} and busted (went over 21), so every hand still standing automatically wins.`;
      }
      return `You win — your total of ${playerValue.total} beat the dealer's ${dealerValue.total}. The higher total under 21 wins.`;
    case "lose":
      if (playerBusted) {
        return `Dealer wins — your hand went over 21 (busted at ${playerValue.total}). A bust loses immediately, even before the dealer plays.`;
      }
      if (dealerBJ && !playerBJ) {
        return `Dealer wins — the dealer had a natural Blackjack (Ace + 10-value), which beats any non-Blackjack total, including yours at ${playerValue.total}.`;
      }
      return `Dealer wins — the dealer's ${dealerValue.total} beat your ${playerValue.total}. Whoever is closer to 21 without going over takes the hand.`;
    default:
      return "";
  }
}

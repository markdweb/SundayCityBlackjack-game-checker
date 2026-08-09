/**
 * Core domain types for the Blackjack engine.
 * This is a standalone practice/simulation game — it does not connect to,
 * automate, or represent any real-money gambling platform.
 */

export type Suit = "spades" | "hearts" | "diamonds" | "clubs";

export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  /** Face-down cards (dealer hole card) are rendered but not scored on the UI until revealed. */
  faceDown?: boolean;
}

export type HandStatus =
  | "playing"
  | "stood"
  | "bust"
  | "blackjack"
  | "surrendered"
  | "doubled";

export type HandResult = "win" | "lose" | "push" | "blackjack-win";

export interface HandValue {
  /** Best total value <= 21 if possible, otherwise the minimum bust total. */
  total: number;
  /** True if an Ace is currently counted as 11. */
  soft: boolean;
}

export interface PlayerHand {
  id: string;
  cards: Card[];
  bet: number;
  status: HandStatus;
  result?: HandResult;
  /** True once this hand has taken its one allowed double-down card. */
  isDoubled: boolean;
  /** True if this hand originated from a split. */
  isFromSplit: boolean;
  /** Split Aces can only receive one card each and cannot be re-hit. */
  isSplitAces: boolean;
}

export type GamePhase =
  | "betting"
  | "dealing"
  | "player-turn"
  | "dealer-turn"
  | "round-over";

export interface RoundHistoryEntry {
  id: string;
  timestamp: number;
  bet: number;
  netChange: number;
  playerTotals: number[];
  dealerTotal: number;
  results: HandResult[];
  balanceAfter: number;
}

export interface Stats {
  handsPlayed: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
  biggestWin: number;
  currentStreak: number;
  bestStreak: number;
  netProfit: number;
}

export const STARTING_BALANCE = 10000;
export const NUMBER_OF_DECKS = 6;
export const MIN_BET = 10;
export const MAX_BET = 500;
export const DEALER_STANDS_ON = 17;
export const BLACKJACK_PAYOUT = 1.5; // 3:2

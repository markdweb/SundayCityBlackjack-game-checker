import { Card, NUMBER_OF_DECKS, Rank, Suit } from "./types";

const SUITS: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
const RANKS: Rank[] = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

let cardCounter = 0;
function nextCardId(): string {
  cardCounter += 1;
  return `card-${cardCounter}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Builds a single standard 52-card deck (unshuffled, deterministic order). */
export function createSingleDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: nextCardId(), suit, rank });
    }
  }
  return deck;
}

/** Builds a shoe of `numDecks` standard decks combined, unshuffled. */
export function createShoe(numDecks: number = NUMBER_OF_DECKS): Card[] {
  const shoe: Card[] = [];
  for (let i = 0; i < numDecks; i++) {
    shoe.push(...createSingleDeck());
  }
  return shoe;
}

/**
 * Fisher-Yates shuffle. Pure — returns a new array, does not mutate input.
 * Accepts an optional RNG for deterministic testing.
 */
export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i]!;
    result[i] = result[j]!;
    result[j] = tmp;
  }
  return result;
}

/** Convenience: build and shuffle a fresh shoe in one call. */
export function createShuffledShoe(
  numDecks: number = NUMBER_OF_DECKS,
  rng: () => number = Math.random
): Card[] {
  return shuffle(createShoe(numDecks), rng);
}

/**
 * Draws `count` cards from the top of the deck.
 * Returns the drawn cards and the remaining deck (does not mutate input).
 */
export function draw(
  deck: Card[],
  count: number = 1
): { drawn: Card[]; remaining: Card[] } {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
}

/** Whether the shoe is low enough that a reshuffle should happen before the next round. */
export function needsReshuffle(deck: Card[], numDecks: number = NUMBER_OF_DECKS): boolean {
  const totalCards = numDecks * 52;
  return deck.length < totalCards * 0.2;
}

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createShuffledShoe, draw, needsReshuffle } from "@/lib/blackjack/deck";
import {
  calculateHandValue,
  canDouble as engineCanDouble,
  canHit as engineCanHit,
  canSplit as engineCanSplit,
  canStand as engineCanStand,
  dealerShouldHit,
  isBlackjack,
  isBust,
  payoutForResult,
  resolveHand,
} from "@/lib/blackjack/engine";
import {
  Card,
  GamePhase,
  MAX_BET,
  MIN_BET,
  NUMBER_OF_DECKS,
  PlayerHand,
  RoundHistoryEntry,
  STARTING_BALANCE,
  Stats,
} from "@/lib/blackjack/types";
import { playSound } from "@/lib/sound";
import { useSettingsStore } from "@/store/settingsStore";

const INITIAL_STATS: Stats = {
  handsPlayed: 0,
  wins: 0,
  losses: 0,
  pushes: 0,
  blackjacks: 0,
  biggestWin: 0,
  currentStreak: 0,
  bestStreak: 0,
  netProfit: 0,
};

let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

function emptyHand(bet: number, opts: Partial<PlayerHand> = {}): PlayerHand {
  return {
    id: nextId("hand"),
    cards: [],
    bet,
    status: "playing",
    isDoubled: false,
    isFromSplit: false,
    isSplitAces: false,
    ...opts,
  };
}

interface GameState {
  deck: Card[];
  balance: number;
  currentBet: number;
  phase: GamePhase;
  playerHands: PlayerHand[];
  activeHandIndex: number;
  dealerCards: Card[];
  dealerRevealed: boolean;
  message: string;
  history: RoundHistoryEntry[];
  stats: Stats;
  isDealerPlaying: boolean;

  // Betting
  addToBet: (amount: number) => void;
  clearBet: () => void;
  maxBet: () => void;
  repeatLastBet: () => void;

  // Round flow
  dealRound: () => void;
  hit: () => void;
  stand: () => void;
  doubleDown: () => void;
  split: () => void;
  advanceDealerAndResolve: () => Promise<void>;
  newRound: () => void;
  resetGame: () => void;

  // Derived helpers exposed for UI convenience
  activeHand: () => PlayerHand | undefined;
}

function drawFromDeck(get: () => GameState, set: (fn: (s: GameState) => Partial<GameState>) => void, count: number): Card[] {
  const state = get();
  let deck = state.deck;
  if (needsReshuffle(deck)) {
    deck = createShuffledShoe(NUMBER_OF_DECKS);
  }
  const { drawn, remaining } = draw(deck, count);
  set(() => ({ deck: remaining }));
  return drawn;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      deck: createShuffledShoe(NUMBER_OF_DECKS),
      balance: STARTING_BALANCE,
      currentBet: 0,
      phase: "betting",
      playerHands: [],
      activeHandIndex: 0,
      dealerCards: [],
      dealerRevealed: false,
      message: "Place your bet to begin.",
      history: [],
      stats: INITIAL_STATS,
      isDealerPlaying: false,

      addToBet: (amount) => {
        const { phase, balance, currentBet } = get();
        if (phase !== "betting") return;
        const next = Math.min(currentBet + amount, Math.min(MAX_BET, balance));
        if (next === currentBet) {
          playSound("error", useSettingsStore.getState().soundEnabled);
          return;
        }
        set({ currentBet: next });
        playSound("chip", useSettingsStore.getState().soundEnabled);
      },

      clearBet: () => {
        if (get().phase !== "betting") return;
        set({ currentBet: 0 });
        playSound("click", useSettingsStore.getState().soundEnabled);
      },

      maxBet: () => {
        const { phase, balance } = get();
        if (phase !== "betting") return;
        set({ currentBet: Math.min(MAX_BET, balance) });
        playSound("chip", useSettingsStore.getState().soundEnabled);
      },

      repeatLastBet: () => {
        const { phase, balance, history } = get();
        if (phase !== "betting") return;
        const last = history[0];
        if (!last) return;
        set({ currentBet: Math.min(last.bet, Math.min(MAX_BET, balance)) });
      },

      dealRound: () => {
        const { phase, currentBet, balance } = get();
        if (phase !== "betting") return;
        if (currentBet < MIN_BET || currentBet > balance) {
          playSound("error", useSettingsStore.getState().soundEnabled);
          return;
        }

        set((s) => ({
          balance: s.balance - currentBet,
          phase: "dealing",
          dealerRevealed: false,
          message: "Dealing...",
        }));

        const playerHand = emptyHand(currentBet);
        const dealerCards: Card[] = [];

        const p1 = drawFromDeck(get, set, 1);
        const d1 = drawFromDeck(get, set, 1);
        const p2 = drawFromDeck(get, set, 1);
        const d2 = drawFromDeck(get, set, 1);

        playerHand.cards = [...p1, ...p2];
        dealerCards.push(...d1, { ...d2[0]!, faceDown: true });

        const playerBJ = isBlackjack(playerHand.cards);
        if (playerBJ) playerHand.status = "blackjack";

        set({
          playerHands: [playerHand],
          activeHandIndex: 0,
          dealerCards,
          phase: "player-turn",
          message: playerBJ ? "Blackjack!" : "Your move.",
        });

        playSound("cardDeal", useSettingsStore.getState().soundEnabled);

        if (playerBJ) {
          // Player has a natural blackjack — skip straight to dealer reveal & payout.
          setTimeout(() => void get().advanceDealerAndResolve(), 500);
        }
      },

      activeHand: () => {
        const { playerHands, activeHandIndex } = get();
        return playerHands[activeHandIndex];
      },

      hit: () => {
        const { phase, playerHands, activeHandIndex } = get();
        if (phase !== "player-turn") return;
        const hand = playerHands[activeHandIndex];
        if (!hand || !engineCanHit(hand)) return;

        const [newCard] = drawFromDeck(get, set, 1);
        const updatedCards = [...hand.cards, newCard!];
        const value = calculateHandValue(updatedCards);

        const updatedHand: PlayerHand = {
          ...hand,
          cards: updatedCards,
          status: isBust(value) ? "bust" : hand.status,
        };

        const hands = [...playerHands];
        hands[activeHandIndex] = updatedHand;
        set({ playerHands: hands });
        playSound("cardDeal", useSettingsStore.getState().soundEnabled);

        if (updatedHand.status === "bust") {
          get().stand();
        } else if (value.total === 21) {
          get().stand();
        }
      },

      stand: () => {
        const { phase, playerHands, activeHandIndex } = get();
        if (phase !== "player-turn") return;
        const hand = playerHands[activeHandIndex];
        if (!hand) return;

        const hands = [...playerHands];
        if (hand.status === "playing") {
          hands[activeHandIndex] = { ...hand, status: "stood" };
          set({ playerHands: hands });
        }

        const nextIndex = hands.findIndex(
          (h, i) => i > activeHandIndex && h.status === "playing"
        );

        if (nextIndex !== -1) {
          set({ activeHandIndex: nextIndex, message: `Playing hand ${nextIndex + 1}.` });
          return;
        }

        // No more hands to play — move to dealer turn.
        void get().advanceDealerAndResolve();
      },

      doubleDown: () => {
        const { phase, playerHands, activeHandIndex, balance } = get();
        if (phase !== "player-turn") return;
        const hand = playerHands[activeHandIndex];
        if (!hand || !engineCanDouble(hand, balance)) return;

        const [newCard] = drawFromDeck(get, set, 1);
        const updatedCards = [...hand.cards, newCard!];
        const value = calculateHandValue(updatedCards);

        const updatedHand: PlayerHand = {
          ...hand,
          cards: updatedCards,
          bet: hand.bet * 2,
          isDoubled: true,
          status: isBust(value) ? "bust" : "doubled",
        };

        const hands = [...playerHands];
        hands[activeHandIndex] = updatedHand;
        set((s) => ({ playerHands: hands, balance: s.balance - hand.bet }));
        playSound("cardDeal", useSettingsStore.getState().soundEnabled);

        get().stand();
      },

      split: () => {
        const { phase, playerHands, activeHandIndex, balance } = get();
        if (phase !== "player-turn") return;
        const hand = playerHands[activeHandIndex];
        if (!hand || !engineCanSplit(hand, balance)) return;

        const [cardA, cardB] = hand.cards;
        const isAces = cardA!.rank === "A";

        const [drawA] = drawFromDeck(get, set, 1);
        const [drawB] = drawFromDeck(get, set, 1);

        const handA: PlayerHand = {
          ...emptyHand(hand.bet, {
            cards: [cardA!, drawA!],
            isFromSplit: true,
            isSplitAces: isAces,
          }),
        };
        const handB: PlayerHand = {
          ...emptyHand(hand.bet, {
            cards: [cardB!, drawB!],
            isFromSplit: true,
            isSplitAces: isAces,
          }),
        };

        // Split Aces get exactly one card each and then automatically stand.
        if (isAces) {
          handA.status = "stood";
          handB.status = "stood";
        }

        const hands = [...playerHands];
        hands.splice(activeHandIndex, 1, handA, handB);

        set((s) => ({
          playerHands: hands,
          balance: s.balance - hand.bet,
          message: "Hand split.",
        }));
        playSound("chip", useSettingsStore.getState().soundEnabled);

        if (isAces) {
          get().stand();
        }
      },

      advanceDealerAndResolve: async () => {
        const settings = useSettingsStore.getState();
        set({ isDealerPlaying: true, phase: "dealer-turn" });

        // Reveal hole card.
        await new Promise((r) => setTimeout(r, 400));
        set((s) => ({
          dealerCards: s.dealerCards.map((c) => ({ ...c, faceDown: false })),
          dealerRevealed: true,
        }));
        playSound("cardFlip", settings.soundEnabled);
        await new Promise((r) => setTimeout(r, 350));

        const { playerHands } = get();
        const allBust = playerHands.every((h) => h.status === "bust");
        const allBlackjackOrBust = playerHands.every(
          (h) => h.status === "blackjack" || h.status === "bust"
        );

        // Dealer only draws further cards if at least one player hand is still live
        // and not an automatic-resolve blackjack-only scenario.
        if (!allBust) {
          let cards = get().dealerCards;
          while (dealerShouldHit(cards) && !allBlackjackOrBust) {
            const [newCard] = drawFromDeck(get, set, 1);
            cards = [...get().dealerCards, newCard!];
            set({ dealerCards: cards });
            playSound("cardDeal", settings.soundEnabled);
            await new Promise((r) => setTimeout(r, 550));
          }
        }

        const finalDealerCards = get().dealerCards;
        const results = playerHands.map((h) => resolveHand(h, finalDealerCards));

        const resolvedHands = playerHands.map((h, i) => ({ ...h, result: results[i] }));
        let totalPayout = 0; // total credited back to balance (stake + profit, 0 on loss)
        let totalWinnings = 0; // net profit/loss across all hands this round
        for (let i = 0; i < resolvedHands.length; i++) {
          const h = resolvedHands[i]!;
          const change = payoutForResult(results[i]!, h.bet);
          totalPayout += h.bet + change; // stake back + profit (change is negative on a loss, cancelling the stake)
          totalWinnings += change;
        }

        const netChange = totalWinnings;
        const newBalance = get().balance + totalPayout;

        const dealerValue = calculateHandValue(finalDealerCards);

        const stats = get().stats;
        const wins = results.filter((r) => r === "win" || r === "blackjack-win").length;
        const losses = results.filter((r) => r === "lose").length;
        const pushes = results.filter((r) => r === "push").length;
        const blackjacks = results.filter((r) => r === "blackjack-win").length;
        const streakDelta = wins > 0 && losses === 0 ? 1 : 0;
        const newStreak = losses > 0 ? 0 : stats.currentStreak + streakDelta;

        const newStats: Stats = {
          handsPlayed: stats.handsPlayed + resolvedHands.length,
          wins: stats.wins + wins,
          losses: stats.losses + losses,
          pushes: stats.pushes + pushes,
          blackjacks: stats.blackjacks + blackjacks,
          biggestWin: Math.max(stats.biggestWin, ...resolvedHands.map((h, i) => Math.max(payoutForResult(results[i]!, h.bet), 0))),
          currentStreak: newStreak,
          bestStreak: Math.max(stats.bestStreak, newStreak),
          netProfit: stats.netProfit + netChange,
        };

        const historyEntry: RoundHistoryEntry = {
          id: nextId("round"),
          timestamp: Date.now(),
          bet: resolvedHands.reduce((sum, h) => sum + h.bet, 0),
          netChange,
          playerTotals: resolvedHands.map((h) => calculateHandValue(h.cards).total),
          dealerTotal: dealerValue.total,
          results,
          balanceAfter: newBalance,
        };

        const summaryMessage = summarizeResults(results);

        set((s) => ({
          playerHands: resolvedHands,
          balance: newBalance,
          phase: "round-over",
          isDealerPlaying: false,
          message: summaryMessage,
          stats: newStats,
          history: [historyEntry, ...s.history].slice(0, 100),
        }));

        if (results.includes("blackjack-win")) playSound("blackjack", settings.soundEnabled);
        else if (netChange > 0) playSound("win", settings.soundEnabled);
        else if (netChange < 0) playSound("lose", settings.soundEnabled);
        else playSound("push", settings.soundEnabled);
      },

      newRound: () => {
        set({
          playerHands: [],
          activeHandIndex: 0,
          dealerCards: [],
          dealerRevealed: false,
          phase: "betting",
          currentBet: 0,
          message:
            get().balance < MIN_BET
              ? "You're out of chips. Reset the game to keep practicing."
              : "Place your bet to begin.",
        });
      },

      resetGame: () => {
        set({
          deck: createShuffledShoe(NUMBER_OF_DECKS),
          balance: STARTING_BALANCE,
          currentBet: 0,
          phase: "betting",
          playerHands: [],
          activeHandIndex: 0,
          dealerCards: [],
          dealerRevealed: false,
          message: "Place your bet to begin.",
          history: [],
          stats: INITIAL_STATS,
          isDealerPlaying: false,
        });
      },
    }),
    {
      name: "bj-game-state",
      partialize: (s) => ({
        balance: s.balance,
        history: s.history,
        stats: s.stats,
      }),
    }
  )
);

function summarizeResults(results: string[]): string {
  if (results.length === 1) {
    switch (results[0]) {
      case "blackjack-win":
        return "Blackjack! You win 3:2.";
      case "win":
        return "You win!";
      case "lose":
        return "Dealer wins.";
      case "push":
        return "Push — bet returned.";
      default:
        return "Round over.";
    }
  }
  const wins = results.filter((r) => r === "win" || r === "blackjack-win").length;
  const losses = results.filter((r) => r === "lose").length;
  const pushes = results.filter((r) => r === "push").length;
  return `${wins} won, ${losses} lost, ${pushes} pushed.`;
}

// Re-export engine capability checks bound to store types for UI convenience.
export const canHit = engineCanHit;
export const canStand = engineCanStand;
export const canDoubleDown = engineCanDouble;
export const canSplitHand = engineCanSplit;

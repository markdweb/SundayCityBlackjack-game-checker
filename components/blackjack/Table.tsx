"use client";

import { AnimatePresence, motion } from "framer-motion";
import { HandDisplay } from "./HandDisplay";
import { BettingPanel } from "./BettingPanel";
import { ActionButtons } from "./ActionButtons";
import { MessageBanner } from "./MessageBanner";
import { useGameStore } from "@/store/gameStore";
import { HandResult } from "@/lib/blackjack/types";
import { explainResult } from "@/lib/blackjack/engine";

const RESULT_LABEL: Record<HandResult, string> = {
  "blackjack-win": "Blackjack",
  win: "Win",
  lose: "Lose",
  push: "Push",
};

const RESULT_TONE: Record<HandResult, "win" | "lose" | "push"> = {
  "blackjack-win": "win",
  win: "win",
  lose: "lose",
  push: "push",
};

export function Table() {
  const phase = useGameStore((s) => s.phase);
  const dealerCards = useGameStore((s) => s.dealerCards);
  const playerHands = useGameStore((s) => s.playerHands);
  const activeHandIndex = useGameStore((s) => s.activeHandIndex);

  const showTable = phase !== "betting";

  return (
    <div className="relative flex flex-1 flex-col items-center justify-between gap-4 overflow-hidden px-3 py-4 sm:px-6">
      {/* Ambient felt table backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center_top,_theme(colors.felt.700)_0%,_theme(colors.felt.900)_45%,_theme(colors.ink.950)_100%)] opacity-90"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[38%] -z-10 h-[70%] w-[92%] -translate-x-1/2 rounded-[50%] border border-gold-500/10"
      />

      <MessageBanner />

      <div className="flex w-full flex-1 flex-col items-center justify-center gap-6">
        <AnimatePresence>
          {showTable && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-1"
            >
              <HandDisplay cards={dealerCards} label="Dealer" size="md" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showTable && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap items-start justify-center gap-2"
            >
              {playerHands.map((hand, i) => (
                <HandDisplay
                  key={hand.id}
                  cards={hand.cards}
                  bet={hand.bet}
                  label={playerHands.length > 1 ? `Hand ${i + 1}` : "You"}
                  isActive={phase === "player-turn" && i === activeHandIndex}
                  resultBadge={hand.result ? RESULT_LABEL[hand.result] : hand.status === "bust" ? "Bust" : null}
                  resultTone={hand.result ? RESULT_TONE[hand.result] : hand.status === "bust" ? "lose" : null}
                  explanation={
                    phase === "round-over" && hand.result
                      ? explainResult(hand.cards, dealerCards, hand.result, hand.isFromSplit)
                      : null
                  }
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex w-full flex-col items-center gap-3 pb-2">
        <ActionButtons />
        <BettingPanel />
      </div>
    </div>
  );
}

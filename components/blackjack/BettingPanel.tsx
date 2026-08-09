"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Chip } from "./Chip";
import { useGameStore } from "@/store/gameStore";
import { MAX_BET, MIN_BET } from "@/lib/blackjack/types";
import { formatCurrency } from "@/lib/utils";

const CHIP_VALUES = [10, 25, 50, 100, 500];

export function BettingPanel() {
  const phase = useGameStore((s) => s.phase);
  const balance = useGameStore((s) => s.balance);
  const currentBet = useGameStore((s) => s.currentBet);
  const history = useGameStore((s) => s.history);
  const addToBet = useGameStore((s) => s.addToBet);
  const clearBet = useGameStore((s) => s.clearBet);
  const maxBet = useGameStore((s) => s.maxBet);
  const repeatLastBet = useGameStore((s) => s.repeatLastBet);
  const dealRound = useGameStore((s) => s.dealRound);

  if (phase !== "betting") return null;

  const isBroke = balance < MIN_BET;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      className="flex w-full flex-col items-center gap-4 rounded-2xl border border-white/10 bg-ink-900/80 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="text-xs uppercase tracking-[0.2em] text-white/40">Current Bet</span>
        <span className="font-display text-2xl font-bold text-gold-400 tabular-nums">
          {formatCurrency(currentBet)}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {CHIP_VALUES.map((value) => (
          <Chip
            key={value}
            value={value}
            onClick={() => addToBet(value)}
            disabled={isBroke || currentBet + value > balance || currentBet + value > MAX_BET}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" size="sm" onClick={clearBet} disabled={currentBet === 0}>
          Clear
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={repeatLastBet}
          disabled={!history[0] || isBroke}
        >
          Rebet {history[0] ? formatCurrency(history[0].bet) : ""}
        </Button>
        <Button variant="outline" size="sm" onClick={maxBet} disabled={isBroke}>
          Max
        </Button>
      </div>

      <Button
        variant="gold"
        size="lg"
        className="w-full max-w-xs"
        onClick={dealRound}
        disabled={currentBet < MIN_BET || currentBet > balance}
      >
        {isBroke ? "Out of chips" : `Deal — ${formatCurrency(currentBet)}`}
      </Button>

      {isBroke && (
        <p className="text-center text-xs text-crimson-400">
          Your balance is below the table minimum ({formatCurrency(MIN_BET)}). Use &ldquo;Reset
          Game&rdquo; in the menu to start fresh.
        </p>
      )}
    </motion.div>
  );
}

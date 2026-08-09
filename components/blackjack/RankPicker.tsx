"use client";

import { motion } from "framer-motion";
import { Rank } from "@/lib/blackjack/types";
import { cn } from "@/lib/utils";

const RANKS: Rank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

interface RankPickerProps {
  onPick: (rank: Rank) => void;
  disabled?: boolean;
  tone?: "cyan" | "gold";
}

export function RankPicker({ onPick, disabled, tone = "cyan" }: RankPickerProps) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      {RANKS.map((rank) => (
        <motion.button
          key={rank}
          type="button"
          disabled={disabled}
          whileTap={{ scale: 0.88 }}
          onClick={() => onPick(rank)}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-colors disabled:opacity-30 disabled:pointer-events-none",
            tone === "cyan"
              ? "border-cyan-500/30 bg-cyan-500/5 text-cyan-300 hover:bg-cyan-500/15 hover:border-cyan-400/60"
              : "border-gold-500/30 bg-gold-500/5 text-gold-300 hover:bg-gold-500/15 hover:border-gold-400/60"
          )}
        >
          {rank}
        </motion.button>
      ))}
    </div>
  );
}

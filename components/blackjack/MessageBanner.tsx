"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { cn } from "@/lib/utils";

export function MessageBanner() {
  const message = useGameStore((s) => s.message);
  const phase = useGameStore((s) => s.phase);
  const playerHands = useGameStore((s) => s.playerHands);

  const netTone =
    phase === "round-over"
      ? playerHands.some((h) => h.result === "win" || h.result === "blackjack-win") &&
        !playerHands.some((h) => h.result === "lose")
        ? "win"
        : playerHands.every((h) => h.result === "push")
        ? "push"
        : "lose"
      : null;

  return (
    <div className="flex h-10 items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.p
          key={message}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.25 }}
          className={cn(
            "font-display text-sm font-semibold tracking-wide sm:text-base",
            netTone === "win" && "text-gold-400",
            netTone === "lose" && "text-crimson-400",
            netTone === "push" && "text-white/70",
            !netTone && "text-white/60"
          )}
        >
          {message}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

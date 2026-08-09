"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Card as CardType } from "@/lib/blackjack/types";
import { calculateHandValue, formatHandLabel } from "@/lib/blackjack/engine";
import { PlayingCard } from "./PlayingCard";
import { cn } from "@/lib/utils";

interface HandDisplayProps {
  cards: CardType[];
  label: string;
  isActive?: boolean;
  resultBadge?: string | null;
  resultTone?: "win" | "lose" | "push" | null;
  explanation?: string | null;
  bet?: number;
  size?: "sm" | "md" | "lg";
  hideTotal?: boolean;
}

export function HandDisplay({
  cards,
  label,
  isActive,
  resultBadge,
  resultTone,
  explanation,
  bet,
  size = "lg",
  hideTotal,
}: HandDisplayProps) {
  const visibleCards = cards.filter((c) => !c.faceDown);
  const value = calculateHandValue(visibleCards.length ? visibleCards : cards);
  const hasHiddenCard = cards.some((c) => c.faceDown);

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl px-3 py-3 transition-all",
        isActive && "bg-cyan-500/5 ring-2 ring-cyan-400/70 shadow-neon-cyan"
      )}
    >
      <div className="flex items-center gap-2">
        <span className="font-display text-xs uppercase tracking-[0.2em] text-white/50">
          {label}
        </span>
        {typeof bet === "number" && bet > 0 && (
          <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-gold-400">
            ${bet}
          </span>
        )}
      </div>

      <div className="relative flex min-h-[8rem] items-center">
        <AnimatePresence>
          {cards.map((card, i) => (
            <motion.div
              key={card.id}
              className="relative"
              style={{ marginLeft: i === 0 ? 0 : -28 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <PlayingCard card={card} dealDelay={i * 0.12} size={size} />
            </motion.div>
          ))}
        </AnimatePresence>
        {cards.length === 0 && (
          <div className="flex h-32 w-24 items-center justify-center rounded-xl border-2 border-dashed border-white/10 text-[10px] uppercase tracking-widest text-white/20">
            Empty
          </div>
        )}
      </div>

      <div className="flex h-6 items-center gap-2">
        {!hideTotal && cards.length > 0 && (
          <span
            className={cn(
              "font-mono text-sm font-bold tabular-nums",
              value.total > 21 ? "text-crimson-400" : "text-gold-400"
            )}
          >
            {hasHiddenCard ? "?" : formatHandLabel(value)}
          </span>
        )}
        <AnimatePresence>
          {resultBadge && (
            <motion.span
              initial={{ opacity: 0, y: -6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                resultTone === "win" && "bg-gold-500/20 text-gold-400 shadow-neon-gold",
                resultTone === "lose" && "bg-crimson-500/20 text-crimson-400 shadow-neon-crimson",
                resultTone === "push" && "bg-white/10 text-white/70"
              )}
            >
              {resultBadge}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {explanation && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-[10rem] text-center text-[10px] leading-snug text-white/45"
        >
          {explanation}
        </motion.p>
      )}
    </div>
  );
}

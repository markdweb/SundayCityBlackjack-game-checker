"use client";

import { motion } from "framer-motion";
import { Card as CardType, Suit } from "@/lib/blackjack/types";
import { cn } from "@/lib/utils";

const SUIT_SYMBOL: Record<Suit, string> = {
  spades: "\u2660",
  hearts: "\u2665",
  diamonds: "\u2666",
  clubs: "\u2663",
};

const RED_SUITS: Suit[] = ["hearts", "diamonds"];

interface PlayingCardProps {
  card: CardType;
  index?: number;
  dealDelay?: number;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps["size"]>, string> = {
  sm: "h-16 w-11 text-xs rounded-md",
  md: "h-24 w-16 text-sm rounded-lg",
  lg: "h-32 w-[5.5rem] text-base rounded-xl",
};

export function PlayingCard({ card, dealDelay = 0, size = "md" }: PlayingCardProps) {
  const isRed = RED_SUITS.includes(card.suit);
  const symbol = SUIT_SYMBOL[card.suit];

  return (
    <motion.div
      initial={{ opacity: 0, y: -60, x: -40, rotate: -18, scale: 0.7 }}
      animate={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: dealDelay, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 800 }}
      className={cn("relative shrink-0 shadow-card", SIZE_CLASSES[size])}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={{ rotateY: card.faceDown ? 180 : 0 }}
        animate={{ rotateY: card.faceDown ? 180 : 0 }}
        transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Face */}
        <div
          className={cn(
            "absolute inset-0 flex flex-col justify-between rounded-[inherit] border border-black/10 bg-[#f7f4ec] p-1.5 font-mono font-bold",
            isRed ? "text-crimson-600" : "text-ink-950"
          )}
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="flex flex-col items-start leading-none">
            <span>{card.rank}</span>
            <span className="-mt-0.5">{symbol}</span>
          </div>
          <div className="self-center text-xl opacity-90">{symbol}</div>
          <div className="flex rotate-180 flex-col items-start self-end leading-none">
            <span>{card.rank}</span>
            <span className="-mt-0.5">{symbol}</span>
          </div>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-[inherit] border-2 border-gold-500/70 bg-ink-800"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="flex h-[80%] w-[78%] items-center justify-center rounded-md border border-gold-500/40 bg-[repeating-linear-gradient(135deg,rgba(242,193,78,0.08)_0px,rgba(242,193,78,0.08)_4px,transparent_4px,transparent_10px)]">
            <span className="text-lg font-display font-bold text-gold-500/80">SC</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

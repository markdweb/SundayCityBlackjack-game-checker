"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Rank } from "@/lib/blackjack/types";
import { cn } from "@/lib/utils";

interface RankChipListProps {
  ranks: Rank[];
  onRemove: (index: number) => void;
  emptyLabel: string;
}

export function RankChipList({ ranks, onRemove, emptyLabel }: RankChipListProps) {
  return (
    <div className="flex min-h-[3rem] flex-wrap items-center gap-1.5">
      <AnimatePresence initial={false}>
        {ranks.map((rank, i) => (
          <motion.button
            key={`${rank}-${i}`}
            type="button"
            layout
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => onRemove(i)}
            className={cn(
              "group flex h-10 min-w-[2.75rem] items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 font-mono text-sm font-bold text-white/90 hover:border-crimson-400/60 hover:bg-crimson-500/10"
            )}
            title="Tap to remove"
          >
            {rank}
            <X className="h-3 w-3 text-white/30 group-hover:text-crimson-400" />
          </motion.button>
        ))}
      </AnimatePresence>
      {ranks.length === 0 && (
        <span className="text-xs text-white/25">{emptyLabel}</span>
      )}
    </div>
  );
}
